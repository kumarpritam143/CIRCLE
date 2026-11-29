
import { useState } from "react";
import {
  UserRound,
  Bell,
  Shield,
  Lock,
  Eye,
  Globe,
  Moon,
  Save,
} from "lucide-react";

import { Card, PageHeader } from "../components/UI";

function SettingToggle({
  title,
  description,
  defaultChecked = false,
}: {
  title: string;
  description: string;
  defaultChecked?: boolean;
}) {
  const [enabled, setEnabled] = useState(defaultChecked);

  return (
    <div className="flex items-center justify-between gap-4 py-5">
      <div>
        <h4 className="text-sm font-semibold">{title}</h4>
        <p className="mt-1 text-xs leading-5 text-gray-500">{description}</p>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        onClick={() => setEnabled(!enabled)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${
          enabled ? "bg-purple-600" : "bg-gray-700"
        }`}
      >
        <span
          className={`absolute top-1 h-4 w-4 rounded-full bg-white transition-all ${
            enabled ? "left-6" : "left-1"
          }`}
        />
      </button>
    </div>
  );
}

const sections = [
  { name: "Account", icon: UserRound },
  { name: "Notifications", icon: Bell },
  { name: "Privacy", icon: Shield },
  { name: "Security", icon: Lock },
];

export default function Settings() {
  const [activeSection, setActiveSection] = useState("Account");
  const [name, setName] = useState("Pritam Kumar Das");
  const [email, setEmail] = useState("pritam@example.com");

  return (
    <div>
      <PageHeader
        title="Settings"
        subtitle="Manage your account and preferences."
      />

      <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
        <Card className="h-fit p-3">
          {sections.map(({ name, icon: Icon }) => (
            <button
              key={name}
              onClick={() => setActiveSection(name)}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${
                activeSection === name
                  ? "bg-purple-500/15 text-purple-300"
                  : "text-gray-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              <Icon size={18} />
              {name}
            </button>
          ))}
        </Card>

        <div className="space-y-6">
          {activeSection === "Account" && (
            <Card className="p-6">
              <h2 className="text-lg font-semibold">Account information</h2>
              <p className="mt-1 text-sm text-gray-500">
                Manage your personal account details.
              </p>

              <div className="mt-7 space-y-5">
                <div>
                  <label className="mb-2 block text-sm text-gray-400">
                    Full name
                  </label>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm outline-none focus:border-purple-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-gray-400">
                    Email address
                  </label>
                  <input
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm outline-none focus:border-purple-500"
                  />
                </div>

                <button className="flex items-center gap-2 rounded-xl bg-purple-600 px-5 py-3 text-sm font-semibold hover:bg-purple-500">
                  <Save size={16} /> Save changes
                </button>
              </div>
            </Card>
          )}

          {activeSection === "Notifications" && (
            <Card className="divide-y divide-white/10 px-6">
              <h2 className="pt-6 text-lg font-semibold">
                Notification preferences
              </h2>
              <SettingToggle title="New matches" description="Get notified when someone matches with you." defaultChecked />
              <SettingToggle title="Messages" description="Receive notifications for new messages." defaultChecked />
              <SettingToggle title="New followers" description="Know when someone follows your profile." defaultChecked />
              <SettingToggle title="Plans and events" description="Updates about upcoming activities." defaultChecked />
              <SettingToggle title="Email notifications" description="Receive important updates through email." />
            </Card>
          )}

          {activeSection === "Privacy" && (
            <Card className="divide-y divide-white/10 px-6">
              <h2 className="pt-6 text-lg font-semibold">Privacy preferences</h2>
              <SettingToggle title="Show online status" description="Let other people see when you are online." defaultChecked />
              <SettingToggle title="Public profile" description="Allow people to discover your profile." defaultChecked />
              <SettingToggle title="Show location" description="Display your city on your profile." defaultChecked />
              <SettingToggle title="Profile visibility" description="Allow your profile to appear in discovery." defaultChecked />
            </Card>
          )}

          {activeSection === "Security" && (
            <Card className="divide-y divide-white/10 px-6">
              <h2 className="pt-6 text-lg font-semibold">Security settings</h2>
              <SettingToggle title="Two-factor authentication" description="Add another layer of account protection." />
              <SettingToggle title="Login notifications" description="Get notified about new account sign-ins." defaultChecked />

              <button className="my-5 rounded-xl border border-red-500/20 px-5 py-3 text-sm font-semibold text-red-400 hover:bg-red-500/10">
                Sign out of account
              </button>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
