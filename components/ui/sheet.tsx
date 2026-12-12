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
  "sheet fixed z-50 flex flex-col bg-ivory/95 shadow-[0_0_80px_-20px_rgba(48,43,44,0.45)] outline-none backdrop-blur-2xl",
  {
    variants: {
      side: {
        right: "sheet-right inset-y-0 right-0 h-full w-full max-w-md border-l border-line/70",
        left: "sheet-left inset-y-0 left-0 h-full w-full max-w-md border-r border-line/70",
        top: "sheet-top inset-x-0 top-0 max-h-[92svh] rounded-b-[32px] border-b border-line/70",
        bottom:
          "sheet-bottom inset-x-0 bottom-0 mx-auto max-h-[88svh] w-full max-w-3xl rounded-t-[32px] border border-b-0 border-line/70",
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
      className={cn("sheet-overlay fixed inset-0 z-50 bg-charcoal/30 backdrop-blur-[3px]", overlayClassName)}
    />
    <DialogPrimitive.Content ref={ref} className={cn(sheetVariants({ side }), className)} {...props}>
      {children}
    </DialogPrimitive.Content>
  </DialogPrimitive.Portal>
));
SheetContent.displayName = "SheetContent";
