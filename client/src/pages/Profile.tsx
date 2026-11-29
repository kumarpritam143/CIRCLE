
import {
  MapPin,
  Briefcase,
  GraduationCap,
  Camera,
  Edit3,
  Users,
  CalendarDays,
  Coffee,
  Languages,
  Clock3,
} from "lucide-react";

import { Avatar, Badge, Card, PageHeader } from "../components/UI";

const interests = [
  "Travel", "Photography", "Technology", "Music",
  "Fitness", "Startups", "Movies", "Food",
];

export default function Profile() {
  return (
    <div>
      <PageHeader
        title="My Profile"
        subtitle="Your story, your interests, your world."
        action={
          <button className="flex items-center gap-2 rounded-xl bg-purple-600 px-4 py-3 text-sm font-semibold">
            <Edit3 size={16} /> Edit profile
          </button>
        }
      />

      <Card className="mb-6 overflow-hidden">
        <div className="h-48 bg-gradient-to-r from-violet-900 via-purple-700/50 to-cyan-900/40 sm:h-60" />

        <div className="px-6 pb-7">
          <div className="-mt-14 flex flex-wrap items-end justify-between gap-4">
            <Avatar name="Pritam Das" size="xl" className="rounded-full ring-4 ring-[#151421]" />

            <Badge color="green">Profile active</Badge>
          </div>

          <div className="mt-5">
            <h2 className="text-2xl font-bold">Pritam Kumar Das</h2>
            <p className="mt-1 text-sm text-gray-400">Software Developer</p>

            <p className="mt-3 text-sm text-gray-400">
              <MapPin className="mr-1 inline" size={15} /> Bhagalpur, India
            </p>

            <p className="mt-5 max-w-2xl text-sm leading-7 text-gray-300">
              Exploring new places, learning new technologies and meeting
              interesting people. Always excited to discover new experiences
              and create meaningful connections.
            </p>
          </div>

          <div className="mt-7 grid grid-cols-3 gap-4 border-t border-white/10 pt-6 text-center">
            <div>
              <p className="text-2xl font-bold">24</p>
              <p className="mt-1 text-xs text-gray-500">Connections</p>
            </div>
            <div>
              <p className="text-2xl font-bold">18</p>
              <p className="mt-1 text-xs text-gray-500">Likes</p>
            </div>
            <div>
              <p className="text-2xl font-bold">12</p>
              <p className="mt-1 text-xs text-gray-500">Moments</p>
            </div>
          </div>
        </div>
      </Card>

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <div className="mb-3 inline-flex rounded-xl bg-purple-500/10 p-2.5 text-purple-300"><Users size={18} /></div>
          <p className="text-sm font-semibold">Here to meet</p>
          <p className="mt-2 text-xs leading-5 text-gray-400">New friends, local creatives, and people to explore with.</p>
        </Card>
        <Card className="p-5">
          <div className="mb-3 inline-flex rounded-xl bg-cyan-500/10 p-2.5 text-cyan-300"><Languages size={18} /></div>
          <p className="text-sm font-semibold">Languages</p>
          <p className="mt-2 text-xs leading-5 text-gray-400">English · Hindi · Bengali</p>
        </Card>
        <Card className="p-5">
          <div className="mb-3 inline-flex rounded-xl bg-amber-500/10 p-2.5 text-amber-300"><Coffee size={18} /></div>
          <p className="text-sm font-semibold">Ideal first meetup</p>
          <p className="mt-2 text-xs leading-5 text-gray-400">A cozy cafe and a conversation that runs long.</p>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <h3 className="mb-5 text-lg font-semibold">About me</h3>

          <div className="space-y-5 text-sm text-gray-400">
            <p><Briefcase className="mr-3 inline text-purple-400" size={18} />Software Developer</p>
            <p><GraduationCap className="mr-3 inline text-purple-400" size={18} />Computer Science Graduate</p>
            <p><MapPin className="mr-3 inline text-purple-400" size={18} />Bhagalpur, Bihar</p>
            <p><CalendarDays className="mr-3 inline text-purple-400" size={18} />Joined November 2026</p>
            <p><Clock3 className="mr-3 inline text-purple-400" size={18} />Usually active evenings</p>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="mb-5 text-lg font-semibold">My interests</h3>

          <div className="flex flex-wrap gap-2">
            {interests.map((interest) => (
              <Badge key={interest}>{interest}</Badge>
            ))}
          </div>
        </Card>
      </div>

      <section className="mt-8">
        <h3 className="mb-5 text-lg font-semibold">My moments</h3>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {["🌄", "📸", "🌿"].map((emoji, index) => (
            <div
              key={index}
              className="flex aspect-square items-center justify-center rounded-2xl bg-gradient-to-br from-purple-900/50 to-blue-900/30 text-5xl"
            >
              {emoji}
            </div>
          ))}
          <button className="flex aspect-square flex-col items-center justify-center rounded-2xl border border-dashed border-white/20 text-gray-400 hover:border-purple-500 hover:text-purple-300">
            <Camera size={25} />
            <span className="mt-2 text-xs">Add moment</span>
          </button>
        </div>
      </section>
    </div>
  );
}
