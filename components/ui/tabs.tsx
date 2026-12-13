"use client";

import * as TabsPrimitive from "@radix-ui/react-tabs";
import * as React from "react";
import { cn } from "@/lib/utils";

export const Tabs = TabsPrimitive.Root;

export const TabsList = React.forwardRef<
  React.ComponentRef<typeof TabsPrimitive.List>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.List
    ref={ref}
    className={cn("glass inline-flex max-w-full items-center gap-1 overflow-x-auto overflow-y-hidden rounded-full p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden", className)}
    {...props}
  />
));
TabsList.displayName = "TabsList";

export const TabsTrigger = React.forwardRef<
  React.ComponentRef<typeof TabsPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Trigger
    ref={ref}
    className={cn(
      "shrink-0 whitespace-nowrap rounded-full px-3 py-2 text-[12px] sm:px-4 sm:text-[13px] text-charcoal-soft transition-colors duration-300 hover:text-burgundy data-[state=active]:bg-white/85 data-[state=active]:text-burgundy data-[state=active]:shadow-[inset_0_1px_0_#fff,0_6px_14px_-8px_rgb(123_30_58/0.45)]",
      className
    )}
    {...props}
  />
));
TabsTrigger.displayName = "TabsTrigger";

export const TabsContent = React.forwardRef<
  React.ComponentRef<typeof TabsPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Content ref={ref} className={cn("tab-in outline-none", className)} {...props} />
));
TabsContent.displayName = "TabsContent";
