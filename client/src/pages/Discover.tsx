
import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Search,
  SlidersHorizontal,
  MapPin,
  Heart,
  X,
  Sparkles,
} from "lucide-react";

import {
  Avatar,
  Badge,
  Card,
  PageHeader,
} from "../components/UI";

const users = [
  { name: "Aarav Sharma", age: 24, city: "Bangalore", profession: "Designer", interests: ["Travel", "Music"], match: 95, distance: "2 km away", online: true, about: "Always looking for a new trail, a great playlist, or a weekend escape." },
  { name: "Ananya Roy", age: 23, city: "Kolkata", profession: "Developer", interests: ["Photography", "Books"], match: 92, distance: "4 km away", online: true, about: "Collecting little moments around the city, one photo walk at a time." },
  { name: "Rahul Verma", age: 25, city: "Jaipur", profession: "Engineer", interests: ["Technology", "Gaming"], match: 89, distance: "8 km away", online: false, about: "Curious about how things work and always up for a friendly game." },
  { name: "Sneha Gupta", age: 22, city: "Delhi", profession: "Student", interests: ["Art", "Travel"], match: 87, distance: "3 km away", online: true, about: "Finding inspiration in art, new places, and good conversations." },
  { name: "Rohan Das", age: 26, city: "Kolkata", profession: "Entrepreneur", interests: ["Fitness", "Music"], match: 85, distance: "6 km away", online: false, about: "Building ideas by day, finding the best live music by night." },
  { name: "Meera Singh", age: 24, city: "Mumbai", profession: "Marketer", interests: ["Food", "Travel"], match: 83, distance: "5 km away", online: true, about: "A good meal and an unplanned trip are always a yes." },
];

const interests = ["All", "Travel", "Music", "Technology", "Photography", "Fitness"];

export default function Discover() {
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get("search") ?? "";
  const setSearch = (value: string) => {
    const nextParams = new URLSearchParams(searchParams);
    if (value) {
      nextParams.set("search", value);
    } else {
      nextParams.delete("search");
    }
    setSearchParams(nextParams, { replace: true });
  };
  const [selectedInterest, setSelectedInterest] = useState("All");
  const [liked, setLiked] = useState<string[]>([]);
  const [onlineOnly, setOnlineOnly] = useState(false);
  const [profileToView, setProfileToView] = useState<(typeof users)[number] | null>(null);

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const matchesSearch =
        `${user.name} ${user.city} ${user.profession} ${user.about} ${user.interests.join(" ")}`
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesInterest =
        selectedInterest === "All" ||
        user.interests.includes(selectedInterest);

      return matchesSearch && matchesInterest && (!onlineOnly || user.online);
    });
  }, [search, selectedInterest, onlineOnly]);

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
          <button
            onClick={() => setOnlineOnly((enabled) => !enabled)}
            aria-pressed={onlineOnly}
            className={`flex w-full items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm transition sm:w-auto ${
              onlineOnly
                ? "border-purple-500/40 bg-purple-500/15 text-purple-200"
                : "border-white/10 hover:bg-white/5"
            }`}
          >
            <SlidersHorizontal size={17} /> {onlineOnly ? "Online now" : "Online filter"}
          </button>
        }
      />

      <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-white/[0.08] bg-gradient-to-r from-purple-900/20 via-[#151421] to-cyan-900/10 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-purple-500/15 p-2.5 text-purple-300">
            <Sparkles size={20} />
          </div>
          <div>
            <p className="text-sm font-semibold">A little more in common goes a long way</p>
            <p className="mt-1 text-xs leading-5 text-gray-400">Explore people nearby and start with a shared interest.</p>
          </div>
        </div>
        <p className="shrink-0 text-xs text-gray-500">{users.filter((user) => user.online).length} people online now</p>
      </div>

      <div className="relative mb-6">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={19} />
        <input
          aria-label="Search people by name, city, profession, or interest"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, city or profession..."
          className="w-full rounded-2xl border border-white/10 bg-[#151421] py-4 pl-12 pr-12 text-sm outline-none transition focus:border-purple-500"
        />
        {search && (
          <button
            type="button"
            onClick={() => setSearch("")}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
            aria-label="Clear search"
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
        <span className="text-xs text-gray-500">{filteredUsers.length} {filteredUsers.length === 1 ? "person" : "people"}</span>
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
                  <Avatar name={user.name} size="xl" online={user.online} />
                  <Badge color="green">{user.match}% match</Badge>
                </div>

                <div className="mt-4">
                  <h3 className="text-lg font-bold">{user.name}, {user.age}</h3>
                  <p className="mt-1 text-sm text-gray-400">{user.profession}</p>
                  <p className="mt-2 text-xs text-gray-500">
                    <MapPin className="mr-1 inline" size={13} />
                    {user.city} · {user.distance}
                  </p>
                  <p className="mt-3 text-sm leading-6 text-gray-400">{user.about}</p>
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
                  <button
                    type="button"
                    onClick={() => setProfileToView(user)}
                    className="rounded-xl border border-white/10 px-4 hover:bg-white/5"
                    aria-label={`See ${user.name}'s profile`}
                  >
                    View
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {profileToView && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setProfileToView(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${profileToView.name}'s profile`}
            onClick={(event) => event.stopPropagation()}
          >
            <Card className="w-full max-w-md p-6 shadow-2xl shadow-black/50">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  <Avatar name={profileToView.name} size="lg" online={profileToView.online} />
                  <div>
                    <h2 className="text-lg font-bold">{profileToView.name}, {profileToView.age}</h2>
                    <p className="mt-1 text-sm text-gray-400">{profileToView.profession}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setProfileToView(null)}
                  className="rounded-lg p-2 text-gray-400 hover:bg-white/5 hover:text-white"
                  aria-label="Close profile"
                >
                  <X size={18} />
                </button>
              </div>
              <p className="mt-5 text-sm leading-6 text-gray-300">{profileToView.about}</p>
              <p className="mt-4 text-xs text-gray-500">
                <MapPin className="mr-1 inline" size={13} />
                {profileToView.city} · {profileToView.distance}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {profileToView.interests.map((interest) => <Badge key={interest}>{interest}</Badge>)}
              </div>
              <button
                type="button"
                onClick={() => {
                  toggleLike(profileToView.name);
                  setProfileToView(null);
                }}
                className="mt-6 w-full rounded-xl bg-purple-600 py-3 text-sm font-semibold hover:bg-purple-500"
              >
                Connect · {profileToView.match}% match
              </button>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
