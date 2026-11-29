
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Menu,
  Search,
  Bell,
  ChevronDown,
  UserRound,
  Settings,
  LogOut,
  X,
} from "lucide-react";
import { useAuth } from "../context/useAuth";

interface HeaderProps {
  onMenuClick: () => void;
}

export default function Header({ onMenuClick }: HeaderProps) {
  const [search, setSearch] = useState("");
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const displayName = user?.displayName || user?.email || "Member";

  const handleSignOut = async () => {
    try {
      await signOut();
      setProfileOpen(false);
    } catch (error) {
      console.error("Unable to sign out:", error);
    }
  };

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (search.trim()) {
      navigate(`/discover?search=${encodeURIComponent(search.trim())}`);
      setMobileSearchOpen(false);
    }
  };

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between gap-3 border-b border-white/[0.07] bg-[#0b0a12]/90 px-4 backdrop-blur-xl sm:px-6 lg:px-8">

      {/* Left section */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          onClick={onMenuClick}
          className="rounded-xl border border-white/10 p-2.5 text-gray-300 hover:bg-white/5 lg:hidden"
          aria-label="Open navigation"
        >
          <Menu size={21} />
        </button>

        <form
          onSubmit={handleSearch}
          className="relative hidden w-full max-w-md sm:block"
        >
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search people, interests, places..."
            className="w-full rounded-xl border border-white/[0.08] bg-white/[0.035] py-3 pl-11 pr-10 text-sm text-white outline-none transition placeholder:text-gray-500 focus:border-purple-500/50 focus:bg-white/[0.06]"
          />

          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
            >
              <X size={16} />
            </button>
          )}
        </form>

        <button
          type="button"
          onClick={() => setMobileSearchOpen((open) => !open)}
          className="rounded-xl border border-white/[0.08] p-2.5 text-gray-400 hover:bg-white/5 hover:text-white sm:hidden"
          aria-label={mobileSearchOpen ? "Close search" : "Search"}
          aria-expanded={mobileSearchOpen}
        >
          <Search size={19} />
        </button>
        {mobileSearchOpen && (
          <form
            onSubmit={handleSearch}
            className="absolute left-4 right-4 top-[calc(100%+0.5rem)] z-40 rounded-2xl border border-white/10 bg-[#171421] p-3 shadow-xl shadow-black/30 sm:hidden"
          >
            <label className="sr-only" htmlFor="mobile-discover-search">Search people and places</label>
            <input
              id="mobile-discover-search"
              type="search"
              autoFocus
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search people, interests, places..."
              className="w-full rounded-xl border border-white/[0.08] bg-white/[0.035] px-4 py-3 text-sm text-white outline-none placeholder:text-gray-500 focus:border-purple-500/50"
            />
          </form>
        )}

        <span className="hidden text-xs font-semibold tracking-wider text-gray-500 xl:block">
          YOUR PEOPLE. YOUR WORLD.
        </span>
      </div>

      {/* Right section */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-4">

        {/* Notifications */}
        <button
          onClick={() => navigate("/notifications")}
          className="relative rounded-xl border border-white/[0.08] p-2.5 text-gray-400 transition hover:bg-white/5 hover:text-white"
          aria-label="Notifications"
        >
          <Bell size={19} />
        </button>

        {/* Divider */}
        <div className="hidden h-8 w-px bg-white/10 sm:block" />

        {/* User profile dropdown */}
        <div className="relative">
          <button
            onClick={() => setProfileOpen(!profileOpen)}
            className="flex items-center gap-2 rounded-xl p-1.5 transition hover:bg-white/5 sm:gap-3"
          >
            <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 text-sm font-bold text-white shadow-lg shadow-purple-900/20">
              {user?.photoURL ? (
                <img src={user.photoURL} alt="" className="h-full w-full object-cover" />
              ) : (
                displayName.charAt(0).toUpperCase()
              )}
            </div>

            <div className="hidden text-left sm:block">
              <p className="text-sm font-semibold text-white">
                {displayName}
              </p>
              <p className="text-[11px] text-gray-500">
                {user?.email || "Member"}
              </p>
            </div>

            <ChevronDown
              size={16}
              className={`hidden text-gray-500 transition sm:block ${
                profileOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {profileOpen && (
            <>
              <button
                aria-label="Close profile menu"
                className="fixed inset-0 z-40 cursor-default"
                onClick={() => setProfileOpen(false)}
              />

              <div className="absolute right-0 top-14 z-50 w-56 rounded-2xl border border-white/10 bg-[#171421] p-2 shadow-2xl shadow-black/40">
                <div className="border-b border-white/10 px-3 py-3">
                  <p className="text-sm font-semibold">{displayName}</p>
                  <p className="mt-1 text-xs text-gray-500">
                    Your CIRCLE account
                  </p>
                </div>

                <button
                  onClick={() => {
                    navigate("/profile");
                    setProfileOpen(false);
                  }}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-gray-300 hover:bg-white/5"
                >
                  <UserRound size={17} />
                  My Profile
                </button>

                <button
                  onClick={() => {
                    navigate("/settings");
                    setProfileOpen(false);
                  }}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-gray-300 hover:bg-white/5"
                >
                  <Settings size={17} />
                  Settings
                </button>

                <div className="my-1 border-t border-white/10" />

                <button
                  onClick={() => void handleSignOut()}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-red-400 hover:bg-red-500/10"
                >
                  <LogOut size={17} />
                  Sign out
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
