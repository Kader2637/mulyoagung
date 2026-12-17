import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#176B45]/40 disabled:pointer-events-none disabled:opacity-50 cursor-pointer hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97]",
  {
    variants: {
      variant: {
        default:
          "bg-[#176B45] text-white shadow-sm hover:bg-[#135838] hover:shadow-md",
        secondary:
          "bg-[#20A36A] text-white shadow-sm hover:bg-[#1B8C5B]",
        outline:
          "border border-[#E6ECE7] bg-white text-[#1B2921] hover:bg-[#F8FAF7] hover:border-[#176B45]/30",
        ghost: "text-[#1B2921] hover:bg-[#EAF5EF] hover:text-[#176B45]",
        destructive:
          "bg-red-600 text-white hover:bg-red-700 shadow-sm",
        soft: "bg-[#EAF5EF] text-[#176B45] hover:bg-[#D7EDE0]",
      },
      size: {
        default: "h-10 px-5 py-2",
        sm: "h-8 rounded-lg px-3 text-xs",
        lg: "h-12 rounded-xl px-6 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
