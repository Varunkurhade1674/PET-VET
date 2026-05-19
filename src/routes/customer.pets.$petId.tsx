import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useAppState } from "@/context/app-state";
import { 
  PawPrint, 
  CalendarDays, 
  Heart, 
  Activity, 
  ArrowLeft, 
  ClipboardList, 
  Syringe, 
  Weight 
} from "lucide-react";
import { StatusPill } from "@/components/ui-bits";

export const Route = createFileRoute("/customer/pets/$petId")({
  component: PetDetailsPage,
  head: () => ({ meta: [{ title: "Pet Profile — Pet-Wet" }] }),
});

function PetDetailsPage() {
  const { petId } = useParams({ from: "/customer/pets/$petId" });
  const { pets, appointments } = useAppState();

  const pet = pets.find((p) => p.id === petId);
  const petAppointments = appointments.filter((a) => a.petName === pet?.name);

  if (!pet) {
    return (
      <AppShell requiredRole="customer">
        <div className="flex flex-col items-center justify-center py-20">
          <PawPrint className="h-16 w-16 text-muted-foreground opacity-20 mb-4" />
          <h2 className="text-xl font-bold text-foreground">Pet not found</h2>
          <Link to="/customer" className="mt-4 text-primary hover:underline">Return to Dashboard</Link>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell requiredRole="customer">
      <div className="mb-8 flex items-center gap-4">
        <Link to="/customer" className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-white text-muted-foreground hover:text-primary transition shadow-sm">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="font-display text-3xl font-bold text-foreground">{pet.name}'s Profile</h1>
          <p className="text-sm text-muted-foreground font-medium">{pet.type} • {pet.breed}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Column: Pet Stats */}
        <div className="space-y-6 lg:col-span-1">
          <div className="rounded-3xl border border-border bg-card p-6 shadow-sm overflow-hidden relative">
            <div className="absolute top-0 right-0 p-8 opacity-5">
              <PawPrint className="h-32 w-32" />
            </div>
            
            <div className="flex flex-col items-center text-center">
              <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-primary/10 text-primary shadow-lg shadow-primary/5 mb-4">
                <PawPrint className="h-12 w-12" />
              </div>
              <h2 className="text-xl font-bold text-foreground">{pet.name}</h2>
              <span className="mt-1 inline-flex items-center gap-1.5 rounded-full border border-success/30 bg-success/5 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-success">
                Active Patient
              </span>
            </div>

            <div className="mt-8 space-y-4">
              <div className="flex items-center justify-between rounded-2xl bg-muted/30 p-3">
                <div className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-primary" />
                  <span className="text-xs font-medium text-muted-foreground">Age</span>
                </div>
                <span className="text-sm font-bold text-foreground">{pet.age} Years</span>
              </div>
              <div className="flex items-center justify-between rounded-2xl bg-muted/30 p-3">
                <div className="flex items-center gap-2">
                  <Weight className="h-4 w-4 text-primary" />
                  <span className="text-xs font-medium text-muted-foreground">Weight</span>
                </div>
                <span className="text-sm font-bold text-foreground">{pet.weight || "12 kg"}</span>
              </div>
              <div className="flex items-center justify-between rounded-2xl bg-muted/30 p-3">
                <div className="flex items-center gap-2">
                  <Syringe className="h-4 w-4 text-primary" />
                  <span className="text-xs font-medium text-muted-foreground">Vaccinated</span>
                </div>
                <span className={`text-xs font-bold ${pet.vaccinationStatus ? 'text-success' : 'text-warning'}`}>
                  {pet.vaccinationStatus ? 'Up to date' : 'Due soon'}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-border bg-card p-6 shadow-sm">
            <h3 className="text-sm font-bold flex items-center gap-2 mb-4 text-foreground">
              <ClipboardList className="h-4 w-4 text-primary" /> 
              Medical Notes
            </h3>
            <div className="space-y-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Allergies</p>
                <p className="text-sm text-foreground/80">{pet.allergies || "None reported"}</p>
              </div>
              <div className="h-px bg-border/50" />
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Existing Conditions</p>
                <p className="text-sm text-foreground/80">{pet.existingConditions || "Healthy — No conditions"}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Appointment History & Timeline */}
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-3xl border border-border bg-card p-6 shadow-sm flex flex-col h-full">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-sm font-bold flex items-center gap-2 text-foreground">
                <CalendarDays className="h-4 w-4 text-primary" /> 
                Recent & Upcoming Care
              </h3>
              <Link to="/customer/book" className="text-xs font-bold text-primary hover:underline">Book Care →</Link>
            </div>

            {petAppointments.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
                <CalendarDays className="h-10 w-10 mb-3 opacity-10" />
                <p className="text-sm font-medium">No appointment history yet</p>
                <p className="text-xs mt-1">Scheduled visits will appear here</p>
              </div>
            ) : (
              <div className="space-y-4">
                {petAppointments.map((a) => (
                  <div key={a.id} className="flex items-center gap-4 rounded-2xl border border-border bg-muted/10 p-4 hover:border-primary/30 transition">
                    <div className="flex min-w-[70px] flex-col items-center justify-center rounded-xl bg-white p-2 shadow-sm border border-border">
                      <p className="font-display text-lg font-bold leading-none text-foreground">{a.time}</p>
                      <p className="mt-1 text-[9px] uppercase tracking-widest text-muted-foreground font-bold">{a.date.slice(5)}</p>
                    </div>
                    <div className="flex-1">
                      <p className="font-display text-sm font-bold text-foreground">{a.reason}</p>
                      <p className="text-xs text-muted-foreground">with {a.doctorName}</p>
                    </div>
                    <StatusPill status={a.status} />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-3xl border border-dashed border-border bg-muted/5 p-6 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Heart className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-foreground">Complete Pet History</p>
                <p className="text-xs text-muted-foreground">Your records are securely stored in the cloud.</p>
              </div>
            </div>
            <button className="rounded-lg border border-border bg-white px-4 py-2 text-xs font-bold text-muted-foreground hover:text-primary transition shadow-sm">
              EXPORT PDF
            </button>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
