import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";

const badgeVariants = cva(
  "inline-flex items-center justify-center rounded-sm border px-2 py-0.5 text-xs font-medium w-fit h-6 whitespace-nowrap shrink-0 [&>svg]:size-3 gap-1 [&>svg]:pointer-events-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive transition-[color,box-shadow] overflow-hidden",
  {
    variants: {
      intent: {
        default: "[--intent:var(--primary)] [--on-intent:var(--primary-foreground)]",
        main: "[--intent:var(--professional-main)] [--on-intent:var(--color-white)]",
        sub: "[--intent:var(--professional-sub)] [--on-intent:var(--color-white)]",
        minor:
          "[--intent:var(--professional-minor)] [--on-intent:var(--color-white)]",
        success:
          "[--intent:var(--professional-success)] [--on-intent:var(--color-white)]",
        info: "[--intent:var(--professional-info)] [--on-intent:var(--color-white)]",
        warning:
          "[--intent:var(--professional-warning)] [--on-intent:var(--color-white)]",
        danger:
          "[--intent:var(--professional-danger)] [--on-intent:var(--color-white)]",
        light:
          "[--intent:var(--professional-light)] [--on-intent:var(--color-black)]",
        dark: "[--intent:var(--professional-dark)] [--on-intent:var(--color-white)]",
        first:
          "[--intent:var(--professional-first)] [--on-intent:var(--color-white)]",
        second:
          "[--intent:var(--professional-second)] [--on-intent:var(--color-white)]",
        third:
          "[--intent:var(--professional-third)] [--on-intent:var(--color-white)]",
        fourth:
          "[--intent:var(--professional-fourth)] [--on-intent:var(--color-white)]",
        fifth:
          "[--intent:var(--professional-fifth)] [--on-intent:var(--color-white)]",
      },
      variant: {
        default:
          "bg-(--intent) text-(color:--on-intent) [a&]:hover:bg-(--intent)/80",
        label:
          "border-transparent bg-(--intent)/24 text-(color:--intent) [a&]:hover:bg-(--intent) [a&]:hover:text-(color:--on-intent)",
        reverse:
          "border-(--intent) bg-background text-(color:--intent) [a&]:hover:bg-(--intent) [a&]:hover:text-(color:--on-intent)",
        secondary:
          "bg-secondary text-secondary-foreground [a]:hover:bg-secondary/80",
        destructive:
          "bg-destructive/10 text-destructive focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:focus-visible:ring-destructive/40 [a]:hover:bg-destructive/20",
        outline:
          "border-border text-foreground [a]:hover:bg-muted [a]:hover:text-muted-foreground",
        ghost:
          "hover:bg-muted hover:text-muted-foreground dark:hover:bg-muted/50",
        link: "text-(color:--intent) underline-offset-4 hover:underline",
      },
    },
    defaultVariants: {
      intent: "default",
      variant: "default",
    },
  },
);

function Badge({
  className,
  intent = "default",
  variant = "default",
  render,
  ...props
}: useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cn(badgeVariants({ intent, variant }), className),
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
