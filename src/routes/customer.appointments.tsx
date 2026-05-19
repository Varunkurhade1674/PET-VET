import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useAppState } from "@/context/app-state";
import { CalendarDays } from "lucide-react";
import { useState } from "react";
import { StatusPill } from "@/components/ui-bits";

export const Route = createFileRoute("/customer/appointments")({
  component: CustomerAppointments,
  head: () => ({ meta: [{ title: "My Appointments — Pet-Wet" }] }),
});

function CustomerAppointments() {
  const { appointments } = useAppState();
  const [activeTab, setActiveTab] = useState<"All" | "Pending" | "Confirmed" | "Cancelled">("All");

  const filtered = appointments.filter(a => {
    if (activeTab === "All") return true;
    if (activeTab === "Pending") return a.status === "pending";
    if (activeTab === "Confirmed") return a.status === "confirmed" || a.status === "completed";
    if (activeTab === "Cancelled") return a.status === "cancelled";
    return true;
  });

  const pendingCount = appointments.filter(a => a.status === "pending").length;
  const confirmedCount = appointments.filter(a => a.status === "confirmed" || a.status === "completed").length;
  const cancelledCount = appointments.filter(a => a.status === "cancelled").length;

  return (
    <AppShell requiredRole="customer">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-foreground">My Appointments</h1>
        <p className="text-sm text-muted-foreground">{appointments.length} total bookings</p>
      </div>

      <div className="flex flex-wrap items-center gap-2 mb-6">
        <button
          onClick={() => setActiveTab("All")}
          className={`rounded-xl px-4 py-2 text-xs font-bold transition border ${activeTab === "All" ? "border-primary bg-primary/10 text-primary" : "border-border bg-white text-muted-foreground hover:bg-muted"}`}
        >
          All ({appointments.length})
        </button>
        <button
          onClick={() => setActiveTab("Pending")}
          className={`rounded-xl px-4 py-2 text-xs font-bold transition border ${activeTab === "Pending" ? "border-warning bg-warning/10 text-warning" : "border-border bg-white text-muted-foreground hover:bg-muted"}`}
        >
          Pending ({pendingCount})
        </button>
        <button
          onClick={() => setActiveTab("Confirmed")}
          className={`rounded-xl px-4 py-2 text-xs font-bold transition border ${activeTab === "Confirmed" ? "border-success bg-success/10 text-success" : "border-border bg-white text-muted-foreground hover:bg-muted"}`}
        >
          Approved ({confirmedCount})
        </button>
        <button
          onClick={() => setActiveTab("Cancelled")}
          className={`rounded-xl px-4 py-2 text-xs font-bold transition border ${activeTab === "Cancelled" ? "border-destructive bg-destructive/10 text-destructive" : "border-border bg-white text-muted-foreground hover:bg-muted"}`}
        >
          Rejected ({cancelledCount})
        </button>
      </div>

      <div className="rounded-2xl border border-border bg-card p-8 shadow-sm min-h-[300px] flex flex-col">
        {filtered.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center text-muted-foreground">
            <CalendarDays className="h-10 w-10 mb-3 opacity-20" />
            <p className="font-medium text-foreground text-sm">No appointments here</p>
            <p className="text-xs mt-1">Book your first appointment with a vet</p>
            {activeTab === "All" && (
              <Link to="/customer/book" className="mt-4 rounded-lg bg-primary/20 text-primary px-4 py-2 text-xs font-bold hover:bg-primary/30 transition">
                Book Now
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((a) => (
              <div key={a.id} className="flex items-center gap-4 rounded-xl border border-border bg-background/50 p-4">
                <div className="flex min-w-[80px] flex-col items-center justify-center rounded-lg bg-white p-3 shadow-sm border border-border">
                  <p className="font-display text-xl font-bold leading-none text-foreground">{a.time}</p>
                  <p className="mt-1 text-[10px] uppercase tracking-widest text-muted-foreground">{a.date.slice(5)}</p>
                </div>
                <div className="flex-1">
                  <p className="font-display text-base font-bold text-foreground">{a.petName} · {a.reason}</p>
                  <p className="text-sm text-muted-foreground mt-0.5">with {a.doctorName}</p>
                </div>
                <StatusPill status={a.status} />
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
