import { useCallback, useEffect, useState } from "react";
import { Heart, MessageCircle, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { Avatar, Badge, Card, PageHeader } from "../components/UI";
import {
  getConnections,
  getIncomingLikes,
  respondToConnection,
  type ConnectionData,
  type IncomingLikeData,
} from "../services/api";

export default function Matches() {
  const [matches, setMatches] = useState<ConnectionData[]>([]);
  const [pending, setPending] = useState<IncomingLikeData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [respondingId, setRespondingId] = useState<string | null>(null);
  const [newThisWeek, setNewThisWeek] = useState(0);

  const loadConnections = useCallback(async () => {
    try {
      const [connections, likes] = await Promise.all([getConnections(), getIncomingLikes()]);
      setMatches(connections);
      setPending(likes);
      const now = Date.now();
      const week = 7 * 24 * 60 * 60 * 1000;
      setNewThisWeek(connections.filter((match) => {
        const elapsed = now - new Date(match.matchedAt).getTime();
        return elapsed >= 0 && elapsed < week;
      }).length);
      setError(null);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load connections.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([getConnections(), getIncomingLikes()])
      .then(([connections, likes]) => {
        if (!active) return;
        setMatches(connections);
        setPending(likes);
        const now = Date.now();
        const week = 7 * 24 * 60 * 60 * 1000;
        setNewThisWeek(connections.filter((match) => {
          const elapsed = now - new Date(match.matchedAt).getTime();
          return elapsed >= 0 && elapsed < week;
        }).length);
        setError(null);
      })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : "Could not load connections.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const respond = async (like: IncomingLikeData, action: "accept" | "decline") => {
    setRespondingId(like.id);
    setError(null);
    try {
      await respondToConnection(like.id, action);
      await loadConnections();
    } catch (responseError) {
      setError(responseError instanceof Error ? responseError.message : "Could not update connection.");
    } finally {
      setRespondingId(null);
    }
  };

  return (
    <div>
      <PageHeader
        title="Your connections"
        subtitle="Good connections can lead to great stories."
      />

      {error && <p role="alert" className="mb-4 text-sm text-rose-300">{error}</p>}

      <Card className="mb-8 overflow-hidden border-purple-500/20 bg-gradient-to-r from-purple-900/30 to-indigo-900/20 p-5 sm:p-8">
        <div className="flex flex-wrap items-center gap-4">
          <div className="rounded-2xl bg-purple-500/20 p-4 text-purple-300">
            <Heart size={30} />
          </div>
          <div className="min-w-0">
            <p className="text-3xl font-black">{matches.length}</p>
            <p className="text-sm text-gray-400">Total connections made</p>
          </div>
          <Sparkles className="ml-auto hidden text-purple-300 sm:block" size={35} />
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3 border-t border-white/10 pt-5 sm:max-w-md">
          <div>
            <p className="text-lg font-bold">{newThisWeek}</p>
            <p className="text-xs text-gray-500">new this week</p>
          </div>
          <div>
            <p className="text-lg font-bold">{pending.length}</p>
            <p className="text-xs text-gray-500">likes waiting for you</p>
          </div>
        </div>
      </Card>

      <section className="mb-10">
        <h2 className="mb-5 text-lg font-semibold">Your matches</h2>
        {loading && <p className="mb-4 text-sm text-gray-500">Loading connections…</p>}
        {!loading && matches.length === 0 && (
          <Card className="p-6 text-sm text-gray-400">Your accepted connections will appear here.</Card>
        )}

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {matches.map((connection) => (
            <Card key={connection.id} className="p-5">
              <div className="flex items-center gap-4">
                <Avatar
                  name={connection.person.displayName}
                  photoURL={connection.person.photoURL}
                  size="lg"
                  online={connection.person.isOnline}
                />
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold">{connection.person.displayName}</h3>
                  <p className="mt-1 text-xs text-gray-400">{connection.person.city || "Location hidden"}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <Badge color="green">Connected</Badge>
                    {connection.person.interests?.[0] && (
                      <Badge color="purple">Likes {connection.person.interests[0]}</Badge>
                    )}
                  </div>
                </div>
              </div>

              <p className="mt-4 text-xs text-gray-500">
                Connected {new Date(connection.matchedAt).toLocaleDateString()}
              </p>

              <Link
                to="/messages"
                state={{ userId: connection.person.id }}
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

        {!loading && pending.length === 0 && (
          <Card className="p-6 text-sm text-gray-400">New connection requests will appear here.</Card>
        )}

        <div className="flex flex-wrap gap-4">
          {pending.map((like) => (
            <Card key={like.id} className="flex min-w-0 flex-1 items-center gap-3 p-4 sm:min-w-[280px]">
              <Avatar name={like.person.displayName} photoURL={like.person.photoURL} online={like.person.isOnline} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{like.person.displayName}</p>
                <p className="text-xs text-gray-500">{like.person.city || "Location hidden"}</p>
              </div>
              <button
                type="button"
                onClick={() => void respond(like, "accept")}
                disabled={respondingId === like.id}
                className="shrink-0 rounded-lg bg-purple-500/10 p-2 text-purple-300 transition hover:bg-purple-500/20 disabled:opacity-50"
                aria-label={`Like back ${like.person.displayName}`}
              >
                <Heart size={17} fill="currentColor" />
              </button>
              <button
                type="button"
                onClick={() => void respond(like, "decline")}
                disabled={respondingId === like.id}
                className="shrink-0 rounded-lg p-2 text-gray-500 transition hover:bg-white/5 hover:text-white disabled:opacity-50"
                aria-label={`Decline ${like.person.displayName}'s request`}
              >
                ×
              </button>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
