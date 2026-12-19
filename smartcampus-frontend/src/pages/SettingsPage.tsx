import { useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useI18n } from '../context/I18nContext';

export function SettingsPage() {
  const { dark, toggleTheme } = useTheme();
  const { lang, setLang } = useI18n();
  const [notificationsEnabled, setNotificationsEnabled] = useState(
    () => localStorage.getItem('sc_notifications_enabled') !== 'false'
  );

  const handleNotificationToggle = () => {
    const next = !notificationsEnabled;
    setNotificationsEnabled(next);
    localStorage.setItem('sc_notifications_enabled', String(next));
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-5">
      <h1 className="text-lg font-bold">Settings</h1>

      <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800">
        <div>
          <p className="text-sm font-semibold">Appearance</p>
          <p className="text-xs text-slate-500">Switch between Light and Dark mode</p>
        </div>
        <button
          onClick={toggleTheme}
          className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold"
        >
          {dark ? 'Switch to Light' : 'Switch to Dark'}
        </button>
      </div>

      <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800">
        <div>
          <p className="text-sm font-semibold">Language / ቋንቋ</p>
          <p className="text-xs text-slate-500">English and Amharic interface</p>
        </div>
        <select
          value={lang}
          onChange={(e) => setLang(e.target.value as 'en' | 'am')}
          className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
        >
          <option value="en">English</option>
          <option value="am">አማርኛ (Amharic)</option>
        </select>
      </div>

      <div className="flex items-center justify-between py-2">
        <div>
          <p className="text-sm font-semibold">Notifications</p>
          <p className="text-xs text-slate-500">Manage non-essential alerts</p>
        </div>
        <button
          onClick={handleNotificationToggle}
          className={`px-3.5 py-2 rounded-xl border text-xs font-semibold ${
            notificationsEnabled
              ? 'border-green-500 bg-green-100 text-green-700'
              : 'border-red-500 bg-red-100 text-red-700'
          }`}
        >
          {notificationsEnabled ? 'Disable Notifications' : 'Enable Notifications'}
        </button>
      </div>
    </div>
  );
}
