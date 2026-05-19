import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useAppState, type Role } from "@/context/app-state";
import {
  LayoutDashboard, Users, Stethoscope, CalendarDays, PawPrint,
  LogOut, PlusCircle, UserCircle2, Bell, Clock
} from "lucide-react";
import { auth } from "@/lib/firebase";
import { signOut } from "firebase/auth";
import type { ComponentType, ReactNode } from "react";
import { useEffect } from "react";

type NavItem = { to: string; label: string; icon: ComponentType<{ className?: string }> };

const navByRole: Record<Role, NavItem[]> = {
  admin: [
    { to: "/admin", label: "Overview", icon: LayoutDashboard },
    { to: "/admin/doctors", label: "Doctors", icon: Stethoscope },
    { to: "/admin/customers", label: "Customers", icon: Users },
    { to: "/admin/appointments", label: "Appointments", icon: CalendarDays },
  ],
  doctor: [
    { to: "/doctor", label: "My Day", icon: LayoutDashboard },
    { to: "/doctor/schedule", label: "Schedule", icon: Clock },
    { to: "/doctor/appointments", label: "Appointments", icon: CalendarDays },
    { to: "/doctor/emergency", label: "Emergency", icon: Bell },
  ],
  customer: [
    { to: "/customer", label: "Dashboard", icon: LayoutDashboard },
    { to: "/customer/doctors", label: "Find Doctors", icon: Stethoscope },
    { to: "/customer/appointments", label: "My Appointments", icon: CalendarDays },
    { to: "/customer/emergency", label: "Emergency", icon: Bell },
    { to: "/profile", label: "Profile", icon: UserCircle2 },
  ],
};

export function AppShell({ children, requiredRole }: { children: ReactNode; requiredRole?: Role }) {
  const { user, isAuthLoading } = useAppState();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    if (isAuthLoading) return;
    if (!user) navigate({ to: "/login" });
    else if (requiredRole && user.role !== requiredRole) {
      navigate({ to: user.role === "admin" ? "/admin" : user.role === "doctor" ? "/doctor" : "/customer" });
    }
  }, [user, requiredRole, navigate, isAuthLoading]);

  if (isAuthLoading) return <div className="flex min-h-screen items-center justify-center bg-background"><span className="text-muted-foreground animate-pulse font-medium">Loading session...</span></div>;
  if (!user) return null;

  const items = navByRole[user.role];

  return (
    <div className="min-h-screen flex bg-background">
      {/* Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col bg-sidebar border-r border-border lg:flex shadow-sm">
        {/* User Profile Area */}
        <div className="flex items-center gap-3 px-6 py-6 mt-14">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cyan-400 text-black font-bold text-lg">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="font-bold text-foreground leading-none">{user.name}</p>
            <p className="mt-1 inline-block rounded-full border border-warning/50 px-2 py-0.5 text-[10px] font-bold text-warning uppercase tracking-widest bg-warning/5">
              {user.role}
            </p>
          </div>
        </div>



        <div className="px-6 mb-2">
          <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">NAVIGATION</p>
        </div>

        <nav className="flex-1 space-y-1 px-4">
          {items.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.to || (item.to !== "/" && pathname.startsWith(item.to + "/"));
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-300 hover:scale-[1.02] active:scale-95 ${
                  active
                    ? "bg-slate-900 text-white shadow-lg shadow-slate-200"
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <Icon className={`h-5 w-5 transition-transform duration-300 ${active ? "text-white group-hover:rotate-6" : "text-slate-400 group-hover:text-slate-900"}`} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-border p-4">
          <button
            onClick={async () => { await signOut(auth); navigate({ to: "/login" }); }}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-[#f87171] hover:bg-red-500/10 transition"
          >
            <LogOut className="h-5 w-5" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="lg:pl-64 flex-1 flex flex-col min-h-screen">
        {/* Simple Topbar just for Mobile or Global Actions */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-card px-4 sm:px-6 shadow-sm">
          <Link to="/" className="flex items-center gap-2 lg:hidden">
            <span className="font-display font-bold text-foreground">PetWet</span>
          </Link>
          <div className="hidden lg:flex flex-col justify-center">
            <span className="font-display font-bold text-foreground leading-none">PetWet</span>
            <span className="text-[8px] font-normal uppercase tracking-widest text-muted-foreground">VET SYSTEM</span>
          </div>
          <div className="flex items-center gap-4">

             <Bell className="h-4 w-4 text-muted-foreground" />
             <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span className="text-xs">Google</span>
                <div className="h-6 w-6 rounded-full bg-cyan-400 flex items-center justify-center text-black font-bold text-xs">{user.name.charAt(0)}</div>
             </div>
          </div>
        </header>

        <main className="flex-1 p-6 sm:p-8 bg-background">
          {children}
        </main>
      </div>
    </div>
  );
}