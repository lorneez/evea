import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/* One calm pill in the brand's lowercase voice.
   Every variant sets an explicit color, so no browser blue in any state. */
export const buttonVariants = cva(
  "inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-full text-[14px] font-medium border border-transparent transition-[background-color,border-color,color,opacity,transform] duration-300 ease-[var(--ease-out)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-burgundy active:translate-y-px disabled:pointer-events-none disabled:opacity-45 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "lacquer sheen-hover text-ivory hover:-translate-y-px",
        secondary: "bg-blush text-burgundy hover:border-rose",
        outline: "glass sheen-hover text-burgundy hover:-translate-y-px",
        ghost: "text-burgundy hover:bg-burgundy/[0.06]",
        dark: "bg-charcoal text-ivory hover:bg-burgundy-deep",
        light: "sheen-hover bg-ivory text-burgundy shadow-soft hover:-translate-y-px hover:bg-white",
        link: "h-auto rounded-none p-0 text-burgundy underline decoration-burgundy/30 underline-offset-[6px] hover:decoration-burgundy",
      },
      size: {
        default: "h-11 px-6",
        sm: "h-10 px-5 text-[13px]",
        lg: "h-12 px-7",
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
