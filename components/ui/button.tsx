import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap text-sm font-semibold tracking-[0.01875rem] outline-none transition-[opacity,transform,border-color,box-shadow] active:scale-[0.97] disabled:pointer-events-none disabled:scale-100 disabled:opacity-45 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/35 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40",
  {
    variants: {
      variant: {
        default:
          "border border-white/[0.16] bg-[rgba(255,255,255,0.815)] text-[#18191a] shadow-[var(--ray-button-shadow)] hover:opacity-60 rounded-full",
        destructive:
          "border border-[rgba(255,99,99,0.35)] bg-[var(--ray-red)] text-white shadow-[var(--ray-button-shadow)] hover:opacity-60 focus-visible:ring-destructive/25 rounded-md",
        outline:
          "border border-white/[0.1] bg-transparent text-[#cecece] shadow-[rgba(255,255,255,0.05)_0_1px_0_inset,rgba(0,0,0,0.2)_0_-1px_0_inset] hover:text-white hover:opacity-60 rounded-md",
        secondary:
          "border border-white/[0.08] bg-[#1b1c1e] text-[#f9f9f9] shadow-sm hover:opacity-60 rounded-md",
        ghost:
          "text-[#9c9c9d] shadow-none hover:opacity-60 hover:text-white rounded-full",
        link: "text-[var(--ray-blue)] underline-offset-4 shadow-none hover:opacity-60 hover:underline rounded-md",
      },
      size: {
        default: "h-9 px-4 py-2 has-[>svg]:px-3",
        sm: "h-8 gap-1.5 px-3 has-[>svg]:px-2.5",
        lg: "h-10 px-6 has-[>svg]:px-4",
        icon: "size-9",
        "icon-sm": "size-8",
        "icon-lg": "size-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
