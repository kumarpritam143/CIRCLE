
import {
  ArrowRight,
  Users,
  Heart,
  CalendarDays,
  MessageCircle,
  MapPin,
  Sparkles,
  TrendingUp,
} from "lucide-react";

import {
  Avatar,
  Card,
  SectionTitle,
  StatCard,
  Badge,
  PrimaryButton,
} from "../components/UI";

import { Link } from "react-router-dom";

const people = [
  { name: "Aarav Sharma", city: "Bangalore", interest: "Photography", match: "95%" },
  { name: "Ananya Roy", city: "Kolkata", interest: "Travel", match: "91%" },
  { name: "Rahul Verma", city: "Jaipur", interest: "Technology", match: "88%" },
];

const activities = [
  { title: "New people joined your city", time: "10 minutes ago" },
  { title: "You have 2 new profile visits", time: "1 hour ago" },
  { title: "Weekend meetup is coming up", time: "Yesterday" },
];

export default function Dashboard() {
  return (
    <div className="space-y-9">
      <div className="relative overflow-hidden rounded-3xl border border-purple-500/20 bg-gradient-to-br from-[#30205b] via-[#19142d] to-[#11101b] p-7 sm:p-10">
        <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-purple-500/20 blur-3xl" />

        <div className="relative z-10 max-w-2xl">
          <Badge color="green">Your next chapter starts here</Badge>

          <h1 className="mt-5 text-3xl font-black leading-tight sm:text-5xl">
            Hey Pritam, ready to find your{" "}
            <span className="bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
              people?
            </span>
          </h1>

          <p className="mt-4 max-w-lg text-sm leading-7 text-gray-300 sm:text-base">
            Meet people who share your interests, explore new experiences
            and create memories in your city.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link to="/discover">
              <PrimaryButton>
                Discover people <ArrowRight className="ml-2 inline" size={17} />
              </PrimaryButton>
            </Link>

            <Link
              to="/plans"
              className="rounded-xl border border-white/15 px-5 py-2.5 text-sm font-semibold hover:bg-white/5"
            >
              Explore plans
            </Link>
          </div>
        </div>

        <Sparkles className="absolute bottom-8 right-10 hidden h-28 w-28 text-purple-300/20 sm:block" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Connections" value="24" icon={<Users size={21} />} change="+12% this month" />
        <StatCard title="Profile Likes" value="18" icon={<Heart size={21} />} change="+8 new likes" />
        <StatCard title="Upcoming Plans" value="03" icon={<CalendarDays size={21} />} change="2 this week" />
        <StatCard title="Messages" value="12" icon={<MessageCircle size={21} />} change="4 unread" />
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
        <Card className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold">Your CIRCLE this week</p>
              <p className="mt-1 text-xs text-gray-500">A few fresh ways to get involved.</p>
            </div>
            <span className="rounded-xl bg-cyan-500/10 p-2.5 text-cyan-300"><Sparkles size={19} /></span>
          </div>
          <div className="mt-5 grid grid-cols-3 gap-3">
            <div className="rounded-xl bg-white/[0.03] p-3">
              <p className="text-xl font-bold">8</p>
              <p className="mt-1 text-[11px] leading-4 text-gray-500">new people nearby</p>
            </div>
            <div className="rounded-xl bg-white/[0.03] p-3">
              <p className="text-xl font-bold">3</p>
              <p className="mt-1 text-[11px] leading-4 text-gray-500">profile visits</p>
            </div>
            <div className="rounded-xl bg-white/[0.03] p-3">
              <p className="text-xl font-bold">2</p>
              <p className="mt-1 text-[11px] leading-4 text-gray-500">new interests shared</p>
            </div>
          </div>
        </Card>

        <Card className="p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold">Profile strength</p>
              <p className="mt-1 text-xs text-gray-500">Help people get to know you.</p>
            </div>
            <span className="text-lg font-bold text-purple-300">75%</span>
          </div>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
            <div className="h-full w-3/4 rounded-full bg-gradient-to-r from-purple-500 to-cyan-400" />
          </div>
          <p className="mt-3 text-xs leading-5 text-gray-400">Add a few photos and a favorite local spot to complete your profile.</p>
          <Link to="/profile" className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-purple-300 hover:text-purple-200">
            Complete your profile <ArrowRight size={14} />
          </Link>
        </Card>
      </div>

      <section>
        <SectionTitle
          title="People you might like"
          action={
            <Link to="/discover" className="text-sm text-purple-400">
              See all <ArrowRight className="ml-1 inline" size={15} />
            </Link>
          }
        />

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {people.map((person) => (
            <Card key={person.name} className="p-5">
              <div className="flex items-center gap-4">
                <Avatar name={person.name} size="xl" />
                <div className="min-w-0">
                  <h3 className="font-semibold">{person.name}</h3>
                  <p className="mt-1 text-xs text-gray-400">
                    <MapPin className="mr-1 inline" size={13} />
                    {person.city}
                  </p>
                  <Badge color="purple">{person.match} compatibility</Badge>
                </div>
              </div>

              <p className="mt-5 text-sm text-gray-400">
                Interested in {person.interest}
              </p>

              <button className="mt-4 w-full rounded-xl bg-white/5 py-2.5 text-sm font-semibold transition hover:bg-purple-600">
                Connect
              </button>
            </Card>
          ))}
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-2">
        <section>
          <SectionTitle
            title="Upcoming experiences"
            action={<Link to="/plans" className="text-sm text-purple-400">View all</Link>}
          />

          <Card className="p-5">
            <div className="flex items-center gap-4">
              <div className="rounded-xl bg-purple-500/15 p-4 text-center">
                <span className="block text-xs text-purple-300">DEC</span>
                <span className="text-2xl font-bold">06</span>
              </div>
              <div>
                <h3 className="font-semibold">Weekend Cafe Meetup</h3>
                <p className="mt-1 text-xs text-gray-400">Saturday · 5:00 PM</p>
                <p className="mt-1 text-xs text-gray-500">Kolkata</p>
              </div>
              <ArrowRight className="ml-auto text-gray-500" />
            </div>
          </Card>
        </section>

        <section>
          <SectionTitle title="Recent activity" />
          <Card className="divide-y divide-white/5 px-5">
            {activities.map((activity) => (
              <div key={activity.title} className="py-4">
                <div className="flex items-start gap-3">
                  <TrendingUp size={18} className="mt-1 text-purple-400" />
                  <div>
                    <p className="text-sm">{activity.title}</p>
                    <p className="mt-1 text-xs text-gray-500">{activity.time}</p>
                  </div>
                </div>
              </div>
            ))}
          </Card>
        </section>
      </div>
    </div>
  );
}
