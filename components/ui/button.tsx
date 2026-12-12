import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/* shadcn-style button. Every variant carries an explicit color — no browser
   default link/button blue in any state. Press = quiet scale, hover = lift. */
export const buttonVariants = cva(
  "group/btn relative inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-full font-medium tracking-[0.01em] transition-[transform,box-shadow,background-color,border-color,color,opacity] duration-300 ease-[var(--ease-out)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-burgundy active:scale-[0.97] disabled:pointer-events-none disabled:opacity-45 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary:
          "bg-burgundy text-ivory shadow-[0_1px_0_0_rgba(255,255,255,0.18)_inset,0_10px_24px_-10px_rgba(123,30,58,0.6)] hover:-translate-y-px hover:bg-burgundy-deep hover:shadow-[0_1px_0_0_rgba(255,255,255,0.18)_inset,0_16px_32px_-12px_rgba(123,30,58,0.65)]",
        secondary:
          "bg-blush text-burgundy shadow-[0_1px_0_0_rgba(255,255,255,0.6)_inset] hover:-translate-y-px hover:bg-[#f0d0da]",
        outline:
          "border border-burgundy/25 bg-white/40 text-burgundy backdrop-blur-sm hover:-translate-y-px hover:border-burgundy/60 hover:bg-white/70",
        ghost: "text-burgundy hover:bg-burgundy/[0.06]",
        dark: "bg-charcoal text-ivory shadow-[0_10px_24px_-12px_rgba(48,43,44,0.7)] hover:-translate-y-px hover:bg-black",
        light:
          "bg-ivory text-burgundy shadow-[0_10px_30px_-14px_rgba(0,0,0,0.5)] hover:-translate-y-px hover:bg-white",
        link: "h-auto rounded-none p-0 text-burgundy underline decoration-burgundy/30 underline-offset-[6px] hover:decoration-burgundy active:scale-100",
      },
      size: {
        default: "h-11 px-6 text-sm",
        sm: "h-9 px-4 text-[13px]",
        lg: "h-[52px] px-8 text-[15px]",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: { variant: "primary", size: "default" },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, type = "button", ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        type={asChild ? undefined : type}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button };
