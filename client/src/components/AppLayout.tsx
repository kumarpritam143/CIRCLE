
import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { LoaderCircle, Sparkles } from "lucide-react";

import Sidebar from "./Sidebar";
import Header from "./Header";
import { useAuth } from "../context/useAuth";
import { Card, PrimaryButton } from "./UI";

export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { pathname } = useLocation();
  const { status, error, signIn, retry } = useAuth();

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
    const handleAction = status === "signedOut" ? signIn : retry;
    return (
      <div className="grid min-h-screen place-items-center bg-[#0b0a12] px-4 py-10 text-white">
        <Card className="w-full max-w-md p-7 text-center sm:p-9">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-purple-700 text-2xl font-bold shadow-lg shadow-purple-900/30">
            C
          </div>
          <p className="mt-5 text-xs font-bold tracking-[0.2em] text-purple-300">CIRCLE</p>
          <h1 className="mt-3 text-2xl font-bold">Your people. Your world.</h1>
          <p className="mt-3 text-sm leading-6 text-gray-400">
            Sign in with Google to securely open your profile and connections.
          </p>
          {error && <p role="alert" className="mt-4 text-sm text-rose-300">{error}</p>}
          <PrimaryButton
            onClick={() => void handleAction()}
            className="mt-6 w-full"
          >
            <Sparkles className="mr-2 inline" size={16} />
            {status === "signedOut" ? "Continue with Google" : "Try again"}
          </PrimaryButton>
        </Card>
      </div>
    );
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
