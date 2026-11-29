
import { Heart, MessageCircle, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { Avatar, Badge, Card, PageHeader } from "../components/UI";

const matches = [
  { name: "Ananya Roy", city: "Kolkata", date: "Matched 2 hours ago" },
  { name: "Aarav Sharma", city: "Bangalore", date: "Matched yesterday" },
  { name: "Meera Singh", city: "Mumbai", date: "Matched 3 days ago" },
  { name: "Sneha Gupta", city: "Delhi", date: "Matched 4 days ago" },
];

const pending = [
  { name: "Rohan Das", city: "Kolkata" },
  { name: "Rahul Verma", city: "Jaipur" },
];

export default function Matches() {
  return (
    <div>
      <PageHeader
        title="Your connections"
        subtitle="Good connections can lead to great stories."
      />

      <Card className="mb-8 overflow-hidden border-purple-500/20 bg-gradient-to-r from-purple-900/30 to-indigo-900/20 p-6 sm:p-8">
        <div className="flex items-center gap-4">
          <div className="rounded-2xl bg-purple-500/20 p-4 text-purple-300">
            <Heart size={30} />
          </div>
          <div>
            <p className="text-3xl font-black">12</p>
            <p className="text-sm text-gray-400">Total connections made</p>
          </div>
          <Sparkles className="ml-auto hidden text-purple-300 sm:block" size={35} />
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
                  <Badge color="green">Connected</Badge>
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
            <Card key={person.name} className="flex items-center gap-3 p-4">
              <Avatar name={person.name} />
              <div>
                <p className="text-sm font-semibold">{person.name}</p>
                <p className="text-xs text-gray-500">{person.city}</p>
              </div>
              <Heart className="text-pink-400" size={18} />
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
