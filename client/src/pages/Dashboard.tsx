import { useEffect, useState } from "react";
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
import { connectToUser, getDashboard, type DashboardData } from "../services/api";
import { useAuth } from "../context/useAuth";

export default function Dashboard() {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [connectingId, setConnectingId] = useState<string | null>(null);

  const loadDashboard = async () => {
    try {
      const data = await getDashboard();
      setDashboard(data);
      setError(null);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load your dashboard.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    getDashboard()
      .then((data) => {
        if (active) {
          setDashboard(data);
          setError(null);
        }
      })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : "Could not load your dashboard.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleConnect = async (personId: string) => {
    setConnectingId(personId);
    setError(null);
    try {
      await connectToUser(personId);
      await loadDashboard();
    } catch (connectError) {
      setError(connectError instanceof Error ? connectError.message : "Could not send connection request.");
    } finally {
      setConnectingId(null);
    }
  };

  const profileCompletion = dashboard?.profileCompletion ?? 0;
  const upcomingPlan = dashboard?.upcomingPlans[0];

  return (
    <div className="space-y-9">
      <div className="relative overflow-hidden rounded-3xl border border-purple-500/20 bg-gradient-to-br from-[#30205b] via-[#19142d] to-[#11101b] p-7 sm:p-10">
        <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-purple-500/20 blur-3xl" />

        <div className="relative z-10 max-w-2xl">
          <Badge color="green">Your next chapter starts here</Badge>

          <h1 className="mt-5 text-3xl font-black leading-tight sm:text-5xl">
            Hey {user?.displayName?.split(" ")[0] || "there"}, ready to find your{" "}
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

      {error && <p role="alert" className="text-sm text-rose-300">{error}</p>}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Connections" value={`${dashboard?.stats.connections ?? 0}`} icon={<Users size={21} />} change="Your CIRCLE" />
        <StatCard title="Profile Likes" value={`${dashboard?.stats.profileLikes ?? 0}`} icon={<Heart size={21} />} change="Waiting for you" />
        <StatCard title="Upcoming Plans" value={`${dashboard?.stats.upcomingPlans ?? 0}`} icon={<CalendarDays size={21} />} change="Joined experiences" />
        <StatCard title="Unread Messages" value={`${dashboard?.stats.unreadMessages ?? 0}`} icon={<MessageCircle size={21} />} change="Across your chats" />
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
              <p className="text-xl font-bold">{dashboard?.suggestedPeople.length ?? 0}</p>
              <p className="mt-1 text-[11px] leading-4 text-gray-500">suggestions</p>
            </div>
            <div className="rounded-xl bg-white/[0.03] p-3">
              <p className="text-xl font-bold">{dashboard?.stats.unreadNotifications ?? 0}</p>
              <p className="mt-1 text-[11px] leading-4 text-gray-500">unread updates</p>
            </div>
            <div className="rounded-xl bg-white/[0.03] p-3">
              <p className="text-xl font-bold">{dashboard?.stats.moments ?? 0}</p>
              <p className="mt-1 text-[11px] leading-4 text-gray-500">your moments</p>
            </div>
          </div>
        </Card>

        <Card className="p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold">Profile strength</p>
              <p className="mt-1 text-xs text-gray-500">Help people get to know you.</p>
            </div>
            <span className="text-lg font-bold text-purple-300">{profileCompletion}%</span>
          </div>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-purple-500 to-cyan-400"
              style={{ width: `${profileCompletion}%` }}
            />
          </div>
          <p className="mt-3 text-xs leading-5 text-gray-400">Add more details and interests to help your CIRCLE get to know you.</p>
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

        {loading && <p className="text-sm text-gray-500">Loading suggestions…</p>}
        {!loading && dashboard?.suggestedPeople.length === 0 && (
          <Card className="p-6 text-sm text-gray-400">No suggestions yet. Add interests to your profile to help people find you.</Card>
        )}
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {dashboard?.suggestedPeople.map((person) => (
            <Card key={person.id} className="p-5">
              <div className="flex items-center gap-4">
                <Avatar name={person.displayName} photoURL={person.photoURL} size="xl" online={person.isOnline} />
                <div className="min-w-0">
                  <h3 className="font-semibold">{person.displayName}</h3>
                  <p className="mt-1 text-xs text-gray-400">
                    <MapPin className="mr-1 inline" size={13} />
                    {person.city || person.profession || "CIRCLE member"}
                  </p>
                  {person.interests?.[0] && <Badge color="purple">{person.interests[0]}</Badge>}
                </div>
              </div>

              <p className="mt-5 line-clamp-2 text-sm text-gray-400">
                {person.bio || "Connect and learn more about this member."}
              </p>

              <button
                type="button"
                onClick={() => void handleConnect(person.id)}
                disabled={connectingId === person.id}
                className="mt-4 w-full rounded-xl bg-white/5 py-2.5 text-sm font-semibold transition hover:bg-purple-600 disabled:opacity-50"
              >
                {connectingId === person.id ? "Sending…" : "Connect"}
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
            {upcomingPlan ? (
              <div className="flex items-center gap-4">
                <div className="rounded-xl bg-purple-500/15 p-4 text-center">
                  <span className="block text-xs text-purple-300">
                    {new Date(upcomingPlan.date).toLocaleDateString(undefined, { month: "short" }).toUpperCase()}
                  </span>
                  <span className="text-2xl font-bold">{new Date(upcomingPlan.date).getDate()}</span>
                </div>
                <div className="min-w-0">
                  <h3 className="font-semibold">{upcomingPlan.title}</h3>
                  <p className="mt-1 text-xs text-gray-400">{new Date(upcomingPlan.date).toLocaleString()}</p>
                  <p className="mt-1 text-xs text-gray-500">{upcomingPlan.city}</p>
                </div>
                <ArrowRight className="ml-auto shrink-0 text-gray-500" />
              </div>
            ) : (
              <p className="text-sm text-gray-400">You haven’t joined an upcoming plan yet.</p>
            )}
          </Card>
        </section>

        <section>
          <SectionTitle title="Recent activity" />
          <Card className="divide-y divide-white/5 px-5">
            {dashboard?.recentActivity.length ? dashboard.recentActivity.map((activity) => (
              <div key={activity._id} className="py-4">
                <div className="flex items-start gap-3">
                  <TrendingUp size={18} className="mt-1 text-purple-400" />
                  <div>
                    <p className="text-sm">
                      {activity.actor?.displayName ? `${activity.actor.displayName} ` : ""}
                      {activity.text}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">{new Date(activity.createdAt).toLocaleString()}</p>
                  </div>
                </div>
              </div>
            )) : (
              <p className="py-5 text-sm text-gray-500">{loading ? "Loading activity…" : "Your new activity will appear here."}</p>
            )}
          </Card>
        </section>
      </div>
    </div>
  );
}
