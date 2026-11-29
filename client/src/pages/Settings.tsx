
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
  Check,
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
        aria-label={title}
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
  { name: "Appearance", icon: Moon },
];

export default function Settings() {
  const [activeSection, setActiveSection] = useState("Account");
  const [name, setName] = useState("Pritam Kumar Das");
  const [email, setEmail] = useState("pritam@example.com");
  const [language, setLanguage] = useState("English");
  const [saved, setSaved] = useState(false);

  return (
    <div>
      <PageHeader
        title="Settings"
        subtitle="Manage your account and preferences."
      />

      <div className="grid min-w-0 gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
        <Card className="flex h-fit gap-1 overflow-x-auto p-2 lg:block lg:p-3">
          {sections.map(({ name, icon: Icon }) => (
            <button
              key={name}
              onClick={() => setActiveSection(name)}
              className={`flex shrink-0 items-center gap-3 whitespace-nowrap rounded-xl px-4 py-3 text-sm transition lg:w-full ${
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

        <div className="min-w-0 space-y-6">
          {activeSection === "Account" && (
            <Card className="p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold">Account information</h2>
                  <p className="mt-1 text-sm text-gray-500">Manage your personal account details.</p>
                </div>
                <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-300">Verified member</span>
              </div>

              <div className="mt-7 space-y-5">
                <div>
                  <label className="mb-2 block text-sm text-gray-400">
                    Full name
                  </label>
                  <input
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setSaved(false);
                    }}
                    autoComplete="name"
                    className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm outline-none focus:border-purple-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-gray-400">
                    Email address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setSaved(false);
                    }}
                    autoComplete="email"
                    className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm outline-none focus:border-purple-500"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setSaved(true)}
                  className="flex items-center gap-2 rounded-xl bg-purple-600 px-5 py-3 text-sm font-semibold hover:bg-purple-500"
                >
                  <Save size={16} /> Save changes
                </button>
                {saved && <p role="status" className="flex items-center gap-2 text-sm text-emerald-300"><Check size={16} /> Changes saved.</p>}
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

          {activeSection === "Appearance" && (
            <Card className="p-6">
              <div className="flex items-start gap-3">
                <div className="rounded-xl bg-purple-500/10 p-3 text-purple-300"><Eye size={19} /></div>
                <div>
                  <h2 className="text-lg font-semibold">Appearance and language</h2>
                  <p className="mt-1 text-sm text-gray-500">Choose how CIRCLE looks and reads across your devices.</p>
                </div>
              </div>
              <div className="mt-6 flex items-center justify-between gap-4 border-b border-white/10 py-5">
                <div className="flex items-start gap-3">
                  <Moon className="mt-0.5 text-purple-300" size={18} />
                  <div>
                    <h4 className="text-sm font-semibold">Dark appearance</h4>
                    <p className="mt-1 text-xs leading-5 text-gray-500">A comfortable, low-glare look for your space.</p>
                  </div>
                </div>
                <span className="shrink-0 rounded-full bg-purple-500/10 px-3 py-1 text-xs text-purple-300">On</span>
              </div>
              <label className="flex flex-wrap items-center justify-between gap-3 py-5">
                <span>
                  <span className="flex items-center gap-2 text-sm font-semibold"><Globe size={17} className="text-purple-300" />Display language</span>
                  <span className="mt-1 block text-xs text-gray-500">Choose your preferred language.</span>
                </span>
                <select
                  value={language}
                  onChange={(event) => setLanguage(event.target.value)}
                  className="min-w-32 rounded-xl border border-white/10 bg-[#151421] px-3 py-2.5 text-sm text-white outline-none focus:border-purple-500"
                >
                  <option>English</option>
                  <option>Hindi</option>
                  <option>Bengali</option>
                </select>
              </label>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
