
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Compass,
  Heart,
  MessageCircle,
  Camera,
  CalendarDays,
  Bell,
  UserRound,
  Settings,
  X,
  Sparkles,
  LogOut,
} from "lucide-react";
import { useAuth } from "../context/useAuth";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const navigation = [
  {
    title: "MENU",
    items: [
      { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
      { name: "Discover", path: "/discover", icon: Compass },
      { name: "Matches", path: "/matches", icon: Heart },
      { name: "Messages", path: "/messages", icon: MessageCircle },
    ],
  },
  {
    title: "EXPLORE",
    items: [
      { name: "Moments", path: "/moments", icon: Camera },
      { name: "Plans", path: "/plans", icon: CalendarDays },
      { name: "Notifications", path: "/notifications", icon: Bell },
    ],
  },
  {
    title: "PERSONAL",
    items: [
      { name: "My Profile", path: "/profile", icon: UserRound },
      { name: "Settings", path: "/settings", icon: Settings },
    ],
  },
];

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const { signOut } = useAuth();

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error("Unable to sign out:", error);
    }
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[min(18rem,calc(100vw-2rem))] flex-col overflow-y-auto
        border-r border-white/[0.07] bg-[#100e19]
        transition-transform duration-300 lg:sticky lg:top-0
        lg:h-screen lg:translate-x-0
        ${isOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        {/* Logo */}
        <div className="flex h-20 shrink-0 items-center justify-between border-b border-white/[0.07] px-7">
          <NavLink
            to="/dashboard"
            onClick={onClose}
            className="flex items-center gap-3"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-purple-700 text-xl font-bold shadow-lg shadow-purple-900/30">
              C
            </div>

            <span className="text-xl font-extrabold tracking-wide">
              CIRCLE<span className="text-purple-400">.</span>
            </span>
          </NavLink>

          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white lg:hidden"
            aria-label="Close navigation"
          >
            <X size={22} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-8 px-4 py-7">
          {navigation.map((section) => (
            <div key={section.title}>
              <p className="mb-4 px-4 text-[10px] font-bold tracking-[2px] text-gray-500">
                {section.title}
              </p>

              <div className="space-y-1">
                {section.items.map((item) => {
                  const Icon = item.icon;

                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      onClick={onClose}
                      className={({ isActive }) =>
                        `group relative flex items-center justify-between rounded-xl px-4 py-3 transition-all ${
                          isActive
                            ? "bg-purple-500/15 text-purple-300"
                            : "text-gray-400 hover:bg-white/[0.05] hover:text-white"
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <div className="flex items-center gap-3">
                            <Icon
                              size={19}
                              className={
                                isActive
                                  ? "text-purple-400"
                                  : "text-gray-500 group-hover:text-purple-300"
                              }
                            />

                            <span className="text-sm font-medium">
                              {item.name}
                            </span>
                          </div>

                          {isActive && (
                            <span className="absolute left-0 h-7 w-1 rounded-r-full bg-purple-500" />
                          )}
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom promotional card */}
        <div className="shrink-0 p-4">
          <div className="rounded-2xl border border-purple-500/20 bg-gradient-to-br from-purple-900/40 to-indigo-900/20 p-4">
            <Sparkles className="mb-3 text-purple-300" size={22} />

            <h3 className="text-sm font-bold">Find your people.</h3>

            <p className="mt-2 text-xs leading-5 text-gray-400">
              Discover meaningful connections and new experiences.
            </p>

            <NavLink
              to="/discover"
              onClick={onClose}
              className="mt-4 block rounded-lg bg-purple-600 py-2.5 text-center text-xs font-semibold text-white hover:bg-purple-500"
            >
              Explore now
            </NavLink>
          </div>

          <button
            onClick={() => void handleSignOut()}
            className="mt-4 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-gray-400 hover:bg-white/5 hover:text-red-400"
          >
            <LogOut size={18} />
            Sign out
          </button>

          <p className="px-4 pb-2 pt-3 text-[10px] text-gray-600">
            CIRCLE © 2026 · YOUR PEOPLE, YOUR WORLD
          </p>
        </div>
      </aside>
    </>
  );
}
