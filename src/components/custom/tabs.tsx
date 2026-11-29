"use client";

import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";

function Tabs({
  className,
  orientation = "horizontal",
  ...props
}: TabsPrimitive.Root.Props) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      orientation={orientation}
      className={cn(
        "group/tabs flex gap-2 data-[orientation=horizontal]:min-w-0 data-[orientation=horizontal]:flex-col",
        className,
      )}
      {...props}
    />
  );
}

const tabsListVariants = cva(
  "group/tabs-list flex h-fit w-fit max-w-full items-center justify-center-safe gap-2 bg-transparent p-1 text-muted-foreground data-[orientation=horizontal]:overflow-x-auto data-[orientation=horizontal]:overflow-y-hidden data-[orientation=horizontal]:scrollbar-none data-[orientation=vertical]:flex-col",
  {
    variants: {
      variant: {
        default: "rounded-lg",
        line: "rounded-none",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

function TabsList({
  className,
  variant = "default",
  ...props
}: TabsPrimitive.List.Props & VariantProps<typeof tabsListVariants>) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      data-variant={variant}
      className={cn(tabsListVariants({ variant }), className)}
      {...props}
    />
  );
}

const tabsTriggerVariants = cva([
  "not-data-active:hover:text-foreground", // border border-transparent select-none cursor-pointer after:pointer-events-none
  "relative inline-flex h-9 flex-1 items-center justify-center gap-2 rounded-md p-2.5 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors duration-100 motion-reduce:transition-none group-data-[orientation=vertical]/tabs:w-full group-data-[orientation=vertical]/tabs:justify-start hover:border-border not-data-active:hover:bg-muted focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 aria-disabled:pointer-events-none aria-disabled:opacity-50 data-active:bg-primary data-active:text-primary-foreground dark:data-active:border-transparent [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  "group-data-[variant=line]/tabs-list:data-active:bg-transparent group-data-[variant=line]/tabs-list:data-active:text-foreground",
  "group-data-[variant=line]/tabs-list:data-active:after:pointer-events-none group-data-[variant=line]/tabs-list:data-active:after:absolute group-data-[variant=line]/tabs-list:data-active:after:bg-foreground",
  "group-data-[variant=line]/tabs-list:data-active:data-[orientation=horizontal]:after:inset-x-0 group-data-[variant=line]/tabs-list:data-active:data-[orientation=horizontal]:after:bottom-0 group-data-[variant=line]/tabs-list:data-active:data-[orientation=horizontal]:after:h-0.5",
  "group-data-[variant=line]/tabs-list:data-active:data-[orientation=vertical]:after:inset-y-0 group-data-[variant=line]/tabs-list:data-active:data-[orientation=vertical]:after:end-0 group-data-[variant=line]/tabs-list:data-active:data-[orientation=vertical]:after:w-0.5",
]);

function TabsTrigger({ className, ...props }: TabsPrimitive.Tab.Props) {
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      className={cn(tabsTriggerVariants(), className)}
      {...props}
    />
  );
}

function TabsContent({ className, ...props }: TabsPrimitive.Panel.Props) {
  return (
    <TabsPrimitive.Panel
      data-slot="tabs-content"
      className={cn("flex-1 text-sm outline-none", className)}
      {...props}
    />
  );
}

export {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  tabsListVariants,
  tabsTriggerVariants,
};
