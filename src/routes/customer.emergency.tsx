import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useAppState } from "@/context/app-state";
import { Siren, ShieldAlert, Star } from "lucide-react";

export const Route = createFileRoute("/customer/emergency")({
  component: CustomerEmergency,
  head: () => ({ meta: [{ title: "Emergency Services — Pet-Wet" }] }),
});

function CustomerEmergency() {
  const { doctors } = useAppState();

  const emergencyDoctors = doctors.filter(d => d.emergency);

  return (
    <AppShell requiredRole="customer">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-foreground">Emergency Services</h1>
        <p className="text-sm text-muted-foreground">Real-time emergency veterinary availability</p>
      </div>

      <div className="mb-8 flex items-center gap-4 rounded-xl border border-emergency/30 bg-emergency/10 p-5 shadow-sm">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emergency/20 text-emergency">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <div>
          <h3 className="font-bold text-emergency text-lg">
            {emergencyDoctors.length} Doctor{emergencyDoctors.length !== 1 && 's'} Available for Emergencies
          </h3>
          <p className="text-sm text-muted-foreground">
            Veterinarians are ready to see your pet immediately. Book now for urgent care.
          </p>
        </div>
      </div>

      <div className="mb-8">
        <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-4">AVAILABLE NOW</p>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {emergencyDoctors.map(d => (
            <div key={d.id} className="rounded-2xl border border-emergency/30 bg-card p-5 shadow-sm relative">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emergency/10 text-emergency font-bold text-lg shrink-0">
                  {d.name.replace("Dr. ", "").charAt(0)}
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-sm text-foreground">{d.name}</h3>
                  <p className="text-xs text-primary font-medium mt-0.5">{d.specialty}</p>
                </div>
                <div className="flex items-center gap-1.5 rounded-full border border-emergency/20 bg-emergency/5 px-2 py-1 text-[8px] font-bold uppercase tracking-wider text-emergency">
                  <div className="h-1.5 w-1.5 rounded-full bg-emergency animate-pulse" /> LIVE
                </div>
              </div>

              <div className="mt-4 flex items-center gap-3 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1 font-bold text-warning"><Star className="h-3.5 w-3.5 fill-current" /> {d.rating}</span>
                <span>{d.experience} years</span>
              </div>

              <div className="mt-5">
                <Link to="/customer/book" className="flex w-full items-center justify-center gap-2 rounded-xl bg-emergency px-4 py-3 text-xs font-bold text-white hover:bg-emergency/90 transition shadow-sm">
                  <Siren className="h-4 w-4" /> BOOK EMERGENCY APPOINTMENT
                </Link>
              </div>
            </div>
          ))}
          {emergencyDoctors.length === 0 && (
            <div className="rounded-2xl border border-border bg-card p-8 text-center md:col-span-2 lg:col-span-3">
              <p className="text-sm text-muted-foreground">No doctors are currently on-call for emergencies.</p>
            </div>
          )}
        </div>
      </div>

      <div>
        <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-4">All Doctors Status</p>
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-muted/50">
              <tr>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Doctor</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Specialization</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Rating</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Availability</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Emergency</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {doctors.map(d => (
                <tr key={d.id} className="hover:bg-muted/30 transition text-foreground">
                  <td className="px-6 py-4 font-bold text-xs">{d.name}</td>
                  <td className="px-6 py-4 text-muted-foreground text-xs">{d.specialty}</td>
                  <td className="px-6 py-4 text-warning text-xs font-bold inline-flex items-center gap-1">
                    <Star className="h-3 w-3 fill-current" /> {d.rating}
                  </td>
                  <td className="px-6 py-4">
                    {d.id !== "d6" ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-success/30 bg-success/10 px-2 py-1 text-[8px] font-bold uppercase tracking-wider text-success">
                        <div className="h-1.5 w-1.5 rounded-full bg-success" /> AVAILABLE
                      </span>
                    ) : (
                      <span className="text-xs text-muted-foreground">Unavailable</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    {d.emergency ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-emergency/30 bg-emergency/10 px-2 py-1 text-[8px] font-bold uppercase tracking-wider text-emergency">
                        <Siren className="h-2.5 w-2.5" /> EMERGENCY ON
                      </span>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
