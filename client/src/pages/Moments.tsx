
import { useState } from "react";
import {
  Heart,
  MessageCircle,
  Share2,
  ImagePlus,
  MapPin,
  Send,
} from "lucide-react";

import { Avatar, Badge, Card, PageHeader } from "../components/UI";

const initialPosts = [
  {
    id: 1,
    name: "Ananya Roy",
    location: "Kolkata",
    time: "2 hours ago",
    text: "Found my new favourite cafe this weekend. Sometimes the best memories come from spontaneous plans!",
    likes: 124,
    comments: 18,
    emoji: "☕",
  },
  {
    id: 2,
    name: "Aarav Sharma",
    location: "Bangalore",
    time: "5 hours ago",
    text: "A little escape from the busy city. Nature always helps me recharge.",
    likes: 89,
    comments: 12,
    emoji: "🌿",
  },
  {
    id: 3,
    name: "Meera Singh",
    location: "Mumbai",
    time: "Yesterday",
    text: "New places, new faces and beautiful experiences. This is what life is all about!",
    likes: 201,
    comments: 31,
    emoji: "🌅",
  },
];

export default function Moments() {
  const [posts, setPosts] = useState(initialPosts);
  const [text, setText] = useState("");
  const [liked, setLiked] = useState<number[]>([]);

  const publishPost = () => {
    if (!text.trim()) return;

    setPosts((previous) => [
      {
        id: Date.now(),
        name: "Pritam Das",
        location: "Your city",
        time: "Just now",
        text: text.trim(),
        likes: 0,
        comments: 0,
        emoji: "✨",
      },
      ...previous,
    ]);

    setText("");
  };

  const toggleLike = (id: number) => {
    setLiked((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  };

  return (
    <div>
      <PageHeader
        title="Moments"
        subtitle="Share your experiences and explore everyone's world."
      />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-gradient-to-r from-purple-900/20 to-cyan-900/10 px-5 py-4">
        <div>
          <p className="text-sm font-semibold">A window into your CIRCLE</p>
          <p className="mt-1 text-xs text-gray-400">Share a moment, spark a conversation, find your next plan.</p>
        </div>
        <Badge color="purple">{posts.length} moments in your feed</Badge>
      </div>

      <div className="mx-auto max-w-3xl space-y-6">
        <Card className="p-5">
          <div className="flex min-w-0 gap-3">
            <Avatar name="Pritam Das" size="lg" />
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="What's happening in your world?"
              rows={3}
              maxLength={280}
              className="min-w-0 flex-1 resize-none rounded-xl border border-white/10 bg-black/20 p-4 text-sm outline-none focus:border-purple-500"
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <button className="flex items-center gap-2 text-sm text-gray-400 hover:text-purple-300">
              <ImagePlus size={18} /> Add photo
            </button>
            <span className="mr-auto text-xs text-gray-600">{text.length}/280</span>
            <button
              onClick={publishPost}
              disabled={!text.trim()}
              className="flex items-center gap-2 rounded-xl bg-purple-600 px-5 py-2.5 text-sm font-semibold hover:bg-purple-500"
            >
              Share <Send size={15} />
            </button>
          </div>
        </Card>

        {posts.map((post) => (
          <Card key={post.id} className="overflow-hidden p-5">
            <div className="flex items-center gap-3">
              <Avatar name={post.name} size="lg" />
              <div className="flex-1">
                <h3 className="text-sm font-semibold">{post.name}</h3>
                <p className="mt-1 text-xs text-gray-500">
                  <MapPin className="mr-1 inline" size={12} />
                  {post.location} · {post.time}
                </p>
              </div>
              <Badge color="purple">Moment</Badge>
            </div>

            <p className="my-5 text-sm leading-7 text-gray-300">{post.text}</p>

            <div className="flex h-56 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-900/40 via-indigo-900/30 to-cyan-900/20 text-7xl">
              {post.emoji}
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
              <div className="flex gap-5">
                <button
                  onClick={() => toggleLike(post.id)}
                  className={`flex items-center gap-2 text-sm ${
                    liked.includes(post.id) ? "text-pink-400" : "text-gray-400"
                  }`}
                >
                  <Heart size={18} fill={liked.includes(post.id) ? "currentColor" : "none"} />
                  {post.likes + (liked.includes(post.id) ? 1 : 0)}
                </button>

                <button className="flex items-center gap-2 text-sm text-gray-400">
                  <MessageCircle size={18} /> {post.comments}
                </button>
              </div>

              <button className="text-gray-400 hover:text-white">
                <Share2 size={18} />
              </button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
