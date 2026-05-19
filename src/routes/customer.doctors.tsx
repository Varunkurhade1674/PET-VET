import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useAppState } from "@/context/app-state";
import { Star, Siren, CalendarDays } from "lucide-react";

export const Route = createFileRoute("/customer/doctors")({
  component: CustomerDoctors,
  head: () => ({ meta: [{ title: "Find a Vet — Pet-Wet" }] }),
});

function CustomerDoctors() {
  const { doctors } = useAppState();

  return (
    <AppShell requiredRole="customer">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-foreground tracking-tight">Find a Vet</h1>
        <p className="mt-1 text-sm text-muted-foreground font-medium">{doctors.length} professional veterinarians ready to help</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {doctors.map((d) => {
          // Check emergency to display the red tags.
          // For the sake of matching the image, we check d.emergency
          // In the image, Dr. James Miller has emergency.
          return (
            <div key={d.id} className="flex flex-col rounded-3xl border border-border bg-card p-6 hover:border-primary/50 transition-all duration-300 shadow-sm hover:shadow-elegant group/card">
              <div className="flex items-start justify-between">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 to-cyan-600 text-black font-bold text-xl shadow-lg shadow-cyan-500/20 group-hover/card:scale-110 transition-transform duration-300">
                  {d.name.replace("Dr. ", "").charAt(0)}
                </div>
                <div className="text-right">
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-warning"><Star className="h-3 w-3 fill-current" /> {d.rating}</span>
                  <p className="text-[10px] text-muted-foreground mt-0.5">{d.reviews} visits</p>
                </div>
              </div>

              <div className="mt-4 flex-1">
                <h3 className="font-bold text-sm text-foreground">{d.name}</h3>
                {d.emergency && (
                  <span className="mt-1 mb-1 inline-flex items-center gap-1 rounded bg-emergency/20 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wider text-emergency">
                    <Siren className="h-2.5 w-2.5" /> Emergency
                  </span>
                )}
                <p className="text-xs text-primary font-medium mt-1">{d.specialty}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{d.experience} years experience</p>
              </div>

              <div className="mt-4">
                <div className="flex items-center gap-1.5 mb-3">
                  {/* Just mock available for top 3 and unavailable for the rest like image */}
                  <div className={`h-2 w-2 rounded-full ${d.id !== "d6" ? "bg-primary" : "bg-muted-foreground"}`} />
                  <span className="text-xs text-muted-foreground">{d.id !== "d6" ? "Available" : "Unavailable"}</span>
                </div>
                
                <div className="flex items-center gap-2">
                  <Link to="/customer/book" className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary/20 text-primary py-2 text-xs font-bold hover:bg-primary/30 transition border border-primary/30">
                    <CalendarDays className="h-3.5 w-3.5" /> Book Appointment
                  </Link>
                  {d.emergency && (
                    <Link to="/customer/emergency" className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-emergency text-white py-2 text-xs font-bold hover:bg-emergency/90 transition shadow-sm">
                      <Siren className="h-3.5 w-3.5" /> EMERGENCY
                    </Link>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </AppShell>
  );
}
