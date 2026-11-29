import { useEffect, useState, type FormEvent } from "react";
import {
  CalendarDays,
  MapPin,
  Users,
  Clock,
  Plus,
  Search,
  Sparkles,
  Pencil,
  Trash2,
  X,
} from "lucide-react";

import { Badge, Card, PageHeader, PrimaryButton } from "../components/UI";
import {
  createPlan,
  deletePlan,
  getPlans,
  joinPlan,
  leavePlan,
  updatePlan,
  type PlanData,
} from "../services/api";
import { useAuth } from "../context/useAuth";

const categories = ["All", "Social", "Photography", "Professional", "Sports", "Other"];

interface PlanDraft {
  title: string;
  description: string;
  category: string;
  date: string;
  location: string;
  city: string;
  capacity: string;
  imageURL: string;
}

function localDateTime(value?: string) {
  const date = value ? new Date(value) : new Date(Date.now() + 24 * 60 * 60 * 1000);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

function blankDraft(city = ""): PlanDraft {
  return {
    title: "",
    description: "",
    category: "Social",
    date: localDateTime(),
    location: "",
    city,
    capacity: "12",
    imageURL: "",
  };
}

function attendeeId(attendee: string | { _id: string }) {
  return typeof attendee === "string" ? attendee : attendee._id;
}

export default function Plans() {
  const { user } = useAuth();
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [plans, setPlans] = useState<PlanData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingPlan, setEditingPlan] = useState<PlanData | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [draft, setDraft] = useState<PlanDraft>(() => blankDraft(user?.city));
  const [saving, setSaving] = useState(false);
  const [workingPlanId, setWorkingPlanId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getPlans({ category: filter === "All" ? undefined : filter, search: search || undefined })
      .then((items) => {
        if (active) {
          setPlans(items);
          setError(null);
        }
      })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : "Could not load plans.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [filter, search]);

  const openCreateForm = () => {
    setEditingPlan(null);
    setDraft(blankDraft(user?.city));
    setFormOpen(true);
  };

  const openEditForm = (plan: PlanData) => {
    setEditingPlan(plan);
    setDraft({
      title: plan.title,
      description: plan.description,
      category: plan.category,
      date: localDateTime(plan.date),
      location: plan.location,
      city: plan.city,
      capacity: String(plan.capacity),
      imageURL: plan.imageURL ?? "",
    });
    setFormOpen(true);
  };

  const savePlan = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const input = {
        ...draft,
        date: new Date(draft.date).toISOString(),
        capacity: Number(draft.capacity),
        imageURL: draft.imageURL.trim(),
      };
      if (editingPlan) {
        await updatePlan(editingPlan._id, input);
      } else {
        await createPlan(input);
      }
      setFormOpen(false);
      setLoading(true);
      setPlans(await getPlans({ category: filter === "All" ? undefined : filter, search: search || undefined }));
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save plan.");
    } finally {
      setSaving(false);
      setLoading(false);
    }
  };

  const toggleJoin = async (plan: PlanData) => {
    setWorkingPlanId(plan._id);
    setError(null);
    try {
      const currentUserJoined = plan.attendees.some((person) => attendeeId(person) === user?._id);
      const updated = currentUserJoined ? await leavePlan(plan._id) : await joinPlan(plan._id);
      setPlans((previous) => previous.map((item) => item._id === plan._id ? updated : item));
    } catch (joinError) {
      setError(joinError instanceof Error ? joinError.message : "Could not update your plan attendance.");
    } finally {
      setWorkingPlanId(null);
    }
  };

  const removePlan = async (plan: PlanData) => {
    if (!window.confirm(`Delete "${plan.title}"? This cannot be undone.`)) return;
    setWorkingPlanId(plan._id);
    setError(null);
    try {
      await deletePlan(plan._id);
      setPlans((previous) => previous.filter((item) => item._id !== plan._id));
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Could not delete plan.");
    } finally {
      setWorkingPlanId(null);
    }
  };

  return (
    <div>
      <PageHeader
        title="Explore plans"
        subtitle="Find something exciting to do and people to do it with."
        action={
          <PrimaryButton onClick={openCreateForm} className="w-full sm:w-auto">
            <Plus className="mr-1 inline" size={17} /> Create plan
          </PrimaryButton>
        }
      />

      <Card className="mb-6 flex flex-col gap-4 border-cyan-500/15 bg-gradient-to-r from-cyan-950/25 via-[#151421] to-purple-950/20 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-start gap-3">
          <span className="rounded-xl bg-cyan-500/10 p-2.5 text-cyan-300"><Sparkles size={20} /></span>
          <div>
            <h2 className="text-sm font-semibold">Make a plan worth looking forward to</h2>
            <p className="mt-1 text-xs leading-5 text-gray-400">Small groups, shared interests, and easy ways to meet new people.</p>
          </div>
        </div>
        <span className="shrink-0 text-xs text-gray-500">{plans.length} upcoming experiences</span>
      </Card>

      {error && <p role="alert" className="mb-4 text-sm text-rose-300">{error}</p>}

      <div className="relative mb-6">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
        <input
          value={search}
          onChange={(event) => {
            setLoading(true);
            setSearch(event.target.value);
          }}
          placeholder="Search activities or locations..."
          className="w-full rounded-xl border border-white/10 bg-[#151421] py-4 pl-12 pr-4 text-sm outline-none focus:border-purple-500"
        />
      </div>

      <div className="mb-7 flex gap-2 overflow-x-auto pb-2">
        {categories.map((category) => (
          <button
            key={category}
            type="button"
            onClick={() => {
              if (category !== filter) {
                setLoading(true);
                setFilter(category);
              }
            }}
            className={`shrink-0 rounded-full px-5 py-2.5 text-sm ${
              filter === category ? "bg-purple-600 text-white" : "border border-white/10 bg-[#151421] text-gray-400"
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {loading && <p className="mb-4 text-sm text-gray-500">Loading plans…</p>}
      {!loading && plans.length === 0 && (
        <Card className="mb-5 p-7 text-center text-sm text-gray-400">No upcoming plans match your search. Create one to get things started.</Card>
      )}

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {plans.map((plan) => {
          const people = plan.attendees.length;
          const joined = plan.attendees.some((attendee) => attendeeId(attendee) === user?._id);
          const isHost = typeof plan.host === "string" ? plan.host === user?._id : plan.host?._id === user?._id;
          const spotsLeft = Math.max(0, plan.capacity - people);

          return (
            <Card key={plan._id} className="overflow-hidden transition hover:border-purple-500/30">
              <div className="relative flex h-36 items-center justify-center overflow-hidden bg-gradient-to-br from-purple-900/50 to-blue-900/30">
                {plan.imageURL ? (
                  <img src={plan.imageURL} alt="" className="h-full w-full object-cover" />
                ) : (
                  <CalendarDays className="text-purple-200/50" size={42} />
                )}
                <span className="absolute bottom-3 left-4 rounded-full border border-white/10 bg-black/50 px-3 py-1 text-[10px] text-gray-200 backdrop-blur">
                  {spotsLeft} spots left
                </span>
                {isHost && (
                  <div className="absolute right-3 top-3 flex gap-1">
                    <button type="button" onClick={() => openEditForm(plan)} className="rounded-lg bg-black/50 p-2 text-white hover:bg-black/70" aria-label="Edit plan"><Pencil size={15} /></button>
                    <button type="button" onClick={() => void removePlan(plan)} disabled={workingPlanId === plan._id} className="rounded-lg bg-black/50 p-2 text-white hover:bg-red-600 disabled:opacity-50" aria-label="Delete plan"><Trash2 size={15} /></button>
                  </div>
                )}
              </div>

              <div className="p-5">
                <Badge color="purple">{plan.category}</Badge>
                <h3 className="mt-3 text-lg font-bold">{plan.title}</h3>
                <p className="mt-2 text-sm leading-6 text-gray-400">{plan.description || "Join this experience and meet people in your CIRCLE."}</p>

                <div className="mt-4 space-y-3 text-sm text-gray-400">
                  <p><CalendarDays className="mr-2 inline text-purple-400" size={16} />{new Date(plan.date).toLocaleDateString()}</p>
                  <p><Clock className="mr-2 inline text-purple-400" size={16} />{new Date(plan.date).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</p>
                  <p><MapPin className="mr-2 inline text-purple-400" size={16} />{plan.location}, {plan.city}</p>
                  <p><Users className="mr-2 inline text-purple-400" size={16} />{people}/{plan.capacity} people joined</p>
                </div>

                <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-purple-500"
                    style={{ width: `${Math.min(100, (people / plan.capacity) * 100)}%` }}
                    role="progressbar"
                    aria-label={`${plan.title} capacity`}
                    aria-valuemin={0}
                    aria-valuemax={plan.capacity}
                    aria-valuenow={people}
                  />
                </div>

                <button
                  type="button"
                  onClick={() => void toggleJoin(plan)}
                  disabled={workingPlanId === plan._id || (!joined && spotsLeft === 0)}
                  className={`mt-5 w-full rounded-xl py-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50 ${
                    joined ? "border border-purple-500/30 bg-purple-500/10 text-purple-300" : "bg-purple-600 text-white hover:bg-purple-500"
                  }`}
                >
                  {workingPlanId === plan._id ? "Updating…" : joined ? "Leave this plan" : spotsLeft === 0 ? "Plan is full" : "Join this plan"}
                </button>
              </div>
            </Card>
          );
        })}
      </div>

      {formOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/70 p-4" role="presentation">
          <Card className="my-auto w-full max-w-xl p-6">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold">{editingPlan ? "Edit plan" : "Create a plan"}</h2>
                <p className="mt-1 text-xs text-gray-500">Share the details so people can join.</p>
              </div>
              <button type="button" onClick={() => setFormOpen(false)} aria-label="Close form" className="rounded-lg p-2 text-gray-400 hover:bg-white/5"><X size={18} /></button>
            </div>
            <form onSubmit={(event) => void savePlan(event)} className="space-y-4">
              <label className="block text-xs text-gray-400">Plan title
                <input required minLength={3} maxLength={120} value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none focus:border-purple-500" />
              </label>
              <label className="block text-xs text-gray-400">Description
                <textarea maxLength={1000} rows={3} value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} className="mt-2 w-full resize-none rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none focus:border-purple-500" />
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-xs text-gray-400">Category
                  <select value={draft.category} onChange={(event) => setDraft({ ...draft, category: event.target.value })} className="mt-2 w-full rounded-xl border border-white/10 bg-[#151421] px-4 py-3 text-sm text-white outline-none">
                    {categories.filter((category) => category !== "All").map((category) => <option key={category}>{category}</option>)}
                  </select>
                </label>
                <label className="block text-xs text-gray-400">Date and time
                  <input type="datetime-local" required value={draft.date} onChange={(event) => setDraft({ ...draft, date: event.target.value })} className="mt-2 w-full rounded-xl border border-white/10 bg-[#151421] px-4 py-3 text-sm text-white outline-none" />
                </label>
                <label className="block text-xs text-gray-400">Location
                  <input required minLength={2} maxLength={200} value={draft.location} onChange={(event) => setDraft({ ...draft, location: event.target.value })} className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none focus:border-purple-500" />
                </label>
                <label className="block text-xs text-gray-400">City
                  <input required minLength={2} maxLength={100} value={draft.city} onChange={(event) => setDraft({ ...draft, city: event.target.value })} className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none focus:border-purple-500" />
                </label>
                <label className="block text-xs text-gray-400">Capacity
                  <input type="number" required min={2} max={500} value={draft.capacity} onChange={(event) => setDraft({ ...draft, capacity: event.target.value })} className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none focus:border-purple-500" />
                </label>
                <label className="block text-xs text-gray-400">Image URL (optional)
                  <input type="url" value={draft.imageURL} onChange={(event) => setDraft({ ...draft, imageURL: event.target.value })} className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none focus:border-purple-500" />
                </label>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setFormOpen(false)} className="rounded-xl px-4 py-3 text-sm text-gray-400 hover:bg-white/5">Cancel</button>
                <PrimaryButton type="submit" disabled={saving}>{saving ? "Saving…" : editingPlan ? "Save changes" : "Create plan"}</PrimaryButton>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
