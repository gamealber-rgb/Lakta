import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';

interface PageHeaderProps {
  title: string;
  description?: string;
  action?: { label: string; to: string };
  onAction?: () => void;
  actionLabel?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  description,
  action,
  onAction,
  actionLabel,
}) => (
  <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
    <div>
      <h1 className="admin-page-title">{title}</h1>
      {description && <p className="mt-1 text-sm text-slate-500">{description}</p>}
    </div>
    {action && (
      <Link to={action.to}>
        <Button>{action.label}</Button>
      </Link>
    )}
    {onAction && actionLabel && <Button onClick={onAction}>{actionLabel}</Button>}
  </div>
);
