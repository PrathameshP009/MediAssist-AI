import { useEffect, type ReactNode } from "react";
import { Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  Bot, CalendarClock, ClipboardCheck, ClipboardList, FileText, History, LayoutDashboard, LogOut,
  MessagesSquare, Settings, ShieldCheck, Stethoscope, UserRound, Users, Eye,
} from "lucide-react";
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger,
} from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";
import { dashboardFor, useAuth } from "@/contexts/auth-context";
import type { Role } from "@/types";

const NAV = {
  PATIENT: [
    { title: "Overview", to: "/patient/dashboard", icon: LayoutDashboard },
    { title: "AI Medical Assistant", to: "/patient/chat", icon: MessagesSquare },
    { title: "AI Agent Center", to: "/patient/agents", icon: Bot },
    { title: "Appointments", to: "/patient/appointments", icon: CalendarClock },
    { title: "Find Doctors", to: "/patient/doctors", icon: Stethoscope },
    { title: "Medical Reports", to: "/patient/reports", icon: FileText },
    { title: "Medical History", to: "/patient/history", icon: ClipboardList },
    { title: "Chat History", to: "/patient/conversations", icon: History },
    { title: "Profile", to: "/patient/profile", icon: UserRound },
    { title: "Settings", to: "/patient/settings", icon: Settings },
  ],
  DOCTOR: [
    { title: "Overview", to: "/doctor/dashboard", icon: LayoutDashboard },
    { title: "Appointments", to: "/doctor/appointments", icon: CalendarClock },
    { title: "Patients", to: "/doctor/patients", icon: Users },
    { title: "Consultations", to: "/doctor/consultations", icon: ClipboardCheck },
    { title: "Profile", to: "/doctor/profile", icon: UserRound },
    { title: "Settings", to: "/doctor/settings", icon: Settings },
  ],
  ADMIN: [
    { title: "Overview", to: "/admin/dashboard", icon: LayoutDashboard },
    { title: "Users", to: "/admin/users", icon: Users },
    { title: "Doctors", to: "/admin/doctors", icon: ShieldCheck },
    { title: "Appointments", to: "/admin/appointments", icon: CalendarClock },
    { title: "Settings", to: "/admin/settings", icon: Settings },
  ],
} as const;

/** Client-side guard + shell. The backend must still enforce roles on every endpoint. */
export function AppLayout({ role }: { role: Role }) {
  const { user, status, preview, logout } = useAuth();
  const navigate = useNavigate();
  const path = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    if (status === "anonymous") void navigate({ to: "/login" });
    else if (status === "authenticated" && user && user.role !== role) void navigate({ to: dashboardFor(user.role) });
  }, [status, user, role, navigate]);

  if (status !== "authenticated" || !user || user.role !== role) {
    return (
      <div className="flex min-h-screen">
        <div className="hidden w-64 border-r p-4 md:block"><Skeleton className="h-8 w-40" /></div>
        <div className="flex-1 space-y-4 p-8"><Skeleton className="h-8 w-60" /><Skeleton className="h-40 w-full" /></div>
      </div>
    );
  }

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <Sidebar collapsible="icon">
          <SidebarHeader className="px-3 py-4"><Logo className="group-data-[collapsible=icon]:[&>span]:hidden" /></SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>{role.charAt(0) + role.slice(1).toLowerCase()}</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {NAV[role].map((item) => (
                    <SidebarMenuItem key={item.to}>
                      <SidebarMenuButton asChild isActive={path === item.to} tooltip={item.title}>
                        <Link to={item.to}><item.icon className="h-4 w-4" /><span>{item.title}</span></Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip="Log out" onClick={() => void logout().then(() => navigate({ to: "/login" }))}>
                  <LogOut className="h-4 w-4" /><span>Log out</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>
        </Sidebar>
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b bg-background/85 px-3 backdrop-blur sm:px-5">
            <SidebarTrigger />
            <div className="min-w-0 flex-1 truncate text-sm text-muted-foreground">
              Signed in as <span className="font-medium text-foreground">{user.name}</span>
            </div>
            <ThemeToggle />
          </header>
          {preview && (
            <div className="flex items-center gap-2 border-b bg-warning px-4 py-2 text-xs text-warning-foreground">
              <Eye className="h-3.5 w-3.5 shrink-0" />
              Interface preview — you are not signed in to the backend, so no real data is shown.
            </div>
          )}
          <main className="flex-1"><Outlet /></main>
        </div>
      </div>
    </SidebarProvider>
  );
}

export function PageBody({ children }: { children: ReactNode }) {
  return <div className="mx-auto w-full max-w-6xl p-4 sm:p-6 lg:p-8">{children}</div>;
}
