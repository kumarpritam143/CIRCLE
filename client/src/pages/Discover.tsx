
import { useMemo, useState } from "react";
import {
  Search,
  SlidersHorizontal,
  MapPin,
  Heart,
  X,
} from "lucide-react";

import {
  Avatar,
  Badge,
  Card,
  PageHeader,
} from "../components/UI";

const users = [
  { name: "Aarav Sharma", age: 24, city: "Bangalore", profession: "Designer", interests: ["Travel", "Music"], match: 95 },
  { name: "Ananya Roy", age: 23, city: "Kolkata", profession: "Developer", interests: ["Photography", "Books"], match: 92 },
  { name: "Rahul Verma", age: 25, city: "Jaipur", profession: "Engineer", interests: ["Technology", "Gaming"], match: 89 },
  { name: "Sneha Gupta", age: 22, city: "Delhi", profession: "Student", interests: ["Art", "Travel"], match: 87 },
  { name: "Rohan Das", age: 26, city: "Kolkata", profession: "Entrepreneur", interests: ["Fitness", "Music"], match: 85 },
  { name: "Meera Singh", age: 24, city: "Mumbai", profession: "Marketer", interests: ["Food", "Travel"], match: 83 },
];

const interests = ["All", "Travel", "Music", "Technology", "Photography", "Fitness"];

export default function Discover() {
  const [search, setSearch] = useState("");
  const [selectedInterest, setSelectedInterest] = useState("All");
  const [liked, setLiked] = useState<string[]>([]);

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const matchesSearch =
        `${user.name} ${user.city} ${user.profession}`
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesInterest =
        selectedInterest === "All" ||
        user.interests.includes(selectedInterest);

      return matchesSearch && matchesInterest;
    });
  }, [search, selectedInterest]);

  const toggleLike = (name: string) => {
    setLiked((previous) =>
      previous.includes(name)
        ? previous.filter((item) => item !== name)
        : [...previous, name]
    );
  };

  return (
    <div>
      <PageHeader
        title="Discover your people"
        subtitle="Meet interesting people who share your world."
        action={
          <button className="flex items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm hover:bg-white/5">
            <SlidersHorizontal size={17} /> Filters
          </button>
        }
      />

      <div className="relative mb-6">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={19} />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, city or profession..."
          className="w-full rounded-2xl border border-white/10 bg-[#151421] py-4 pl-12 pr-12 text-sm outline-none transition focus:border-purple-500"
        />
        {search && (
          <button
            onClick={() => setSearch("")}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
          >
            <X size={17} />
          </button>
        )}
      </div>

      <div className="mb-8 flex gap-2 overflow-x-auto pb-2">
        {interests.map((interest) => (
          <button
            key={interest}
            onClick={() => setSelectedInterest(interest)}
            className={`shrink-0 rounded-full px-5 py-2.5 text-sm transition ${
              selectedInterest === interest
                ? "bg-purple-600 text-white"
                : "border border-white/10 bg-[#151421] text-gray-400 hover:text-white"
            }`}
          >
            {interest}
          </button>
        ))}
      </div>

      <div className="mb-5 flex items-center justify-between">
        <h2 className="font-semibold">People near your world</h2>
        <span className="text-xs text-gray-500">{filteredUsers.length} people</span>
      </div>

      {filteredUsers.length === 0 ? (
        <Card className="p-10 text-center">
          <Search className="mx-auto mb-3 text-gray-500" size={30} />
          <p className="font-semibold">No people found</p>
          <p className="mt-2 text-sm text-gray-500">Try another search or interest.</p>
        </Card>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filteredUsers.map((user) => (
            <Card key={user.name} className="group overflow-hidden transition hover:-translate-y-1 hover:border-purple-500/40">
              <div className="h-28 bg-gradient-to-br from-purple-700/40 via-indigo-600/20 to-cyan-500/10" />

              <div className="px-5 pb-5">
                <div className="-mt-12 flex items-end justify-between">
                  <Avatar name={user.name} size="xl" />
                  <Badge color="green">{user.match}% match</Badge>
                </div>

                <div className="mt-4">
                  <h3 className="text-lg font-bold">{user.name}, {user.age}</h3>
                  <p className="mt-1 text-sm text-gray-400">{user.profession}</p>
                  <p className="mt-2 text-xs text-gray-500">
                    <MapPin className="mr-1 inline" size={13} />
                    {user.city}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {user.interests.map((interest) => (
                    <Badge key={interest}>{interest}</Badge>
                  ))}
                </div>

                <div className="mt-5 flex gap-2">
                  <button
                    onClick={() => toggleLike(user.name)}
                    className={`flex flex-1 items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold transition ${
                      liked.includes(user.name)
                        ? "bg-pink-500/20 text-pink-300"
                        : "bg-purple-600 text-white hover:bg-purple-500"
                    }`}
                  >
                    <Heart size={17} fill={liked.includes(user.name) ? "currentColor" : "none"} />
                    {liked.includes(user.name) ? "Liked" : "Connect"}
                  </button>
                  <button className="rounded-xl border border-white/10 px-4 hover:bg-white/5">
                    View
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
