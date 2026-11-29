import mongoose, { Schema, type InferSchemaType } from "mongoose";

const planSchema = new Schema(
  {
    host: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, default: "", trim: true, maxlength: 1000 },
    category: {
      type: String,
      enum: ["Social", "Photography", "Professional", "Sports", "Other"],
      default: "Social",
    },
    date: { type: Date, required: true, index: true },
    location: { type: String, required: true, trim: true, maxlength: 200 },
    city: { type: String, required: true, trim: true, maxlength: 100 },
    capacity: { type: Number, required: true, min: 2, max: 500 },
    attendees: { type: [{ type: Schema.Types.ObjectId, ref: "User" }], default: [] },
    imageURL: { type: String, default: "", trim: true },
  },
  { timestamps: true }
);

planSchema.index({ date: 1, city: 1 });

export default mongoose.model("Plan", planSchema);
export type PlanRecord = InferSchemaType<typeof planSchema>;
