
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Search,
  SlidersHorizontal,
  MapPin,
  Heart,
  X,
  Sparkles,
} from "lucide-react";
import { getDiscoverUsers, getPublicProfile, connectToUser, type PublicProfile } from "../services/api";

import {
  Avatar,
  Badge,
  Card,
  PageHeader,
} from "../components/UI";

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
  const [onlineOnly, setOnlineOnly] = useState(false);
  const [profileToView, setProfileToView] = useState<PublicProfile | null>(null);
  const [users, setUsers] = useState<PublicProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [connectingId, setConnectingId] = useState<string | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(false);

  const interests = useMemo(
    () => ["All", ...new Set(users.flatMap((user) => user.interests ?? []))],
    [users]
  );

  useEffect(() => {
    let active = true;
    getDiscoverUsers({
      search,
      interest: selectedInterest === "All" ? undefined : selectedInterest,
      onlineOnly,
    })
      .then((people) => {
        if (active) {
          setUsers(people);
          setError(null);
        }
      })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : "Could not load people.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [search, selectedInterest, onlineOnly]);

  const handleConnect = async (person: PublicProfile) => {
    setConnectingId(person.id);
    setError(null);
    try {
      await connectToUser(person.id);
      setProfileToView(null);
      setUsers((previous) => previous.filter((user) => user.id !== person.id));
    } catch (connectError) {
      setError(connectError instanceof Error ? connectError.message : "Could not send connection request.");
    } finally {
      setConnectingId(null);
    }
  };

  const viewProfile = async (person: PublicProfile) => {
    setProfileToView(person);
    setLoadingProfile(true);
    setError(null);
    try {
      setProfileToView(await getPublicProfile(person.id));
    } catch (profileError) {
      setError(profileError instanceof Error ? profileError.message : "Could not load this profile.");
    } finally {
      setLoadingProfile(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Discover your people"
        subtitle="Meet interesting people who share your world."
        action={
          <button
            onClick={() => {
              setLoading(true);
              setOnlineOnly((enabled) => !enabled);
            }}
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
        <p className="shrink-0 text-xs text-gray-500">{users.filter((user) => user.isOnline).length} people online now</p>
      </div>

      {error && <p role="alert" className="mb-4 text-sm text-rose-300">{error}</p>}

      <div className="relative mb-6">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={19} />
        <input
          aria-label="Search people by name, city, profession, or interest"
          value={search}
          onChange={(e) => {
            setLoading(true);
            setSearch(e.target.value);
          }}
          placeholder="Search by name, city or profession..."
          className="w-full rounded-2xl border border-white/10 bg-[#151421] py-4 pl-12 pr-12 text-sm outline-none transition focus:border-purple-500"
        />
        {search && (
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setSearch("");
            }}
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
            onClick={() => {
              if (interest !== selectedInterest) {
                setLoading(true);
                setSelectedInterest(interest);
              }
            }}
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
        <span className="text-xs text-gray-500">{users.length} {users.length === 1 ? "person" : "people"}</span>
      </div>

      {loading ? (
        <Card className="p-8 text-center text-sm text-gray-400">Finding people…</Card>
      ) : users.length === 0 ? (
        <Card className="p-10 text-center">
          <Search className="mx-auto mb-3 text-gray-500" size={30} />
          <p className="font-semibold">No people found</p>
          <p className="mt-2 text-sm text-gray-500">Try another search or interest.</p>
        </Card>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {users.map((user) => (
            <Card key={user.id} className="group overflow-hidden transition hover:-translate-y-1 hover:border-purple-500/40">
              <div className="h-28 bg-gradient-to-br from-purple-700/40 via-indigo-600/20 to-cyan-500/10" />

              <div className="px-5 pb-5">
                <div className="-mt-12 flex items-end justify-between">
                  <Avatar name={user.displayName} photoURL={user.photoURL} size="xl" online={user.isOnline} />
                  <Badge color={user.isOnline ? "green" : "purple"}>{user.isOnline ? "Online" : "CIRCLE member"}</Badge>
                </div>

                <div className="mt-4">
                  <h3 className="text-lg font-bold">{user.displayName}</h3>
                  <p className="mt-1 text-sm text-gray-400">{user.profession || "CIRCLE member"}</p>
                  <p className="mt-2 text-xs text-gray-500">
                    <MapPin className="mr-1 inline" size={13} />
                    {user.city || "Location hidden"}
                  </p>
                  <p className="mt-3 text-sm leading-6 text-gray-400">{user.bio || "Connect to learn more about this member."}</p>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {(user.interests ?? []).map((interest) => (
                    <Badge key={interest}>{interest}</Badge>
                  ))}
                </div>

                <div className="mt-5 flex gap-2">
                  <button
                    onClick={() => void handleConnect(user)}
                    disabled={connectingId === user.id}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-purple-600 py-3 text-sm font-semibold text-white transition hover:bg-purple-500 disabled:opacity-50"
                  >
                    <Heart size={17} />
                    {connectingId === user.id ? "Sending…" : "Connect"}
                  </button>
                  <button
                    type="button"
                    onClick={() => void viewProfile(user)}
                    className="rounded-xl border border-white/10 px-4 hover:bg-white/5"
                    aria-label={`See ${user.displayName}'s profile`}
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
            aria-label={`${profileToView.displayName}'s profile`}
            onClick={(event) => event.stopPropagation()}
          >
            <Card className="w-full max-w-md p-6 shadow-2xl shadow-black/50">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  <Avatar name={profileToView.displayName} photoURL={profileToView.photoURL} size="lg" online={profileToView.isOnline} />
                  <div>
                    <h2 className="text-lg font-bold">{profileToView.displayName}</h2>
                    <p className="mt-1 text-sm text-gray-400">{profileToView.profession || "CIRCLE member"}</p>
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
              {loadingProfile ? (
                <p className="mt-5 text-sm text-gray-400">Loading profile…</p>
              ) : (
                <>
                  <p className="mt-5 text-sm leading-6 text-gray-300">{profileToView.bio || "Connect to learn more about this member."}</p>
              <p className="mt-4 text-xs text-gray-500">
                <MapPin className="mr-1 inline" size={13} />
                {profileToView.city || "Location hidden"}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {(profileToView.interests ?? []).map((interest) => <Badge key={interest}>{interest}</Badge>)}
              </div>
                </>
              )}
              <button
                type="button"
                onClick={() => void handleConnect(profileToView)}
                disabled={connectingId === profileToView.id}
                className="mt-6 w-full rounded-xl bg-purple-600 py-3 text-sm font-semibold hover:bg-purple-500"
              >
                {connectingId === profileToView.id ? "Sending…" : "Connect"}
              </button>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
