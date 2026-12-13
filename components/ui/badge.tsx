import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1 text-[11px] font-medium tracking-[0.16em] uppercase",
  {
    variants: {
      variant: {
        soft: "bg-blush text-burgundy",
        paper: "border border-line bg-paper text-burgundy",
        outline: "border border-line text-charcoal-soft",
        solid: "bg-burgundy text-ivory",
        light: "bg-ivory text-burgundy",
      },
    },
    defaultVariants: { variant: "soft" },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
