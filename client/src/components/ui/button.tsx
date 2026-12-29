import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "@/utils/cn";

const buttonVariants = cva(
  "group/btn inline-flex min-h-12 items-center justify-center gap-2.5 rounded-[10px] px-5.5 text-base font-semibold transition-[background,color,box-shadow,transform] duration-300 ease-machine active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60 [&_svg]:size-[1.1em] [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "bg-electric text-white shadow-[inset_0_1px_0_#ffffff4d,0_1px_2px_#0b163040] hover:bg-ink hover:text-bg",
        outline: "bg-surface text-ink shadow-[inset_0_0_0_1px_var(--line),0_1px_2px_#0b163014] hover:shadow-[inset_0_0_0_1.5px_var(--ink)]",
        text: "px-0 text-ink underline decoration-accent decoration-2 underline-offset-8 hover:text-accent",
      },
    },
    defaultVariants: { variant: "primary" },
  },
);

export function Button({ className, variant, asChild, ...props }: ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "button";
  return <Comp className={cn(buttonVariants({ variant }), className)} {...props} />;
}
