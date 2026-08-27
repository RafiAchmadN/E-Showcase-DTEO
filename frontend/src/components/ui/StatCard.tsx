import { cn } from '@/lib/utils';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: string | number;
  badge?: string;
  className?: string;
}

export default function StatCard({ icon: Icon, label, value, badge, className }: StatCardProps) {
  return (
    <div className={cn('rounded-xl border border-surface-border bg-white p-5 border-l-4 border-l-primary', className)}>
      <div className="flex items-center justify-between">
        <div className="rounded-lg bg-primary-50 p-2">
          <Icon className="h-5 w-5 text-primary" />
        </div>
        {badge && (
          <span className="rounded-full bg-primary px-2.5 py-0.5 text-xs font-semibold text-white">
            {badge}
          </span>
        )}
      </div>
      <p className="mt-3 text-xs font-bold uppercase tracking-wider text-gray-400">{label}</p>
      <p className="mt-1 text-3xl font-black text-gray-900">{value}</p>
    </div>
  );
}
