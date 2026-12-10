import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";

const badgeVariants = cva(
  "inline-flex items-center justify-center rounded-sm border px-2 py-0.5 text-xs font-medium w-fit h-6 whitespace-nowrap shrink-0 [&>svg]:size-3 gap-1 [&>svg]:pointer-events-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive transition-[color,box-shadow] overflow-hidden",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground [a]:hover:bg-primary/80",
        secondary:
          "bg-secondary text-secondary-foreground [a]:hover:bg-secondary/80",
        destructive:
          "bg-destructive/10 text-destructive focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:focus-visible:ring-destructive/40 [a]:hover:bg-destructive/20",
        outline:
          "border-border text-foreground [a]:hover:bg-muted [a]:hover:text-muted-foreground",
        ghost:
          "hover:bg-muted hover:text-muted-foreground dark:hover:bg-muted/50",
        link: "text-primary underline-offset-4 hover:underline",
        // default:
        //   "border-transparent bg-primary text-primary-foreground [a&]:hover:bg-primary/90",
        // secondary:
        //   "border-transparent bg-secondary text-secondary-foreground [a&]:hover:bg-secondary/90",
        // destructive:
        //   "border-transparent bg-destructive text-white [a&]:hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/60",
        // outline:
        //   "text-foreground [a&]:hover:bg-accent [a&]:hover:text-accent-foreground",
        minor:
          "border-transparent bg-professional-secondary/16 text-professional-secondary font-medium [a&]:hover:bg-professional-secondary/90",
        danger:
          "border-transparent bg-professional-danger/16 text-professional-danger font-medium [a&]:hover:bg-professional-danger/90",
        warning:
          "border-transparent bg-professional-warning/16 text-professional-warning font-medium [a&]:hover:bg-professional-warning/90",
        success:
          "border-transparent bg-professional-success/16 text-professional-success font-medium [a&]:hover:bg-professional-success/90",
        info: "border-transparent bg-professional-info/16 text-professional-info font-medium [a&]:hover:bg-professional-info/90",
        light:
          "border-transparent bg-professional-light/16 text-professional-light font-medium [a&]:hover:bg-professional-light/90",
        dark: "border-transparent bg-professional-dark/16 text-professional-dark font-medium [a&]:hover:bg-professional-dark/90",
        "primary-1":
          "border-transparent bg-professional-primary-1/16 text-professional-primary-1 font-medium [a&]:hover:bg-professional-primary-1/90",
        "primary-2":
          "border-transparent bg-professional-primary-2/16 text-professional-primary-2 font-medium [a&]:hover:bg-professional-primary-2/90",
        "primary-3":
          "border-transparent bg-professional-primary-3/16 text-professional-primary-3 font-medium [a&]:hover:bg-professional-primary-3/90",
        "primary-4":
          "border-transparent bg-professional-primary-4/16 text-professional-primary-4 font-medium [a&]:hover:bg-professional-primary-4/90",
        "primary-5":
          "border-transparent bg-professional-primary-5/16 text-professional-primary-5 font-medium [a&]:hover:bg-professional-primary-5/90",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

function Badge({
  className,
  variant = "default",
  render,
  ...props
}: useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cn(badgeVariants({ variant }), className),
      },
      props,
    ),
    render,
    state: {
      slot: "badge",
      variant,
    },
  });
}

export { Badge, badgeVariants };
