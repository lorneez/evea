import * as React from "react";
import { cn } from "@/lib/utils";

const field =
  "w-full rounded-2xl border border-line bg-white/80 px-4 text-[15px] text-charcoal shadow-[0_1px_0_0_rgba(255,255,255,0.9)_inset] transition-[border-color,box-shadow] duration-300 placeholder:text-charcoal-soft focus:border-burgundy focus:outline-none focus:ring-4 focus:ring-burgundy/10 aria-[invalid=true]:border-raspberry";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type = "text", ...props }, ref) => (
    <input ref={ref} type={type} className={cn(field, "h-12", className)} {...props} />
  )
);
Input.displayName = "Input";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea ref={ref} className={cn(field, "min-h-[88px] resize-none py-3 leading-relaxed", className)} {...props} />
));
Textarea.displayName = "Textarea";
