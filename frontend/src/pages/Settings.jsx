import { useEffect, useState } from 'react';
import { Bell, MoonStar, Shield, SlidersHorizontal } from 'lucide-react';
import Card from '../components/Card';

const settingsConfig = [
  {
    key: 'notifications',
    icon: Bell,
    title: 'Care notifications',
    description: 'Receive alerts when reports finish analyzing or when a higher-risk result is detected.',
  },
  {
    key: 'privacy',
    icon: Shield,
    title: 'Privacy reminders',
    description: 'Show extra confirmation prompts before downloading or sharing sensitive medical outputs.',
  },
  {
    key: 'dense',
    icon: SlidersHorizontal,
    title: 'Compact tables',
    description: 'Use denser spacing across history tables and dashboard widgets.',
  },
];

const Settings = () => {
  const [isDarkMode, setIsDarkMode] = useState(document.documentElement.classList.contains('dark'));
  const [preferences, setPreferences] = useState({
    notifications: true,
    privacy: true,
    dense: false,
  });

  useEffect(() => {
    const storedPrefs = localStorage.getItem('healthvision-settings');
    if (storedPrefs) {
      setPreferences(JSON.parse(storedPrefs));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('healthvision-settings', JSON.stringify(preferences));
  }, [preferences]);

  const handleThemeToggle = () => {
    const next = !isDarkMode;
    setIsDarkMode(next);
    document.documentElement.classList.toggle('dark', next);
    localStorage.setItem('healthvision-theme', next ? 'dark' : 'light');
  };

  return (
    <div className="space-y-6">
      <Card className="p-6 md:p-8">
        <p className="section-title mb-3">Settings</p>
        <h1 className="text-3xl font-semibold text-slate-900 dark:text-white">Personalize your care workspace</h1>
        <p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">
          Adjust dashboard behavior, notifications, and theme preferences while keeping the rest of the healthcare workflow unchanged.
        </p>
      </Card>

      <div className="grid gap-6 xl:grid-cols-[1fr,320px]">
        <div className="space-y-4">
          {settingsConfig.map((item) => (
            <Card key={item.key} className="p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-50 text-primary-500 dark:bg-primary-500/10 dark:text-primary-300">
                    <item.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-slate-900 dark:text-white">{item.title}</h2>
                    <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">{item.description}</p>
                  </div>
                </div>
                <button
                  onClick={() => setPreferences((prev) => ({ ...prev, [item.key]: !prev[item.key] }))}
                  className={`relative h-7 w-12 rounded-full transition ${preferences[item.key] ? 'bg-primary-500' : 'bg-slate-300 dark:bg-slate-700'}`}
                >
                  <span className={`absolute top-1 h-5 w-5 rounded-full bg-white transition ${preferences[item.key] ? 'left-6' : 'left-1'}`} />
                </button>
              </div>
            </Card>
          ))}
        </div>

        <Card className="p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-700 dark:bg-white/5 dark:text-slate-200">
              <MoonStar className="h-5 w-5" />
            </div>
            <div>
              <p className="text-lg font-semibold text-slate-900 dark:text-white">Appearance</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">Switch between light and dark dashboard modes.</p>
            </div>
          </div>

          <button onClick={handleThemeToggle} className="btn-primary mt-6 w-full">
            {isDarkMode ? 'Use light mode' : 'Use dark mode'}
          </button>
        </Card>
      </div>
    </div>
  );
};

export default Settings;
