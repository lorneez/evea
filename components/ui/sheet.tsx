"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";
import { cn } from "@/lib/utils";

export const Sheet = DialogPrimitive.Root;
export const SheetTrigger = DialogPrimitive.Trigger;
export const SheetClose = DialogPrimitive.Close;
export const SheetTitle = DialogPrimitive.Title;
export const SheetDescription = DialogPrimitive.Description;

const sheetVariants = cva(
  "sheet fixed z-50 flex flex-col bg-ivory/80 shadow-lift outline-none backdrop-blur-2xl backdrop-saturate-150",
  {
    variants: {
      side: {
        right: "sheet-right inset-y-0 right-0 h-full w-full max-w-md border-l border-line",
        left: "sheet-left inset-y-0 left-0 h-full w-full max-w-md border-r border-line/70",
        top: "sheet-top inset-x-0 top-0 max-h-[92svh] overflow-y-auto border-b border-line",
        bottom:
          "sheet-bottom inset-x-0 bottom-0 mx-auto max-h-[88svh] w-full max-w-3xl rounded-t-lg border border-b-0 border-line",
        /* product detail: a tray from below on phones, a side panel above */
        detail:
          "sheet-detail inset-x-0 bottom-0 max-h-[92svh] overflow-y-auto rounded-t-lg border-t border-line sm:inset-y-0 sm:left-auto sm:right-0 sm:max-h-none sm:w-full sm:max-w-lg sm:rounded-none sm:border-l sm:border-t-0",
      },
    },
    defaultVariants: { side: "right" },
  }
);

export interface SheetContentProps
  extends React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content>,
    VariantProps<typeof sheetVariants> {
  overlayClassName?: string;
}

export const SheetContent = React.forwardRef<
  React.ComponentRef<typeof DialogPrimitive.Content>,
  SheetContentProps
>(({ side, className, overlayClassName, children, ...props }, ref) => (
  <DialogPrimitive.Portal>
    <DialogPrimitive.Overlay
      className={cn("sheet-overlay fixed inset-0 z-50 bg-charcoal/40", overlayClassName)}
    />
    <DialogPrimitive.Content ref={ref} className={cn(sheetVariants({ side }), className)} {...props}>
      {children}
    </DialogPrimitive.Content>
  </DialogPrimitive.Portal>
));
SheetContent.displayName = "SheetContent";
