import type * as React from "react";
import { cn } from "@/lib/utils";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "border-4 border-foreground bg-background px-4 py-3 text-sm font-bold uppercase tracking-widest outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 min-h-[120px] rounded-none",
        className,
      )}
      {...props}
    />
  );
}

export { Textarea };
