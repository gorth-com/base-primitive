"use client";

import * as React from "react";
import { Command as CommandPrimitive } from "cmdk";
import { CheckIcon, SearchIcon } from "lucide-react";
import { cn } from "cn"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/custom/dialog";
import { InputGroup, InputGroupAddon } from "@/components/custom/input-group";

function Command({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive>) {
  return (
    <CommandPrimitive
      data-slot="command"
      className={cn(
        "flex size-full flex-col overflow-hidden rounded-lg bg-popover text-popover-foreground",
        className,
      )}
      {...props}
    />
  );
}

function CommandDialog({
  title = "Command Palette",
  description = "Search for a command to run...",
  children,
  className,
  showCloseButton = false,
  ...props
}: Omit<React.ComponentProps<typeof Dialog>, "children"> & {
  title?: string;
  description?: string;
  className?: string;
  showCloseButton?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Dialog {...props}>
      <DialogHeader className="sr-only">
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
      </DialogHeader>
      <DialogContent
        className={cn(
          "top-1/3 translate-y-0 overflow-hidden rounded-lg p-0",
          className,
        )}
        showCloseButton={showCloseButton}
      >
        {children}
      </DialogContent>
    </Dialog>
  );
}

type CommandInputProps = React.ComponentProps<typeof CommandPrimitive.Input> & {
  wrapperClassName?: string;
  inputGroupClassName?: string;
  searchIcon?: React.ReactNode;
};

function CommandInput({
  className,
  wrapperClassName,
  inputGroupClassName,
  searchIcon,
  ...props
}: CommandInputProps) {
  return (
    <div
      data-slot="command-input-wrapper"
      className={cn("p-1 pb-0", wrapperClassName)}
    >
      <InputGroup
        className={cn(
          "h-9 rounded-md border-input/30 bg-input/30 shadow-none *:data-[slot=input-group-addon]:pl-2",
          inputGroupClassName,
        )}
      >
        <CommandPrimitive.Input
          data-slot="command-input"
          className={cn(
            "w-full text-sm outline-hidden disabled:cursor-not-allowed disabled:opacity-50",
            className,
          )}
          {...props}
        />
        <InputGroupAddon>
          {searchIcon ?? <SearchIcon className="size-4 shrink-0 opacity-50" />}
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
}

type CommandItemProps = React.ComponentProps<typeof CommandPrimitive.Item> & {
  variant?: "default" | "plain";
  showCheck?: boolean;
};

function CommandItem({
  className,
  children,
  variant = "default",
  showCheck = true,
  ...props
}: CommandItemProps) {
  return (
    <CommandPrimitive.Item
      data-slot="command-item"
      className={cn(
        "group/command-item relative flex h-9 w-auto cursor-default items-center gap-1 rounded-md p-1 text-sm whitespace-nowrap outline-hidden select-none in-data-[slot=dialog-content]:rounded-lg data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50 data-selected:bg-muted data-selected:text-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 data-selected:[&>svg]:text-foreground",
        variant === "plain" && "block w-full p-0 data-selected:bg-transparent",
        className,
      )}
      {...props}
    >
      {children}
      {showCheck ? (
        <CheckIcon className="ml-auto opacity-0 group-has-data-[slot=command-shortcut]/command-item:hidden group-data-[checked=true]/command-item:opacity-100" />
      ) : null}
    </CommandPrimitive.Item>
  );
}

export {
  Command,
  CommandDialog,
  CommandInput,
  CommandItem,
};

export {
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
