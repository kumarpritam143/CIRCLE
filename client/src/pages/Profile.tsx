import { useEffect, useState, type FormEvent } from "react";
import {
  MapPin,
  Briefcase,
  GraduationCap,
  Edit3,
  Users,
  CalendarDays,
  Coffee,
  Languages,
  Clock3,
  X,
  Camera,
} from "lucide-react";
import { Link } from "react-router-dom";

import { Avatar, Badge, Card, PageHeader } from "../components/UI";
import { getDashboard, getMoments, updateMyProfile, type ApiUser, type DashboardData, type MomentData } from "../services/api";
import { useAuth } from "../context/useAuth";

interface ProfileForm {
  displayName: string;
  bio: string;
  city: string;
  profession: string;
  education: string;
  lookingFor: string;
  preferredMeetup: string;
  availability: string;
  interests: string;
  languages: string;
}

function makeProfileForm(user: ApiUser | null): ProfileForm {
  return {
    displayName: user?.displayName ?? "",
    bio: user?.bio ?? "",
    city: user?.city ?? "",
    profession: user?.profession ?? "",
    education: user?.education ?? "",
    lookingFor: user?.lookingFor ?? "",
    preferredMeetup: user?.preferredMeetup ?? "",
    availability: user?.availability ?? "",
    interests: user?.interests?.join(", ") ?? "",
    languages: user?.languages?.join(", ") ?? "",
  };
}

export default function Profile() {
  const { user, refreshProfile } = useAuth();
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [moments, setMoments] = useState<MomentData[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<ProfileForm>(() => makeProfileForm(user));

  useEffect(() => {
    let active = true;
    Promise.all([getDashboard(), getMoments()])
      .then(([dashboardData, momentData]) => {
        if (!active) return;
        setDashboard(dashboardData);
        setMoments(momentData.filter((moment) => moment.author?.id === user?._id));
      })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : "Could not load profile details.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user?._id]);

  const saveProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await updateMyProfile({
        displayName: form.displayName.trim(),
        bio: form.bio.trim(),
        city: form.city.trim(),
        profession: form.profession.trim(),
        education: form.education.trim(),
        lookingFor: form.lookingFor.trim(),
        preferredMeetup: form.preferredMeetup.trim(),
        availability: form.availability.trim(),
        interests: form.interests.split(",").map((value) => value.trim()).filter(Boolean),
        languages: form.languages.split(",").map((value) => value.trim()).filter(Boolean),
      });
      await refreshProfile();
      setEditing(false);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save your profile.");
    } finally {
      setSaving(false);
    }
  };

  const joinedDate = user?.createdAt ? new Date(user.createdAt).toLocaleDateString(undefined, { month: "long", year: "numeric" }) : "";
  const ownMoments = moments.slice(0, 3);

  return (
    <div>
      <PageHeader
        title="My Profile"
        subtitle="Your story, your interests, your world."
        action={
          <button type="button" onClick={() => setEditing(true)} className="flex items-center gap-2 rounded-xl bg-purple-600 px-4 py-3 text-sm font-semibold">
            <Edit3 size={16} /> Edit profile
          </button>
        }
      />
      {error && <p role="alert" className="mb-4 text-sm text-rose-300">{error}</p>}

      <Card className="mb-6 overflow-hidden">
        <div className="h-48 bg-gradient-to-r from-violet-900 via-purple-700/50 to-cyan-900/40 sm:h-60" />

        <div className="px-6 pb-7">
          <div className="-mt-14 flex flex-wrap items-end justify-between gap-4">
            <Avatar name={user?.displayName || "Member"} photoURL={user?.photoURL} size="xl" className="rounded-full ring-4 ring-[#151421]" />
            <Badge color={user?.isOnline ? "green" : "purple"}>{user?.isOnline ? "Online" : "CIRCLE member"}</Badge>
          </div>

          <div className="mt-5">
            <h2 className="text-2xl font-bold">{user?.displayName || "CIRCLE member"}</h2>
            <p className="mt-1 text-sm text-gray-400">{user?.profession || "Add your profession"}</p>

            {user?.city && <p className="mt-3 text-sm text-gray-400"><MapPin className="mr-1 inline" size={15} />{user.city}</p>}
            <p className="mt-5 max-w-2xl whitespace-pre-wrap text-sm leading-7 text-gray-300">{user?.bio || "Add a short introduction to tell people a little about you."}</p>
          </div>

          <div className="mt-7 grid grid-cols-3 gap-4 border-t border-white/10 pt-6 text-center">
            <div>
              <p className="text-2xl font-bold">{dashboard?.stats.connections ?? 0}</p>
              <p className="mt-1 text-xs text-gray-500">Connections</p>
            </div>
            <div>
              <p className="text-2xl font-bold">{dashboard?.stats.profileLikes ?? 0}</p>
              <p className="mt-1 text-xs text-gray-500">Likes</p>
            </div>
            <div>
              <p className="text-2xl font-bold">{dashboard?.stats.moments ?? 0}</p>
              <p className="mt-1 text-xs text-gray-500">Moments</p>
            </div>
          </div>
        </div>
      </Card>

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <div className="mb-3 inline-flex rounded-xl bg-purple-500/10 p-2.5 text-purple-300"><Users size={18} /></div>
          <p className="text-sm font-semibold">Here to meet</p>
          <p className="mt-2 text-xs leading-5 text-gray-400">{user?.lookingFor || "Add who you would like to meet."}</p>
        </Card>
        <Card className="p-5">
          <div className="mb-3 inline-flex rounded-xl bg-cyan-500/10 p-2.5 text-cyan-300"><Languages size={18} /></div>
          <p className="text-sm font-semibold">Languages</p>
          <p className="mt-2 text-xs leading-5 text-gray-400">{user?.languages?.join(" · ") || "Add the languages you speak."}</p>
        </Card>
        <Card className="p-5">
          <div className="mb-3 inline-flex rounded-xl bg-amber-500/10 p-2.5 text-amber-300"><Coffee size={18} /></div>
          <p className="text-sm font-semibold">Ideal first meetup</p>
          <p className="mt-2 text-xs leading-5 text-gray-400">{user?.preferredMeetup || "Share your favorite kind of first meetup."}</p>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <h3 className="mb-5 text-lg font-semibold">About me</h3>
          <div className="space-y-5 text-sm text-gray-400">
            <p><Briefcase className="mr-3 inline text-purple-400" size={18} />{user?.profession || "Profession not added"}</p>
            <p><GraduationCap className="mr-3 inline text-purple-400" size={18} />{user?.education || "Education not added"}</p>
            <p><MapPin className="mr-3 inline text-purple-400" size={18} />{user?.city || "City not added"}</p>
            {joinedDate && <p><CalendarDays className="mr-3 inline text-purple-400" size={18} />Joined {joinedDate}</p>}
            <p><Clock3 className="mr-3 inline text-purple-400" size={18} />{user?.availability || "Availability not added"}</p>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="mb-5 text-lg font-semibold">My interests</h3>
          <div className="flex flex-wrap gap-2">
            {user?.interests?.length ? user.interests.map((interest) => <Badge key={interest}>{interest}</Badge>) : <p className="text-sm text-gray-500">Add interests to help people find you.</p>}
          </div>
        </Card>
      </div>

      <section className="mt-8">
        <div className="mb-5 flex items-center justify-between">
          <h3 className="text-lg font-semibold">My moments</h3>
          <Link to="/moments" className="text-sm text-purple-300 hover:text-purple-200">Share a moment</Link>
        </div>
        {loading && <p className="mb-4 text-sm text-gray-500">Loading moments…</p>}
        {!loading && ownMoments.length === 0 && <Card className="p-5 text-sm text-gray-400">Your moments will appear here after you share them.</Card>}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {ownMoments.map((moment) => (
            <div key={moment.id} className="relative flex aspect-square items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-purple-900/50 to-blue-900/30">
              {moment.imageURL ? <img src={moment.imageURL} alt="" className="h-full w-full object-cover" /> : <p className="line-clamp-4 p-4 text-center text-sm text-gray-200">{moment.text}</p>}
            </div>
          ))}
          <Link to="/moments" className="flex aspect-square flex-col items-center justify-center rounded-2xl border border-dashed border-white/20 text-gray-400 hover:border-purple-500 hover:text-purple-300">
            <Camera size={25} />
            <span className="mt-2 text-xs">Add moment</span>
          </Link>
        </div>
      </section>

      {editing && (
        <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/70 p-4">
          <Card className="my-auto w-full max-w-2xl p-6">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold">Edit your profile</h2>
                <p className="mt-1 text-xs text-gray-500">Let your CIRCLE know what makes you, you.</p>
              </div>
              <button type="button" onClick={() => setEditing(false)} aria-label="Close profile editor" className="rounded-lg p-2 text-gray-400 hover:bg-white/5"><X size={18} /></button>
            </div>
            <form onSubmit={(event) => void saveProfile(event)} className="grid gap-4 sm:grid-cols-2">
              {([
                ["displayName", "Name", "text"],
                ["profession", "Profession", "text"],
                ["city", "City", "text"],
                ["education", "Education", "text"],
                ["lookingFor", "Here to meet", "text"],
                ["preferredMeetup", "Ideal first meetup", "text"],
                ["availability", "Availability", "text"],
              ] as const).map(([field, label, type]) => (
                <label key={field} className="block text-xs text-gray-400">{label}
                  <input type={type} maxLength={field === "displayName" ? 100 : 200} required={field === "displayName"} value={form[field]} onChange={(event) => setForm({ ...form, [field]: event.target.value })} className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none focus:border-purple-500" />
                </label>
              ))}
              <label className="block text-xs text-gray-400 sm:col-span-2">Bio
                <textarea maxLength={500} rows={3} value={form.bio} onChange={(event) => setForm({ ...form, bio: event.target.value })} className="mt-2 w-full resize-none rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none focus:border-purple-500" />
              </label>
              <label className="block text-xs text-gray-400">Interests (comma-separated)
                <input value={form.interests} onChange={(event) => setForm({ ...form, interests: event.target.value })} className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none focus:border-purple-500" />
              </label>
              <label className="block text-xs text-gray-400">Languages (comma-separated)
                <input value={form.languages} onChange={(event) => setForm({ ...form, languages: event.target.value })} className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none focus:border-purple-500" />
              </label>
              <div className="flex justify-end gap-3 pt-2 sm:col-span-2">
                <button type="button" onClick={() => setEditing(false)} className="rounded-xl px-4 py-3 text-sm text-gray-400 hover:bg-white/5">Cancel</button>
                <button type="submit" disabled={saving} className="rounded-xl bg-purple-600 px-5 py-3 text-sm font-semibold hover:bg-purple-500 disabled:opacity-50">{saving ? "Saving…" : "Save profile"}</button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
