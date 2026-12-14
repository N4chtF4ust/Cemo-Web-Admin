import { NavLink, useNavigate, useLocation } from "react-router-dom";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  DashboardCircleIcon,
  UserGroupIcon,
  Logout01Icon,
  Note01Icon,
  Files01Icon,
  Settings02Icon,
  Delete02Icon,
} from "@hugeicons/core-free-icons";
import { 
  Sidebar, 
  SidebarContent, 
  SidebarFooter, 
  SidebarHeader, 
  SidebarMenu, 
  SidebarMenuButton, 
  SidebarMenuItem,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  useSidebar,
} from "~/components/ui/sidebar";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "~/components/ui/alert-dialog";
import { cn } from "~/lib/utils";
import appIconSrc from "~/assets/icon.png";
import { auth } from "~/lib/firebase";
import { signOut } from "firebase/auth";
import { useCurrentAdmin } from "~/hooks/useCurrentAdmin";
import { UserRole } from "~/lib/firestore/users";

interface NavEntry {
  title: string;
  url: string;
  icon: typeof DashboardCircleIcon;
  adminOnly?: boolean;
  userOnly?: boolean;
}

const data: { navMain: NavEntry[]; navSecondary: NavEntry[] } = {
  navMain: [
    { title: "Dashboard", url: "/dashboard", icon: DashboardCircleIcon },
    { title: "Users", url: "/users", icon: UserGroupIcon, adminOnly: true },
  ],
  navSecondary: [
    { title: "Waste Entry", url: "/waste-entries", icon: Note01Icon },
    { title: "Reports", url: "/reports", icon: Files01Icon, adminOnly: true },
    { title: "Settings", url: "/settings", icon: Settings02Icon },
    { title: "Delete account", url: "/account-deletion", icon: Delete02Icon, userOnly: true },
    { title: "Deletion requests", url: "/account-deletion", icon: Delete02Icon, adminOnly: true },
  ],
};

function NavItem({
  item,
  isActive,
  onSelect,
}: {
  item: NavEntry;
  isActive: boolean;
  onSelect: () => void;
}) {
  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        asChild
        isActive={isActive}
        tooltip={item.title}
        className={cn(
          "h-11 rounded-xl px-3 transition-colors",
          isActive
            ? "data-active:bg-cemo-primary data-active:text-black data-active:hover:bg-cemo-primary data-active:hover:text-black data-active:active:bg-cemo-primary data-active:active:text-black"
            : "text-muted-foreground hover:text-sidebar-accent-foreground",
        )}
      >
        <NavLink to={item.url} end onClick={onSelect}>
          <HugeiconsIcon icon={item.icon} className="size-5 shrink-0" />
          <span className="text-sm font-semibold">{item.title}</span>
        </NavLink>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const navigate = useNavigate();
  const location = useLocation();
  const { setOpenMobile } = useSidebar();
  const { profile } = useCurrentAdmin();
  const isAdmin = profile?.role === UserRole.ADMIN;

  const isUser = profile?.role === UserRole.USER;
  const canSeeItem = (item: NavEntry) =>
    isUser
      ? item.userOnly === true
      : (!item.adminOnly || isAdmin) && !item.userOnly;
  const visibleNavMain = data.navMain.filter(canSeeItem);
  const visibleNavSecondary = data.navSecondary.filter(canSeeItem);

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      navigate("/login");
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  return (
    <Sidebar
      variant="sidebar"
      collapsible="icon"
      className="border-r border-zinc-200 dark:border-white/[0.08]"
      {...props}
    >
      <SidebarHeader className="h-20 flex justify-center">
        <SidebarMenu>
          <SidebarMenuItem>
            <div className="flex h-12 items-center gap-2 px-3 group-data-[collapsible=icon]:h-8 group-data-[collapsible=icon]:px-0">
              <div className="flex size-9 items-center justify-center rounded-xl border bg-muted shrink-0 group-data-[collapsible=icon]:size-8">
                <img src={appIconSrc} alt="CEMO" width={20} height={20} className="size-5 object-contain group-data-[collapsible=icon]:size-4" />
              </div>
              <div className="flex flex-col gap-0.5 leading-none group-data-[collapsible=icon]:hidden">
                <span className="font-bold text-xl text-zinc-900 dark:text-white tracking-tight uppercase">CEMO</span>
                <span className="text-xs text-muted-foreground">Waste monitoring</span>
              </div>
            </div>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      
      <SidebarContent asChild>
        <nav aria-label="Main navigation">
          <SidebarGroup>
            <SidebarGroupLabel className="mb-2 px-4 text-xs font-semibold text-muted-foreground">
              Overview
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {visibleNavMain.map((item) => (
                  <NavItem
                    key={item.title}
                    item={item}
                    isActive={location.pathname === item.url}
                    onSelect={() => setOpenMobile(false)}
                  />
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          <SidebarGroup>
            <SidebarGroupLabel className="mb-2 px-4 text-xs font-semibold text-muted-foreground">
              Operations
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {visibleNavSecondary.map((item) => (
                  <NavItem
                    key={item.title}
                    item={item}
                    isActive={location.pathname === item.url}
                    onSelect={() => setOpenMobile(false)}
                  />
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

        </nav>
      </SidebarContent>
      
      <SidebarFooter className="border-none">
        <SidebarMenu>
          <SidebarMenuItem>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <SidebarMenuButton
                  className="h-11 rounded-xl px-3 text-red-700 hover:bg-red-500/10 hover:text-red-800 dark:text-red-300"
                  tooltip="Sign out"
                >
                  <HugeiconsIcon
                    icon={Logout01Icon}
                    className="size-5 shrink-0"
                  />
                  <span className="text-sm font-semibold">Sign out</span>
                </SidebarMenuButton>
              </AlertDialogTrigger>
              <AlertDialogContent className="rounded-2xl border bg-popover">
                <AlertDialogHeader>
                  <AlertDialogTitle className="font-bold text-foreground">Sign out of CEMO?</AlertDialogTitle>
                  <AlertDialogDescription className="text-muted-foreground">
                    You’ll need to sign in again to use CEMO Admin.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel className="rounded-xl border-zinc-200 dark:border-white/10 bg-transparent hover:bg-zinc-100 dark:hover:bg-white/5 text-zinc-600 dark:text-zinc-400 font-bold">
                    Cancel
                  </AlertDialogCancel>
                  <AlertDialogAction 
                    onClick={handleSignOut}
                    className="rounded-xl border-none bg-red-700 font-semibold text-white hover:bg-red-800"
                  >
                    Sign out
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
