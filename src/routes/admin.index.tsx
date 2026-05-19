import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useAppState } from "@/context/app-state";
import { PageHeader, StatCard } from "@/components/ui-bits";
import { Stethoscope, Users, CalendarDays, Siren, ArrowUpRight, TrendingUp } from "lucide-react";

export const Route = createFileRoute("/admin/")({
  component: AdminOverview,
  head: () => ({ meta: [{ title: "Admin — Pet-Wet" }] }),
});

function AdminOverview() {
  const { doctors, appointments } = useAppState();
  const onCall = doctors.filter((d) => d.emergency).length;
  const todayCount = appointments.length;
  const customers = new Set(appointments.map((a) => a.ownerName)).size;

  return (
    <AppShell requiredRole="admin">
      <PageHeader
        title="Operations overview"
        subtitle="Monitor your platform's health at a glance."
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Doctors" value={String(doctors.length)} hint={`${onCall} on emergency call`} icon={Stethoscope} tone="primary" />
        <StatCard label="Customers" value={String(customers)} hint="Active this week" icon={Users} tone="success" />
        <StatCard label="Appointments" value={String(todayCount)} hint="In the next 7 days" icon={CalendarDays} tone="warning" />
        <StatCard label="Emergency mode" value={String(onCall)} hint="Doctors available now" icon={Siren} tone="emergency" />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-border bg-card p-6 lg:col-span-2 hover-card">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-bold">Recent appointments</h2>
              <p className="text-xs text-muted-foreground">Latest activity across all clinics</p>
            </div>
            <Link to="/admin/appointments" className="inline-flex items-center gap-1 text-sm text-primary hover:underline">
              View all <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="overflow-hidden rounded-xl border border-border">
            <table className="w-full text-left text-sm">
              <thead className="bg-background/40 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Pet</th>
                  <th className="px-4 py-3">Doctor</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {appointments.slice(0, 5).map((a) => (
                  <tr key={a.id} className="transition hover:bg-card/60">
                    <td className="px-4 py-3">
                      <p className="font-medium">{a.petName}</p>
                      <p className="text-xs text-muted-foreground">{a.ownerName} • {a.petType}</p>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{a.doctorName}</td>
                    <td className="px-4 py-3 text-muted-foreground">{a.date} · {a.time}</td>
                    <td className="px-4 py-3"><StatusBadge status={a.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 hover-card">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-bold">Top doctors</h2>
              <p className="text-xs text-muted-foreground">Ranked by rating</p>
            </div>
            <TrendingUp className="h-4 w-4 text-success" />
          </div>
          <ul className="space-y-3">
            {[...doctors].sort((a, b) => b.rating - a.rating).slice(0, 4).map((d, i) => (
              <li key={d.id} className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 font-display text-sm font-bold text-primary">{i + 1}</span>
                <div className="flex-1">
                  <p className="text-sm font-medium">{d.name}</p>
                  <p className="text-xs text-muted-foreground">{d.specialty}</p>
                </div>
                <span className="rounded-full bg-success/15 px-2 py-0.5 text-xs text-success">★ {d.rating}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </AppShell>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    pending: "bg-warning/15 text-warning",
    confirmed: "bg-primary/15 text-primary",
    completed: "bg-success/15 text-success",
    cancelled: "bg-muted text-muted-foreground",
  };
  return <span className={`rounded-full px-2.5 py-0.5 text-xs capitalize ${map[status]}`}>{status}</span>;
}