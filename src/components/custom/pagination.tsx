"use client";

import type { ComponentProps } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button, buttonVariants } from "@/components/custom/button";
import { PaginationEllipsis as BasePaginationEllipsis } from "@/components/ui/pagination";

export {
  Pagination,
  PaginationContent,
  PaginationItem,
} from "@/components/ui/pagination";

type PaginationLinkProps = ComponentProps<typeof Button> & {
  isActive?: boolean;
};

// Data tables change local state without navigating to a new URL.
export function PaginationLink({
  isActive = false,
  variant = isActive ? "default" : "outline",
  size = "icon",
  ...props
}: PaginationLinkProps) {
  return (
    <Button
      type="button"
      data-slot="pagination-link"
      data-active={isActive}
      aria-current={isActive ? "page" : undefined}
      variant={variant}
      size={size}
      {...props}
    />
  );
}

export function PaginationPrevious(props: PaginationLinkProps) {
  return (
    <PaginationLink aria-label="Go to previous page" {...props}>
      <ChevronLeft />
    </PaginationLink>
  );
}

export function PaginationNext(props: PaginationLinkProps) {
  return (
    <PaginationLink aria-label="Go to next page" {...props}>
      <ChevronRight />
    </PaginationLink>
  );
}

export function PaginationEllipsis() {
  return (
    <BasePaginationEllipsis
      className={buttonVariants({ variant: "outline", size: "icon" })}
    />
  );
}
