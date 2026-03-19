import { cn } from '../lib/utils';
import * as React from 'react';
import * as TabsPrimitive from '@radix-ui/react-tabs';

const Tabs = ({ className, ...props }) => {
  return (
    <TabsPrimitive.Root className={cn('flex flex-col', className)} {...props} />
  );
};

const TabsList = ({ className, ...props }) => {
  return (
    <TabsPrimitive.List
      className={cn(
        'inline-flex items-center rounded-lg bg-gray-100 p-1',
        className,
      )}
      {...props}
    />
  );
};

const TabsTrigger = ({ className, ...props }) => {
  return (
    <TabsPrimitive.Trigger
      className={cn(
        'inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-all',
        'text-gray-500 hover:text-gray-900',
        'data-[state=active]:bg-white data-[state=active]:text-primary-700',
        'data-[state=active]:shadow-sm',
        'focus-visible:outline-none',
        className,
      )}
      {...props}
    />
  );
};

const TabsContent = ({ className, ...props }) => {
  return (
    <TabsPrimitive.Content
      className={cn('mt-4 outline-none', className)}
      {...props}
    />
  );
};

export { Tabs, TabsList, TabsTrigger, TabsContent };
