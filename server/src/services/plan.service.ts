import mongoose from "mongoose";
import Plan from "../models/Plan.js";
import type { UserDocument } from "../models/User.js";
import { HttpError } from "../utils/errors.js";
import { createNotification } from "./notification.service.js";

type PlanInput = {
  title: string;
  description?: string | undefined;
  category?: "Social" | "Photography" | "Professional" | "Sports" | "Other" | undefined;
  date: Date;
  location: string;
  city: string;
  capacity: number;
  imageURL?: string | undefined;
};
type PlanChanges = { [Key in keyof PlanInput]?: PlanInput[Key] | undefined };

const planPopulate = [
  { path: "host", select: "displayName photoURL" },
  { path: "attendees", select: "displayName photoURL" },
];

export async function listPlans(filters: {
  category?: string | undefined;
  search?: string | undefined;
  city?: string | undefined;
  limit: number;
}) {
  let query = Plan.find({ date: { $gte: new Date() } });
  if (filters.category) query = query.where("category").equals(filters.category);
  if (filters.city) query = query.where("city").regex(new RegExp(filters.city.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"));
  if (filters.search) {
    const search = new RegExp(filters.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    query = query.or([{ title: search }, { location: search }, { city: search }, { description: search }]);
  }
  return query
    .populate(planPopulate)
    .sort({ date: 1 })
    .limit(filters.limit);
}

export async function getPlan(planId: string) {
  if (!mongoose.isValidObjectId(planId)) throw new HttpError(400, "Invalid plan identifier");
  const plan = await Plan.findById(planId).populate(planPopulate);
  if (!plan) throw new HttpError(404, "Plan not found");
  return plan;
}

export async function createPlan(host: UserDocument, input: PlanInput) {
  if (input.date <= new Date()) throw new HttpError(400, "Plan date must be in the future");
  const plan = await Plan.create({
    title: input.title,
    description: input.description ?? "",
    category: input.category ?? "Social",
    date: input.date,
    location: input.location,
    city: input.city,
    capacity: input.capacity,
    imageURL: input.imageURL ?? "",
    host: host._id,
  });
  return plan.populate(planPopulate);
}

export async function updatePlan(host: UserDocument, planId: string, changes: PlanChanges) {
  if (!mongoose.isValidObjectId(planId)) throw new HttpError(400, "Invalid plan identifier");
  if (changes.date && changes.date <= new Date()) {
    throw new HttpError(400, "Plan date must be in the future");
  }
  if (changes.capacity !== undefined) {
    const currentPlan = await Plan.findOne({ _id: planId, host: host._id }).select("attendees");
    if (!currentPlan) throw new HttpError(404, "Plan not found or you are not the host");
    if (changes.capacity < currentPlan.attendees.length) {
      throw new HttpError(400, "Capacity cannot be lower than the current attendee count");
    }
  }
  const plan = await Plan.findOneAndUpdate(
    { _id: planId, host: host._id },
    { $set: changes },
    { new: true, runValidators: true }
  ).populate(planPopulate);
  if (!plan) throw new HttpError(404, "Plan not found or you are not the host");
  return plan;
}

export async function deletePlan(host: UserDocument, planId: string) {
  if (!mongoose.isValidObjectId(planId)) throw new HttpError(400, "Invalid plan identifier");
  const result = await Plan.deleteOne({ _id: planId, host: host._id });
  if (result.deletedCount === 0) throw new HttpError(404, "Plan not found or you are not the host");
}

export async function joinPlan(user: UserDocument, planId: string) {
  if (!mongoose.isValidObjectId(planId)) throw new HttpError(400, "Invalid plan identifier");

  const plan = await Plan.findOneAndUpdate(
    {
      _id: planId,
      date: { $gte: new Date() },
      attendees: { $ne: user._id },
      $expr: { $lt: [{ $size: "$attendees" }, "$capacity"] },
    },
    { $addToSet: { attendees: user._id } },
    { new: true }
  );

  if (plan) {
    await createNotification({
      recipient: plan.host,
      actor: user._id,
      type: "plan",
      text: `joined your plan "${plan.title}"`,
      resourceId: plan._id,
    });
    return plan.populate(planPopulate);
  }

  const existingPlan = await Plan.findById(planId).select("date attendees capacity");
  if (!existingPlan) throw new HttpError(404, "Plan not found");
  if (existingPlan.date < new Date()) throw new HttpError(400, "This plan has already passed");
  if (existingPlan.attendees.some((attendee) => attendee.equals(user._id))) {
    throw new HttpError(409, "You have already joined this plan");
  }
  throw new HttpError(409, "This plan is full");
}

export async function leavePlan(user: UserDocument, planId: string) {
  if (!mongoose.isValidObjectId(planId)) throw new HttpError(400, "Invalid plan identifier");
  const plan = await Plan.findByIdAndUpdate(
    planId,
    { $pull: { attendees: user._id } },
    { new: true }
  );
  if (!plan) throw new HttpError(404, "Plan not found");
  return plan;
}
