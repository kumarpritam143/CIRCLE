
import { useState } from "react";
import {
  CalendarDays,
  MapPin,
  Users,
  Clock,
  Plus,
  Search,
  Sparkles,
} from "lucide-react";

import {
  Badge,
  Card,
  PageHeader,
  PrimaryButton,
} from "../components/UI";

const initialPlans = [
  {
    title: "Weekend Cafe Meetup",
    category: "Social",
    date: "06 Dec 2026",
    time: "5:00 PM",
    location: "Park Street, Kolkata",
    people: 8,
    capacity: 12,
    emoji: "☕",
    description: "Ease into the weekend over coffee and good conversation.",
  },
  {
    title: "Morning Photography Walk",
    category: "Photography",
    date: "07 Dec 2026",
    time: "7:00 AM",
    location: "Victoria Memorial, Kolkata",
    people: 5,
    capacity: 10,
    emoji: "📸",
    description: "Explore the city at golden hour and trade photo tips along the way.",
  },
  {
    title: "Startup Networking",
    category: "Professional",
    date: "12 Dec 2026",
    time: "4:00 PM",
    location: "Salt Lake, Kolkata",
    people: 15,
    capacity: 20,
    emoji: "💡",
    description: "Meet local builders, share ideas, and grow your creative network.",
  },
  {
    title: "Weekend Football",
    category: "Sports",
    date: "13 Dec 2026",
    time: "8:00 AM",
    location: "New Town, Kolkata",
    people: 9,
    capacity: 14,
    emoji: "⚽",
    description: "A relaxed, all-levels game. Bring water and your favorite team spirit.",
  },
];

export default function Plans() {
  const [filter, setFilter] = useState("All");
  const [joined, setJoined] = useState<string[]>([]);
  const [search, setSearch] = useState("");

  const categories = ["All", "Social", "Photography", "Professional", "Sports"];

  const filteredPlans = initialPlans.filter((plan) => {
    const categoryMatch = filter === "All" || plan.category === filter;
    const searchMatch = `${plan.title} ${plan.location}`
      .toLowerCase()
      .includes(search.toLowerCase());

    return categoryMatch && searchMatch;
  });

  return (
    <div>
      <PageHeader
        title="Explore plans"
        subtitle="Find something exciting to do and people to do it with."
        action={
          <PrimaryButton className="w-full sm:w-auto">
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
        <span className="shrink-0 text-xs text-gray-500">{initialPlans.length} upcoming experiences</span>
      </Card>

      <div className="relative mb-6">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search activities or locations..."
          className="w-full rounded-xl border border-white/10 bg-[#151421] py-4 pl-12 pr-4 text-sm outline-none focus:border-purple-500"
        />
      </div>

      <div className="mb-7 flex gap-2 overflow-x-auto pb-2">
        {categories.map((category) => (
          <button
            key={category}
            onClick={() => setFilter(category)}
            className={`shrink-0 rounded-full px-5 py-2.5 text-sm ${
              filter === category
                ? "bg-purple-600 text-white"
                : "border border-white/10 bg-[#151421] text-gray-400"
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {filteredPlans.map((plan) => (
          <Card key={plan.title} className="overflow-hidden transition hover:border-purple-500/30">
            <div className="relative flex h-36 items-center justify-center bg-gradient-to-br from-purple-900/50 to-blue-900/30 text-6xl">
              {plan.emoji}
              <span className="absolute bottom-3 left-4 rounded-full border border-white/10 bg-black/30 px-3 py-1 text-[10px] text-gray-200 backdrop-blur">
                {plan.capacity - plan.people} spots left
              </span>
            </div>

            <div className="p-5">
              <Badge color="purple">{plan.category}</Badge>
              <h3 className="mt-3 text-lg font-bold">{plan.title}</h3>
              <p className="mt-2 text-sm leading-6 text-gray-400">{plan.description}</p>

              <div className="mt-4 space-y-3 text-sm text-gray-400">
                <p><CalendarDays className="mr-2 inline text-purple-400" size={16} />{plan.date}</p>
                <p><Clock className="mr-2 inline text-purple-400" size={16} />{plan.time}</p>
                <p><MapPin className="mr-2 inline text-purple-400" size={16} />{plan.location}</p>
                <p><Users className="mr-2 inline text-purple-400" size={16} />{plan.people}/{plan.capacity} people joined</p>
              </div>

              <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-purple-500"
                  style={{ width: `${(plan.people / plan.capacity) * 100}%` }}
                  role="progressbar"
                  aria-label={`${plan.title} capacity`}
                  aria-valuemin={0}
                  aria-valuemax={plan.capacity}
                  aria-valuenow={plan.people}
                />
              </div>

              <button
                onClick={() =>
                  setJoined((previous) =>
                    previous.includes(plan.title)
                      ? previous.filter((item) => item !== plan.title)
                      : [...previous, plan.title]
                  )
                }
                className={`mt-5 w-full rounded-xl py-3 text-sm font-semibold ${
                  joined.includes(plan.title)
                    ? "border border-purple-500/30 bg-purple-500/10 text-purple-300"
                    : "bg-purple-600 text-white hover:bg-purple-500"
                }`}
              >
                {joined.includes(plan.title) ? "Joined" : "Join this plan"}
              </button>
            </div>
          </Card>
        ))}
        {filteredPlans.length === 0 && (
          <Card className="col-span-full p-10 text-center">
            <Search className="mx-auto mb-3 text-gray-500" size={28} />
            <p className="font-semibold">No plans found</p>
            <p className="mt-2 text-sm text-gray-500">Try another activity, location, or category.</p>
          </Card>
        )}
      </div>
    </div>
  );
}
