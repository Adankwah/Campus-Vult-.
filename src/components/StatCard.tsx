import { LucideIcon } from 'lucide-react';

export default function StatCard({
  icon: Icon, label, value, sublabel, accent = 'primary',
}: {
  icon: LucideIcon;
  label: string;
  value: string | number;
  sublabel?: string;
  accent?: 'primary' | 'green' | 'amber' | 'purple';
}) {
  const accents: Record<string, string> = {
    primary: 'bg-primary-50 text-primary-600 dark:bg-primary-500/10',
    green: 'bg-green-50 text-green-600 dark:bg-green-500/10',
    amber: 'bg-amber-50 text-amber-600 dark:bg-amber-500/10',
    purple: 'bg-purple-50 text-purple-600 dark:bg-purple-500/10',
  };

  return (
    <div className="card animate-slide-up p-5">
      <div className={`inline-flex h-10 w-10 items-center justify-center rounded-lg ${accents[accent]}`}>
        <Icon className="h-5 w-5" />
      </div>
      <p className="mt-3 text-2xl font-bold">{value}</p>
      <p className="text-sm text-gray-500">{label}</p>
      {sublabel && <p className="mt-1 text-xs text-gray-400">{sublabel}</p>}
    </div>
  );
}
