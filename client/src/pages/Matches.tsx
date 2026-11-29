
import { useState } from "react";
import { Heart, MessageCircle, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { Avatar, Badge, Card, PageHeader } from "../components/UI";

const matches = [
  { name: "Ananya Roy", city: "Kolkata", date: "Matched 2 hours ago", interest: "Photography" },
  { name: "Aarav Sharma", city: "Bangalore", date: "Matched yesterday", interest: "Travel" },
  { name: "Meera Singh", city: "Mumbai", date: "Matched 3 days ago", interest: "Food" },
  { name: "Sneha Gupta", city: "Delhi", date: "Matched 4 days ago", interest: "Art" },
  { name: "Ishaan Kapoor", city: "Pune", date: "Matched 5 days ago", interest: "Cycling" },
  { name: "Mira Sen", city: "Kolkata", date: "Matched last week", interest: "Live music" },
];

const pending = [
  { name: "Rohan Das", city: "Kolkata" },
  { name: "Rahul Verma", city: "Jaipur" },
];

export default function Matches() {
  const [connectedBack, setConnectedBack] = useState<string[]>([]);

  return (
    <div>
      <PageHeader
        title="Your connections"
        subtitle="Good connections can lead to great stories."
      />

      <Card className="mb-8 overflow-hidden border-purple-500/20 bg-gradient-to-r from-purple-900/30 to-indigo-900/20 p-5 sm:p-8">
        <div className="flex flex-wrap items-center gap-4">
          <div className="rounded-2xl bg-purple-500/20 p-4 text-purple-300">
            <Heart size={30} />
          </div>
          <div className="min-w-0">
            <p className="text-3xl font-black">12</p>
            <p className="text-sm text-gray-400">Total connections made</p>
          </div>
          <Sparkles className="ml-auto hidden text-purple-300 sm:block" size={35} />
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3 border-t border-white/10 pt-5 sm:max-w-md">
          <div>
            <p className="text-lg font-bold">4</p>
            <p className="text-xs text-gray-500">new this week</p>
          </div>
          <div>
            <p className="text-lg font-bold">{pending.length - connectedBack.length}</p>
            <p className="text-xs text-gray-500">likes waiting for you</p>
          </div>
        </div>
      </Card>

      <section className="mb-10">
        <h2 className="mb-5 text-lg font-semibold">Your matches</h2>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {matches.map((person) => (
            <Card key={person.name} className="p-5">
              <div className="flex items-center gap-4">
                <Avatar name={person.name} size="lg" online />
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold">{person.name}</h3>
                  <p className="mt-1 text-xs text-gray-400">{person.city}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <Badge color="green">Connected</Badge>
                    <Badge color="purple">Both like {person.interest}</Badge>
                  </div>
                </div>
              </div>

              <p className="mt-4 text-xs text-gray-500">{person.date}</p>

              <Link
                to="/messages"
                className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-purple-600 py-3 text-sm font-semibold hover:bg-purple-500"
              >
                <MessageCircle size={16} /> Message
              </Link>
            </Card>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-5 text-lg font-semibold">People who liked you</h2>

        <div className="flex flex-wrap gap-4">
          {pending.map((person) => (
            <Card key={person.name} className="flex min-w-0 flex-1 items-center gap-3 p-4 sm:min-w-[280px]">
              <Avatar name={person.name} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{person.name}</p>
                <p className="text-xs text-gray-500">{person.city}</p>
              </div>
              <button
                type="button"
                onClick={() => setConnectedBack((previous) =>
                  previous.includes(person.name)
                    ? previous.filter((name) => name !== person.name)
                    : [...previous, person.name]
                )}
                className={`shrink-0 rounded-lg p-2 text-xs font-semibold transition ${
                  connectedBack.includes(person.name)
                    ? "bg-pink-500/10 text-pink-300"
                    : "bg-purple-500/10 text-purple-300 hover:bg-purple-500/20"
                }`}
                aria-label={`${connectedBack.includes(person.name) ? "Remove like back for" : "Like back"} ${person.name}`}
              >
                <Heart size={17} fill={connectedBack.includes(person.name) ? "currentColor" : "none"} />
              </button>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
