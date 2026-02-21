import type * as React from "react";
import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "border-4 border-foreground bg-background px-4 py-2 text-sm font-bold uppercase tracking-widest outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 h-12 w-full rounded-none",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
