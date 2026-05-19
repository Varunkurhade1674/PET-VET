import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useAppState } from "@/context/app-state";
import { PageHeader, StatusPill } from "@/components/ui-bits";

export const Route = createFileRoute("/admin/appointments")({
  component: AdminAppointments,
  head: () => ({ meta: [{ title: "Appointments — Admin" }] }),
});

function AdminAppointments() {
  const { appointments, updateAppointmentStatus } = useAppState();
  return (
    <AppShell requiredRole="admin">
      <PageHeader title="All appointments" subtitle="Every visit across the platform" />
      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        <table className="w-full text-left text-sm">
          <thead className="bg-background/40 text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-5 py-3">Pet</th>
              <th className="px-5 py-3">Owner</th>
              <th className="px-5 py-3">Doctor</th>
              <th className="px-5 py-3">When</th>
              <th className="px-5 py-3">Reason</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {appointments.map((a) => (
              <tr key={a.id} className="transition hover:bg-background/40">
                <td className="px-5 py-3 font-medium">{a.petName} <span className="text-xs text-muted-foreground">· {a.petType}</span></td>
                <td className="px-5 py-3 text-muted-foreground">{a.ownerName}</td>
                <td className="px-5 py-3 text-muted-foreground">{a.doctorName}</td>
                <td className="px-5 py-3 text-muted-foreground">{a.date} · {a.time}</td>
                <td className="px-5 py-3 text-muted-foreground">{a.reason}</td>
                <td className="px-5 py-3"><StatusPill status={a.status} /></td>
                <td className="px-5 py-3 text-right">
                  {a.status === "pending" && (
                    <button 
                      onClick={() => updateAppointmentStatus(a.id, "confirmed")}
                      className="rounded-lg bg-primary/10 px-3 py-1 text-xs font-bold text-primary hover:bg-primary/20 transition"
                    >
                      Confirm
                    </button>
                  )}
                  {a.status !== "cancelled" && a.status !== "completed" && (
                    <button 
                      onClick={() => updateAppointmentStatus(a.id, "cancelled")}
                      className="ml-2 rounded-lg bg-red-500/10 px-3 py-1 text-xs font-bold text-red-500 hover:bg-red-500/20 transition"
                    >
                      Cancel
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AppShell>
  );
}