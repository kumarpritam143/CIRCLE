import { useEffect, useState } from "react";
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
import { getSettings, updateMyProfile, updateSettings, type UserSettings, type UserSettingsPatch } from "../services/api";
import { useAuth } from "../context/useAuth";

function SettingToggle({
  title,
  description,
  enabled,
  onChange,
  disabled = false,
}: {
  title: string;
  description: string;
  enabled: boolean;
  onChange: (enabled: boolean) => void;
  disabled?: boolean;
}) {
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
        disabled={disabled}
        onClick={() => onChange(!enabled)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition disabled:opacity-50 ${
          enabled ? "bg-purple-600" : "bg-gray-700"
        }`}
      >
        <span className={`absolute top-1 h-4 w-4 rounded-full bg-white transition-all ${enabled ? "left-6" : "left-1"}`} />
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
  const { user, refreshProfile, signOut } = useAuth();
  const [activeSection, setActiveSection] = useState("Account");
  const [name, setName] = useState(user?.displayName ?? "");
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [savingAccount, setSavingAccount] = useState(false);
  const [savingSetting, setSavingSetting] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getSettings()
      .then((result) => {
        if (active) setSettings(result);
      })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : "Could not load settings.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const saveAccount = async () => {
    const displayName = name.trim();
    if (!displayName) {
      setError("Enter your name before saving.");
      return;
    }
    setSavingAccount(true);
    setError(null);
    setSaved(false);
    try {
      await updateMyProfile({ displayName });
      await refreshProfile();
      setSaved(true);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save your profile.");
    } finally {
      setSavingAccount(false);
    }
  };

  const changeSettings = async (changes: UserSettingsPatch) => {
    if (!settings || savingSetting) return;
    const previous = settings;
    const updated: UserSettings = {
      notificationPreferences: { ...settings.notificationPreferences, ...changes.notificationPreferences },
      privacy: { ...settings.privacy, ...changes.privacy },
      security: { ...settings.security, ...changes.security },
      appearance: { ...settings.appearance, ...changes.appearance },
    };
    setSettings(updated);
    setSavingSetting(true);
    setError(null);
    try {
      await updateSettings(changes);
    } catch (updateError) {
      setSettings(previous);
      setError(updateError instanceof Error ? updateError.message : "Could not update settings.");
    } finally {
      setSavingSetting(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (signOutError) {
      setError(signOutError instanceof Error ? signOutError.message : "Could not sign out.");
    }
  };

  return (
    <div>
      <PageHeader title="Settings" subtitle="Manage your account and preferences." />
      {error && <p role="alert" className="mb-4 text-sm text-rose-300">{error}</p>}

      <div className="grid min-w-0 gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
        <Card className="flex h-fit gap-1 overflow-x-auto p-2 lg:block lg:p-3">
          {sections.map(({ name: sectionName, icon: Icon }) => (
            <button
              key={sectionName}
              type="button"
              onClick={() => setActiveSection(sectionName)}
              className={`flex shrink-0 items-center gap-3 whitespace-nowrap rounded-xl px-4 py-3 text-sm transition lg:w-full ${
                activeSection === sectionName ? "bg-purple-500/15 text-purple-300" : "text-gray-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              <Icon size={18} />
              {sectionName}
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
                  <label htmlFor="settings-name" className="mb-2 block text-sm text-gray-400">Full name</label>
                  <input
                    id="settings-name"
                    value={name}
                    onChange={(event) => {
                      setName(event.target.value);
                      setSaved(false);
                    }}
                    autoComplete="name"
                    className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm outline-none focus:border-purple-500"
                  />
                </div>

                <div>
                  <label htmlFor="settings-email" className="mb-2 block text-sm text-gray-400">Email address</label>
                  <input
                    id="settings-email"
                    type="email"
                    value={user?.email ?? ""}
                    readOnly
                    autoComplete="email"
                    className="w-full cursor-not-allowed rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-gray-500 outline-none"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => void saveAccount()}
                  disabled={savingAccount || loading}
                  className="flex items-center gap-2 rounded-xl bg-purple-600 px-5 py-3 text-sm font-semibold hover:bg-purple-500 disabled:opacity-50"
                >
                  <Save size={16} /> {savingAccount ? "Saving…" : "Save changes"}
                </button>
                {saved && <p role="status" className="flex items-center gap-2 text-sm text-emerald-300"><Check size={16} /> Changes saved.</p>}
              </div>
            </Card>
          )}

          {activeSection === "Notifications" && (
            <Card className="divide-y divide-white/10 px-6">
              <h2 className="pt-6 text-lg font-semibold">Notification preferences</h2>
              {loading ? <p className="py-6 text-sm text-gray-500">Loading preferences…</p> : !settings ? <p className="py-6 text-sm text-gray-500">Preferences are unavailable.</p> : (
                <>
                  <SettingToggle title="New matches" description="Get notified when someone matches with you." enabled={settings.notificationPreferences.matches} disabled={savingSetting} onChange={(matches) => void changeSettings({ notificationPreferences: { matches } })} />
                  <SettingToggle title="Messages" description="Receive notifications for new messages." enabled={settings.notificationPreferences.messages} disabled={savingSetting} onChange={(messages) => void changeSettings({ notificationPreferences: { messages } })} />
                  <SettingToggle title="New followers" description="Know when someone follows your profile." enabled={settings.notificationPreferences.followers} disabled={savingSetting} onChange={(followers) => void changeSettings({ notificationPreferences: { followers } })} />
                  <SettingToggle title="Plans and events" description="Updates about upcoming activities." enabled={settings.notificationPreferences.plans} disabled={savingSetting} onChange={(plans) => void changeSettings({ notificationPreferences: { plans } })} />
                  <SettingToggle title="Email notifications" description="Receive important updates through email." enabled={settings.notificationPreferences.email} disabled={savingSetting} onChange={(email) => void changeSettings({ notificationPreferences: { email } })} />
                </>
              )}
            </Card>
          )}

          {activeSection === "Privacy" && (
            <Card className="divide-y divide-white/10 px-6">
              <h2 className="pt-6 text-lg font-semibold">Privacy preferences</h2>
              {loading ? <p className="py-6 text-sm text-gray-500">Loading preferences…</p> : !settings ? <p className="py-6 text-sm text-gray-500">Preferences are unavailable.</p> : (
                <>
                  <SettingToggle title="Show online status" description="Let other people see when you are online." enabled={settings.privacy.showOnline} disabled={savingSetting} onChange={(showOnline) => void changeSettings({ privacy: { showOnline } })} />
                  <SettingToggle title="Public profile" description="Allow people to discover your profile." enabled={settings.privacy.publicProfile} disabled={savingSetting} onChange={(publicProfile) => void changeSettings({ privacy: { publicProfile } })} />
                  <SettingToggle title="Show location" description="Display your city on your profile." enabled={settings.privacy.showLocation} disabled={savingSetting} onChange={(showLocation) => void changeSettings({ privacy: { showLocation } })} />
                  <SettingToggle title="Profile visibility" description="Allow your profile to appear in discovery." enabled={settings.privacy.discoverable} disabled={savingSetting} onChange={(discoverable) => void changeSettings({ privacy: { discoverable } })} />
                </>
              )}
            </Card>
          )}

          {activeSection === "Security" && (
            <Card className="divide-y divide-white/10 px-6">
              <h2 className="pt-6 text-lg font-semibold">Security settings</h2>
              {loading ? <p className="py-6 text-sm text-gray-500">Loading preferences…</p> : !settings ? <p className="py-6 text-sm text-gray-500">Preferences are unavailable.</p> : (
                <>
                  <SettingToggle title="Two-factor authentication" description="Add another layer of account protection." enabled={settings.security.twoFactorEnabled} disabled={savingSetting} onChange={(twoFactorEnabled) => void changeSettings({ security: { twoFactorEnabled } })} />
                  <SettingToggle title="Login notifications" description="Get notified about new account sign-ins." enabled={settings.security.loginNotifications} disabled={savingSetting} onChange={(loginNotifications) => void changeSettings({ security: { loginNotifications } })} />
                  <button type="button" onClick={() => void handleSignOut()} className="my-5 rounded-xl border border-red-500/20 px-5 py-3 text-sm font-semibold text-red-400 hover:bg-red-500/10">
                    Sign out of account
                  </button>
                </>
              )}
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
              {loading ? <p className="py-6 text-sm text-gray-500">Loading preferences…</p> : !settings ? <p className="py-6 text-sm text-gray-500">Preferences are unavailable.</p> : (
                <>
                  <div className="mt-6 flex items-center justify-between gap-4 border-b border-white/10 py-5">
                    <div className="flex items-start gap-3">
                      <Moon className="mt-0.5 text-purple-300" size={18} />
                      <div>
                        <h4 className="text-sm font-semibold">Appearance</h4>
                        <p className="mt-1 text-xs leading-5 text-gray-500">Choose your preferred color theme.</p>
                      </div>
                    </div>
                    <select
                      value={settings.appearance.theme}
                      disabled={savingSetting}
                      onChange={(event) => {
                        const theme = event.target.value;
                        if (theme === "dark" || theme === "light" || theme === "system") {
                          void changeSettings({ appearance: { theme } });
                        }
                      }}
                      aria-label="Color theme"
                      className="shrink-0 rounded-xl border border-white/10 bg-[#151421] px-3 py-2.5 text-sm text-white outline-none focus:border-purple-500"
                    >
                      <option value="dark">Dark</option>
                      <option value="light">Light</option>
                      <option value="system">System</option>
                    </select>
                  </div>
                  <label className="flex flex-wrap items-center justify-between gap-3 py-5">
                    <span>
                      <span className="flex items-center gap-2 text-sm font-semibold"><Globe size={17} className="text-purple-300" />Display language</span>
                      <span className="mt-1 block text-xs text-gray-500">Choose your preferred language.</span>
                    </span>
                    <select
                      value={settings.appearance.language}
                      disabled={savingSetting}
                      onChange={(event) => void changeSettings({ appearance: { language: event.target.value } })}
                      aria-label="Display language"
                      className="min-w-32 rounded-xl border border-white/10 bg-[#151421] px-3 py-2.5 text-sm text-white outline-none focus:border-purple-500"
                    >
                      <option>English</option>
                      <option>Hindi</option>
                      <option>Bengali</option>
                    </select>
                  </label>
                </>
              )}
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
