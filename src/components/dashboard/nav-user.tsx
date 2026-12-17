"use client";

import React, { JSX } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/custom/tooltip";
import { cn } from "cn";
import { formatUserInitials } from "@/utils/formatter";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/custom/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/custom/dropdown";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/custom/sidebar";
import { Button } from "@/components/custom/button";
import {
  BadgeCheck,
  Bell,
  EllipsisVertical,
  CreditCard,
  LogOut,
  Sparkles,
  User,
  LucideIcon,
} from "lucide-react";

import type {
  AppSidebarUserProps,
  AuthSidebarProps,
  NavDropdown,
  UserProps,
} from "@/utils/interface";

export function NavUserX({ user }: { user: UserProps }) {
  const { isMobile } = useSidebar();

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <SidebarMenuButton
                size="lg"
                className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
              />
            }
          >
            <NavIdentity user={user} />
            <EllipsisVertical className="ml-auto size-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
            side={isMobile ? "bottom" : "right"}
            align="end"
            sideOffset={4}
          >
            <DropdownMenuGroup>
              <DropdownMenuLabel className="p-0 font-normal">
                <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                  <NavIdentity user={user} />
                </div>
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem>
                <Sparkles />
                Upgrade to Pro
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem>
                <BadgeCheck />
                Account
              </DropdownMenuItem>
              <DropdownMenuItem>
                <CreditCard />
                Billing
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Bell />
                Notifications
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <LogOut />
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}

export function NavUserDropdown({
  user,
  nav,
  auth,
}: {
  user: UserProps;
  nav: NavDropdown;
  auth: AuthSidebarProps;
}): JSX.Element {
  const pathname = usePathname();
  const items = auth.authenticated ? nav.main : nav.secondary;

  return (
    <>
      <DropdownMenuGroup>
        <DropdownMenuLabel className="px-2.5 py-2 text-sm font-normal text-popover-foreground">
          <NavIdentity user={user} />
        </DropdownMenuLabel>
      </DropdownMenuGroup>
      {items.length > 0 && (
        <>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            {items.map((item) => {
              if (item.items?.length) {
                return (
                  <DropdownMenuSub key={item.url}>
                    <DropdownMenuSubTrigger
                      data-active={item.items.some((child) => child.url === pathname) || undefined}
                    >
                      <item.icon />
                      <span>{item.title}</span>
                    </DropdownMenuSubTrigger>
                    <DropdownMenuSubContent>
                      <DropdownMenuGroup>
                        {item.items.map((child) => (
                          <NavDropdownItem
                            key={child.url}
                            icon={child.icon}
                            title={child.title}
                            link={child.url}
                            current={child.url === pathname}
                          />
                        ))}
                      </DropdownMenuGroup>
                    </DropdownMenuSubContent>
                  </DropdownMenuSub>
                );
              }

              const action = auth.authenticated ? undefined
                : item.url.endsWith("/sign-in") ? auth.login
                : item.url.endsWith("/sign-up") ? auth.register
                : undefined;

              return (
                <NavDropdownItem
                  key={item.url}
                  icon={item.icon}
                  title={item.title}
                  action={action}
                  link={action ? undefined : item.url}
                />
              );
            })}
          </DropdownMenuGroup>
        </>
      )}
      {auth.authenticated && (
        <>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <NavDropdownItem
              icon={LogOut}
              title="Sign out"
              action={auth.logout}
            />
          </DropdownMenuGroup>
        </>
      )}
    </>
  );
}

export function NavUser({
  user,
  nav,
  auth,
  type,
  size = "icon",
  side = "bottom",
  align = "end",
}: AppSidebarUserProps) {
  const { isMobile } = useSidebar();

  return (
    <>
      {type === "navbar" ? (
        <>
          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label="Account menu"
              render={<Button variant="ghost" size="icon" className="p-0" />}
            >
              {auth.authenticated ? (
                <NavAvatar user={user} />
              ) : (
                <User data-icon="inline-start" aria-hidden="true" />
              )}
            </DropdownMenuTrigger>
            <DropdownMenuContent
              className="min-w-56 rounded-lg"
              side="bottom"
              align="end"
              sideOffset={4}
            >
              <NavUserDropdown user={user} nav={nav} auth={auth} />
            </DropdownMenuContent>
          </DropdownMenu>
        </>
      ) : type === "sidebar" ? (
        <>
          <SidebarMenu>
            <SidebarMenuItem>
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <NavAccount
                      user={user}
                      className={
                        size === "icon"
                          ? "group-data-[collapsible=icon]:p-0!"
                          : undefined
                      }
                      trailing={
                        <EllipsisVertical className="ml-auto size-4 shrink-0" />
                      }
                    />
                  }
                />
                <DropdownMenuContent
                  className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
                  // side={isMobile ? "bottom" : "right"}
                  side={isMobile ? "bottom" : side}
                  align={align}
                  sideOffset={4}
                >
                  <NavUserDropdown user={user} nav={nav} auth={auth} />
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          </SidebarMenu>
        </>
      ) : (
        <></>
      )}
    </>
  );
}

export interface NavIdentityProps extends Omit<
  React.ComponentProps<"div">,
  "className" | "style" | "children"
> {
  user: UserProps;
  showAvatar?: boolean;
  showName?: boolean;
  description?: React.ReactNode;
  url?: string;
  href?: string;
  hover?: boolean;
  tooltip?: boolean;
  trailing?: React.ReactNode;
}

export interface NavProfileProps extends Omit<React.ComponentProps<typeof Avatar>, "children"> {
  user: UserProps;
}

export function NavProfile({ user, className, ...props }: NavProfileProps) {
  return (
    <Avatar {...props} className={cn("size-24 rounded-2xl", className)}>
      <AvatarImage alt={user.name} className="rounded-2xl object-cover" src={user.avatar || undefined} />
      <AvatarFallback className="rounded-2xl text-2xl">
        {formatUserInitials(user.name || user.email || "User")}
      </AvatarFallback>
    </Avatar>
  );
}

export interface NavAccountProps extends React.ComponentProps<
  typeof SidebarMenuButton
> {
  user: UserProps;
  trailing?: React.ReactNode;
}

export function NavAccount({
  user,
  trailing,
  className,
  ...props
}: NavAccountProps) {
  return (
    <SidebarMenuButton
      {...props}
      size="lg"
      className={cn(
        "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
        className,
        "h-14 w-full gap-2 focus:bg-sidebar-accent focus:text-sidebar-accent-foreground",
      )}
    >
      <NavIdentity user={user} />
      {trailing}
    </SidebarMenuButton>
  );
}

export function NavIdentity({
  user,
  showAvatar = true,
  showName = true,
  description,
  url,
  href,
  hover = false,
  tooltip = false,
  trailing,
  ...props
}: NavIdentityProps) {
  return (
    <div
      {...props}
      className={cn("flex min-w-0 items-center gap-2", showName && "flex-1")}
    >
      {showAvatar ? <NavAvatar user={user} url={url} /> : null}
      {showName ? (
        <NavName
          user={user}
          description={description}
          hover={hover}
          tooltip={tooltip}
          url={url}
          href={href}
        />
      ) : null}
      {trailing}
    </div>
  );
}

export interface NavAvatarProps {
  user: UserProps;
  url?: string;
}

export function NavAvatar({ user, url }: NavAvatarProps) {
  const initials = formatUserInitials(user.name);
  const avatar = (
    <Avatar
      className={cn(
        "size-9 shrink-0",
        url ? "cursor-pointer" : "cursor-default",
      )}
    >
      <AvatarImage src={user.avatar || undefined} alt={user.name} />
      <AvatarFallback
        className="bg-muted-foreground text-primary-foreground"
        suppressHydrationWarning
      >
        {initials}
      </AvatarFallback>
    </Avatar>
  );
  return url ? (
    <Link href={url} aria-label={user.name} className="shrink-0 cursor-pointer">
      {avatar}
    </Link>
  ) : (
    avatar
  );
}

export interface NavNameProps {
  user: UserProps;
  description?: React.ReactNode;
  url?: string;
  href?: string;
  hover?: boolean;
  tooltip?: boolean;
}

export function NavName({
  user,
  description = user.email,
  url,
  href,
  hover = false,
  tooltip = false,
}: NavNameProps) {
  const nameUrl = href ?? url;
  const nameClass = "block min-w-0 truncate font-medium";
  const name = nameUrl ? (
    <Link href={nameUrl} className={nameClass} suppressHydrationWarning>
      {user.name}
    </Link>
  ) : (
    <span className={nameClass} suppressHydrationWarning>
      {user.name}
    </span>
  );
  const descriptionClass = cn(
    "block min-w-0 truncate text-xs",
    hover && "text-muted-foreground transition-colors hover:text-foreground",
  );
  return (
    <div className="grid min-w-0 flex-1 text-left text-sm leading-tight">
      {tooltip ? (
        <Tooltip>
          <TooltipTrigger render={name} tabIndex={0} />
          <TooltipContent
            side="bottom"
            align="start"
            arrowAlign="start"
            variant="popover"
            className="w-60 min-w-60 max-w-60 whitespace-normal break-words [overflow-wrap:anywhere]"
          >
            {user.name}
          </TooltipContent>
        </Tooltip>
      ) : (
        name
      )}
      {description !== null &&
      description !== false &&
      description !== undefined ? (
        url ? (
          <Link
            href={url}
            className={descriptionClass}
            suppressHydrationWarning
          >
            {description}
          </Link>
        ) : (
          <span className={descriptionClass} suppressHydrationWarning>
            {description}
          </span>
        )
      ) : null}
    </div>
  );
}

export function NavDropdownItem({
  icon: Icon,
  title,
  link,
  action,
  current = false,
}: {
  icon?: LucideIcon;
  title: string;
  link?: string;
  action?: () => void;
  current?: boolean;
}) {
  return (
    <DropdownMenuItem
      onClick={action}
      aria-current={current ? "page" : undefined}
      render={link ? <Link href={link} /> : undefined}
    >
      {Icon && <Icon />}
      <span>{title}</span>
    </DropdownMenuItem>
  );
}
