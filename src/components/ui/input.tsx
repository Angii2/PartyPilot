import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        "w-full rounded-xl2 border border-black/10 bg-white px-4 py-2.5 text-sm text-ink placeholder:text-ink/40 outline-none transition focus:border-coral-500 focus:ring-2 focus:ring-coral-500/20",
        className
      )}
      {...props}
    />
  )
);
Input.displayName = "Input";

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => (
    <textarea
      ref={ref}
      className={cn(
        "w-full rounded-xl2 border border-black/10 bg-white px-4 py-2.5 text-sm text-ink placeholder:text-ink/40 outline-none transition focus:border-coral-500 focus:ring-2 focus:ring-coral-500/20",
        className
      )}
      {...props}
    />
  )
);
Textarea.displayName = "Textarea";

export const Select = React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className, children, ...props }, ref) => (
    <select
      ref={ref}
      className={cn(
        "w-full rounded-xl2 border border-black/10 bg-white px-4 py-2.5 text-sm text-ink outline-none transition focus:border-coral-500 focus:ring-2 focus:ring-coral-500/20",
        className
      )}
      {...props}
    >
      {children}
    </select>
  )
);
Select.displayName = "Select";

export function Label({ className, ...props }: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return <label className={cn("mb-1.5 block text-sm font-medium text-ink/80", className)} {...props} />;
}
