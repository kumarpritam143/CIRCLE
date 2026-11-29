
import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { LoaderCircle } from "lucide-react";

import Sidebar from "./Sidebar";
import Header from "./Header";
import { useAuth } from "../context/useAuth";
import AuthScreen from "./AuthScreen";

export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { pathname } = useLocation();
  const { status } = useAuth();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);

  const openSidebar = () => setSidebarOpen(true);
  const closeSidebar = () => setSidebarOpen(false);

  if (status === "loading") {
    return (
      <div className="grid min-h-screen place-items-center bg-[#0b0a12] text-gray-300">
        <div className="flex items-center gap-3 text-sm">
          <LoaderCircle className="animate-spin text-purple-400" size={20} />
          Connecting to your CIRCLE…
        </div>
      </div>
    );
  }

  if (status !== "ready") {
    return <AuthScreen />;
  }

  return (
    <div className="flex min-h-screen w-full bg-[#0b0a12] text-white">

      {/* Sidebar */}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={closeSidebar}
      />

      {/* Main application area */}
      <div className="flex min-h-screen min-w-0 flex-1 flex-col">

        {/* Header */}
        <Header onMenuClick={openSidebar} />

        {/* Page content */}
        <main className="w-full min-w-0 flex-1 px-4 py-5 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
          <div className="mx-auto w-full max-w-[1600px]">
            <Outlet />
          </div>
        </main>

        {/* Footer */}
        <footer className="border-t border-white/[0.06] px-4 py-5 text-center text-[11px] text-gray-600 sm:px-6 sm:text-xs">
          © 2026 CIRCLE. Made for meaningful connections.
        </footer>

      </div>
    </div>
  );
}
