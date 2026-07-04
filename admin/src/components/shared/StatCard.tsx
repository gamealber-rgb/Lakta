import { LucideIcon, TrendingDown, TrendingUp } from 'lucide-react';
import { cn } from '@/utils/cn';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  changePercent?: number;
  className?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon: Icon,
  changePercent,
  className,
}) => {
  const hasChange = changePercent !== undefined;
  const isPositive = hasChange && changePercent >= 0;

  return (
    <div className={cn('rounded-xl bg-white p-5 shadow-card', className)}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{value}</p>
          {hasChange && (
            <p
              className={cn(
                'mt-2 flex items-center gap-1 text-xs font-medium',
                isPositive ? 'text-green-600' : 'text-red-600'
              )}
            >
              {isPositive ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
              {Math.abs(changePercent)}% عن الفترة السابقة
            </p>
          )}
        </div>
        <div className="rounded-xl bg-brand-muted p-3 text-brand">
          <Icon className="h-6 w-6" />
        </div>
      </div>
    </div>
  );
};
