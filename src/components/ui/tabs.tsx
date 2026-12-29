'use client';

import * as React from 'react';
import * as TabsPrimitives from '@radix-ui/react-tabs';
import { cn } from '@/lib/utils';

const Tabs = TabsPrimitives.Root;

const TabsList = React.forwardRef<
  React.ElementRef<typeof TabsPrimitives.List>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitives.List>
>(({ className, ...props }, ref) => (
  <TabsPrimitives.List
    ref={ref}
    className={cn(
      'no-scrollbar inline-flex h-[42px] max-w-full items-stretch gap-0.5 overflow-x-auto rounded-full bg-fill p-[3px] max-sm:h-[50px]',
      className
    )}
    {...props}
  />
));
TabsList.displayName = TabsPrimitives.List.displayName;

const TabsTrigger = React.forwardRef<
  React.ElementRef<typeof TabsPrimitives.Trigger>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitives.Trigger>
>(({ className, ...props }, ref) => (
  <TabsPrimitives.Trigger
    ref={ref}
    className={cn(
      'focus-ring inline-flex items-center justify-center gap-[7px] whitespace-nowrap rounded-full px-4 text-base font-medium text-muted-ink transition-colors -outline-offset-2! hover:text-foreground disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-pressed data-[state=active]:font-semibold data-[state=active]:text-foreground data-[state=active]:shadow-thumb',
      className
    )}
    {...props}
  />
));
TabsTrigger.displayName = TabsPrimitives.Trigger.displayName;

const TabsContent = React.forwardRef<
  React.ElementRef<typeof TabsPrimitives.Content>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitives.Content>
>(({ className, ...props }, ref) => (
  <TabsPrimitives.Content
    ref={ref}
    className={cn(
      'focus-ring mt-4 rounded-2xl',
      className
    )}
    {...props}
  />
));
TabsContent.displayName = TabsPrimitives.Content.displayName;

export { Tabs, TabsList, TabsTrigger, TabsContent };
