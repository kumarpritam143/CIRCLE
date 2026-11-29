import { useEffect, useState } from "react";
import {
  Heart,
  MessageCircle,
  Share2,
  ImagePlus,
  MapPin,
  Send,
  Trash2,
  Pencil,
  X,
  Check,
} from "lucide-react";

import { Avatar, Badge, Card, PageHeader } from "../components/UI";
import {
  addMomentComment,
  createMoment,
  deleteMoment,
  deleteMomentComment,
  getMoments,
  setMomentLike,
  updateMoment,
  type MomentData,
} from "../services/api";
import { useAuth } from "../context/useAuth";

export default function Moments() {
  const { user } = useAuth();
  const [posts, setPosts] = useState<MomentData[]>([]);
  const [text, setText] = useState("");
  const [imageURL, setImageURL] = useState("");
  const [showImageField, setShowImageField] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [commentingId, setCommentingId] = useState<string | null>(null);
  const [commentText, setCommentText] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");

  const loadMoments = async () => {
    try {
      setPosts(await getMoments());
      setError(null);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load moments.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    getMoments()
      .then((items) => {
        if (active) {
          setPosts(items);
          setError(null);
        }
      })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : "Could not load moments.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const publishPost = async () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setSubmitting(true);
    setError(null);
    try {
      await createMoment({ text: trimmed, imageURL: imageURL.trim() || undefined });
      setText("");
      setImageURL("");
      setShowImageField(false);
      await loadMoments();
    } catch (publishError) {
      setError(publishError instanceof Error ? publishError.message : "Could not publish moment.");
    } finally {
      setSubmitting(false);
    }
  };

  const toggleLike = async (post: MomentData) => {
    setError(null);
    try {
      await setMomentLike(post.id, !post.likedByMe);
      setPosts((previous) => previous.map((item) =>
        item.id === post.id
          ? { ...item, likedByMe: !post.likedByMe, likesCount: Math.max(0, item.likesCount + (post.likedByMe ? -1 : 1)) }
          : item
      ));
    } catch (likeError) {
      setError(likeError instanceof Error ? likeError.message : "Could not update your like.");
    }
  };

  const publishComment = async (postId: string) => {
    const trimmed = commentText.trim();
    if (!trimmed) return;
    setSubmitting(true);
    setError(null);
    try {
      await addMomentComment(postId, trimmed);
      setCommentText("");
      setCommentingId(null);
      await loadMoments();
    } catch (commentError) {
      setError(commentError instanceof Error ? commentError.message : "Could not add comment.");
    } finally {
      setSubmitting(false);
    }
  };

  const saveEdit = async (postId: string) => {
    const trimmed = editText.trim();
    if (!trimmed) return;
    setSubmitting(true);
    setError(null);
    try {
      await updateMoment(postId, { text: trimmed });
      setEditingId(null);
      await loadMoments();
    } catch (editError) {
      setError(editError instanceof Error ? editError.message : "Could not update moment.");
    } finally {
      setSubmitting(false);
    }
  };

  const removePost = async (postId: string) => {
    if (!window.confirm("Delete this moment? This cannot be undone.")) return;
    setError(null);
    try {
      await deleteMoment(postId);
      setPosts((previous) => previous.filter((post) => post.id !== postId));
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Could not delete moment.");
    }
  };

  const removeComment = async (postId: string, commentId: string) => {
    setError(null);
    try {
      await deleteMomentComment(postId, commentId);
      setPosts((previous) => previous.map((post) => post.id === postId
        ? { ...post, comments: post.comments.filter((comment) => comment.id !== commentId) }
        : post
      ));
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Could not delete comment.");
    }
  };

  return (
    <div>
      <PageHeader title="Moments" subtitle="Share your experiences and explore everyone's world." />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-gradient-to-r from-purple-900/20 to-cyan-900/10 px-5 py-4">
        <div>
          <p className="text-sm font-semibold">A window into your CIRCLE</p>
          <p className="mt-1 text-xs text-gray-400">Share a moment, spark a conversation, find your next plan.</p>
        </div>
        <Badge color="purple">{posts.length} moments in your feed</Badge>
      </div>

      {error && <p role="alert" className="mb-4 text-sm text-rose-300">{error}</p>}

      <div className="mx-auto max-w-3xl space-y-6">
        <Card className="p-5">
          <div className="flex min-w-0 gap-3">
            <Avatar name={user?.displayName || "Member"} size="lg" />
            <textarea
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder="What's happening in your world?"
              rows={3}
              maxLength={280}
              className="min-w-0 flex-1 resize-none rounded-xl border border-white/10 bg-black/20 p-4 text-sm outline-none focus:border-purple-500"
            />
          </div>

          {showImageField && (
            <input
              type="url"
              value={imageURL}
              onChange={(event) => setImageURL(event.target.value)}
              placeholder="Paste an image URL"
              aria-label="Moment image URL"
              className="mt-3 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm outline-none focus:border-purple-500"
            />
          )}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setShowImageField((visible) => !visible)}
              className="flex items-center gap-2 text-sm text-gray-400 hover:text-purple-300"
            >
              <ImagePlus size={18} /> {showImageField ? "Remove photo link" : "Add photo"}
            </button>
            <span className="mr-auto text-xs text-gray-600">{text.length}/280</span>
            <button
              type="button"
              onClick={() => void publishPost()}
              disabled={!text.trim() || submitting}
              className="flex items-center gap-2 rounded-xl bg-purple-600 px-5 py-2.5 text-sm font-semibold hover:bg-purple-500 disabled:opacity-50"
            >
              Share <Send size={15} />
            </button>
          </div>
        </Card>

        {loading && <Card className="p-6 text-sm text-gray-400">Loading moments…</Card>}
        {!loading && posts.length === 0 && (
          <Card className="p-8 text-center text-sm text-gray-400">No moments yet. Share the first one with your CIRCLE.</Card>
        )}

        {posts.map((post) => {
          const ownPost = post.author?.id === user?._id;
          return (
            <Card key={post.id} className="overflow-hidden p-5">
              <div className="flex items-center gap-3">
                <Avatar name={post.author?.displayName || "CIRCLE member"} photoURL={post.author?.photoURL} size="lg" />
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-semibold">{post.author?.displayName || "CIRCLE member"}</h3>
                  <p className="mt-1 text-xs text-gray-500">
                    <MapPin className="mr-1 inline" size={12} />
                    {post.author?.city || "CIRCLE"} · {new Date(post.createdAt).toLocaleString()}
                  </p>
                </div>
                <Badge color="purple">Moment</Badge>
                {ownPost && editingId !== post.id && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(post.id);
                      setEditText(post.text);
                    }}
                    className="rounded-lg p-2 text-gray-400 hover:bg-white/5 hover:text-white"
                    aria-label="Edit moment"
                  >
                    <Pencil size={16} />
                  </button>
                )}
                {ownPost && (
                  <button
                    type="button"
                    onClick={() => void removePost(post.id)}
                    className="rounded-lg p-2 text-gray-400 hover:bg-red-500/10 hover:text-red-400"
                    aria-label="Delete moment"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>

              {editingId === post.id ? (
                <div className="my-5">
                  <textarea
                    value={editText}
                    onChange={(event) => setEditText(event.target.value)}
                    maxLength={280}
                    rows={3}
                    className="w-full resize-none rounded-xl border border-white/10 bg-black/20 p-4 text-sm outline-none focus:border-purple-500"
                    aria-label="Edit moment text"
                  />
                  <div className="mt-2 flex justify-end gap-2">
                    <button type="button" onClick={() => setEditingId(null)} className="rounded-lg p-2 text-gray-400 hover:bg-white/5" aria-label="Cancel edit"><X size={17} /></button>
                    <button type="button" onClick={() => void saveEdit(post.id)} disabled={submitting || !editText.trim()} className="rounded-lg bg-purple-600 p-2 text-white disabled:opacity-50" aria-label="Save moment"><Check size={17} /></button>
                  </div>
                </div>
              ) : (
                <p className="my-5 whitespace-pre-wrap text-sm leading-7 text-gray-300">{post.text}</p>
              )}

              {post.imageURL ? (
                <img src={post.imageURL} alt="" className="max-h-96 w-full rounded-2xl object-cover" />
              ) : (
                <div className="flex h-40 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-900/30 via-indigo-900/20 to-cyan-900/10 text-gray-500">
                  <ImagePlus size={32} />
                </div>
              )}

              <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
                <div className="flex gap-5">
                  <button
                    type="button"
                    onClick={() => void toggleLike(post)}
                    className={`flex items-center gap-2 text-sm ${post.likedByMe ? "text-pink-400" : "text-gray-400"}`}
                    aria-label={post.likedByMe ? "Unlike moment" : "Like moment"}
                  >
                    <Heart size={18} fill={post.likedByMe ? "currentColor" : "none"} />
                    {post.likesCount}
                  </button>

                  <button
                    type="button"
                    onClick={() => setCommentingId((current) => current === post.id ? null : post.id)}
                    className="flex items-center gap-2 text-sm text-gray-400"
                  >
                    <MessageCircle size={18} /> {post.comments.length}
                  </button>
                </div>

                <button type="button" disabled title="Sharing is not available yet" className="text-gray-500" aria-label="Sharing is not available yet">
                  <Share2 size={18} />
                </button>
              </div>

              {commentingId === post.id && (
                <div className="mt-4 border-t border-white/10 pt-4">
                  <div className="flex gap-2">
                    <input
                      value={commentText}
                      onChange={(event) => setCommentText(event.target.value)}
                      maxLength={500}
                      onKeyDown={(event) => {
                        if (event.key === "Enter") void publishComment(post.id);
                      }}
                      placeholder="Write a comment..."
                      aria-label="Write a comment"
                      className="min-w-0 flex-1 rounded-xl border border-white/10 bg-black/20 px-4 py-2.5 text-sm outline-none focus:border-purple-500"
                    />
                    <button type="button" onClick={() => void publishComment(post.id)} disabled={!commentText.trim() || submitting} className="rounded-xl bg-purple-600 p-2.5 text-white disabled:opacity-50" aria-label="Post comment"><Send size={16} /></button>
                  </div>
                  <div className="mt-4 space-y-3">
                    {post.comments.map((comment) => (
                      <div key={comment.id} className="flex items-start gap-3 rounded-xl bg-white/[0.03] p-3">
                        <Avatar name={comment.author?.displayName || "CIRCLE member"} photoURL={comment.author?.photoURL} size="sm" />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold">{comment.author?.displayName || "CIRCLE member"}</p>
                          <p className="mt-1 break-words text-sm text-gray-300">{comment.text}</p>
                        </div>
                        {comment.author?.id === user?._id && (
                          <button type="button" onClick={() => void removeComment(post.id, comment.id)} className="text-gray-500 hover:text-red-400" aria-label="Delete comment"><Trash2 size={14} /></button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
