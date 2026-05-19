import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useAppState } from "@/context/app-state";
import { PageHeader } from "@/components/ui-bits";
import { Star, Siren } from "lucide-react";

export const Route = createFileRoute("/admin/doctors")({
  component: AdminDoctors,
  head: () => ({ meta: [{ title: "Doctors — Admin" }] }),
});

function AdminDoctors() {
  const { doctors } = useAppState();
  return (
    <AppShell requiredRole="admin">
      <PageHeader title="Doctors" subtitle={`${doctors.length} verified veterinarians on the platform`} />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {doctors.map((d) => (
          <div key={d.id} className="group rounded-2xl border border-border bg-card p-5 transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-elegant">
            <div className="flex items-start gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent text-2xl">{d.avatar}</div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-display text-base font-bold">{d.name}</h3>
                  {d.emergency && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emergency/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emergency">
                      <Siren className="h-3 w-3" /> On call
                    </span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">{d.specialty} • {d.clinic}</p>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between text-sm">
              <span className="inline-flex items-center gap-1 text-warning"><Star className="h-3.5 w-3.5 fill-current" /> {d.rating} <span className="text-muted-foreground">({d.reviews})</span></span>
              <span className="text-muted-foreground">{d.experience}y exp</span>
              <span className="font-semibold">${d.fee}</span>
            </div>
          </div>
        ))}
      </div>
    </AppShell>
  );
}