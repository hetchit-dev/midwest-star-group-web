import { cn } from '../lib/utils';

export function Button({
  className,
  variant = 'default',
  size = 'default',
  ...props
}) {
  const base =
    'inline-flex items-center justify-center rounded-md font-medium transition disabled:opacity-50';

  const variants = {
    default: 'bg-primary-700 text-white hover:bg-primary-600',
    outline: 'border bg-white hover:bg-muted',
  };

  const sizes = {
    default: 'h-9 px-4',
    lg: 'h-10 px-6',
  };

  return (
    <button
      className={cn(base, variants[variant], sizes[size], className)}
      {...props}
    />
  );
}
