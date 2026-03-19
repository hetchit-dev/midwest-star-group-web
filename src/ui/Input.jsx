import { cn } from '../lib/utils';

export function Input({ className, type, ...props }) {
  return (
    <input
      type={type}
      className={cn(
        'flex w-full rounded-md border border-border bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary-500 disabled:opacity-50',
        className,
      )}
      {...props}
    />
  );
}
