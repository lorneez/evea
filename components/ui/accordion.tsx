"use client";

import * as AccordionPrimitive from "@radix-ui/react-accordion";
import * as React from "react";
import { cn } from "@/lib/utils";

export const Accordion = AccordionPrimitive.Root;

export const AccordionItem = React.forwardRef<
  React.ComponentRef<typeof AccordionPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Item>
>(({ className, ...props }, ref) => (
  <AccordionPrimitive.Item ref={ref} className={cn("border-b border-line/80", className)} {...props} />
));
AccordionItem.displayName = "AccordionItem";

export const AccordionTrigger = React.forwardRef<
  React.ComponentRef<typeof AccordionPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Trigger>
>(({ className, children, ...props }, ref) => (
  <AccordionPrimitive.Header className="flex">
    <AccordionPrimitive.Trigger
      ref={ref}
      className={cn(
        "group flex flex-1 items-center justify-between gap-4 py-5 text-left font-subhead text-[22px] leading-snug text-charcoal lowercase transition-colors hover:text-burgundy",
        className
      )}
      {...props}
    >
      {children}
      <span
        aria-hidden="true"
        className="relative size-7 shrink-0 rounded-full border border-line transition-colors group-hover:border-burgundy/50"
      >
        <span className="absolute left-1/2 top-1/2 h-px w-3 -translate-x-1/2 bg-burgundy" />
        <span className="absolute left-1/2 top-1/2 h-3 w-px -translate-y-1/2 bg-burgundy transition-transform duration-300 group-data-[state=open]:rotate-90" />
      </span>
    </AccordionPrimitive.Trigger>
  </AccordionPrimitive.Header>
));
AccordionTrigger.displayName = "AccordionTrigger";

export const AccordionContent = React.forwardRef<
  React.ComponentRef<typeof AccordionPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Content>
>(({ className, children, ...props }, ref) => (
  <AccordionPrimitive.Content ref={ref} className="accordion-content overflow-hidden" {...props}>
    <div className={cn("pb-6 text-[15px] leading-relaxed text-charcoal-soft", className)}>{children}</div>
  </AccordionPrimitive.Content>
));
AccordionContent.displayName = "AccordionContent";
