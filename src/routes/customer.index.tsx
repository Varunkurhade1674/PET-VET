import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useAppState } from "@/context/app-state";
import { PageHeader, StatCard, StatusPill } from "@/components/ui-bits";
import { CalendarDays, Clock, PawPrint, Heart, ArrowRight, Star, Siren } from "lucide-react";


export const Route = createFileRoute("/customer/")({
  component: CustomerDashboard,
  head: () => ({ meta: [{ title: "Dashboard — Pet-Wet" }] }),
});

function CustomerDashboard() {
  const { user, doctors, appointments, pets } = useAppState();
  const upcoming = appointments.filter((a) => a.status === "pending" || a.status === "confirmed").slice(0, 3);
  const emergencyDoctor = doctors.find(d => d.isEmergencyAvailable);

  return (
    <AppShell requiredRole="customer">
      {/* Background Aurora */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-primary/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-accent/5 rounded-full blur-[100px]" />
      </div>

      <div className="max-w-[1400px] mx-auto space-y-12">
        {/* Header Hero */}
        <header className="relative flex flex-col md:flex-row md:items-end justify-between gap-8 pb-4 border-b border-border/50">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="px-3 py-1 rounded-full bg-primary/10 border border-primary/20">
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">Member Dashboard</span>
              </div>
            </div>
            <h1 className="font-display text-5xl font-black text-foreground tracking-tighter leading-none">
              Welcome, <span className="text-gradient-primary">{user?.name?.split(" ")[0]}</span>
            </h1>
            <p className="mt-4 text-muted-foreground font-medium text-lg max-w-lg leading-relaxed">
              Your pets' health, streamlined. Manage appointments and care history from one place.
            </p>
          </div>
          {emergencyDoctor && (
            <Link to="/customer/book" className="group relative flex items-center gap-5 rounded-[2rem] border border-emergency bg-emergency/5 px-6 py-4.5 transition-all duration-700 shadow-[0_0_40px_rgba(239,68,68,0.1)] hover:scale-[1.02]">
              <div className="relative">
                <div className="absolute inset-[-10px] rounded-full bg-emergency/20 blur-xl animate-pulse" />
                <div className="relative flex h-12 w-12 items-center justify-center rounded-[1.25rem] bg-emergency text-white shadow-lg shadow-emergency/20">
                  <Siren className="h-6 w-6" />
                </div>
              </div>
              <div className="text-left">
                <p className="text-[11px] font-black uppercase tracking-[0.2em] text-emergency">Emergency Help</p>
                <p className="font-display text-lg font-black text-foreground tracking-tight leading-none mt-1">Vets are Live</p>
              </div>
            </Link>
          )}
        </header>

        {/* Stats Grid */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <StatMini label="Appointments" value={String(appointments.length)} icon={CalendarDays} color="primary" />
          <StatMini label="Upcoming" value={String(upcoming.length)} icon={Clock} color="warning" />
          <StatMini label="Active Pets" value={String(pets.length)} icon={PawPrint} color="success" />
          <StatMini label="Points" value="450" icon={Star} color="accent" />
        </div>

        <div className="grid gap-12 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-12">
            {/* Quick Actions Grid */}
            <div className="grid gap-6 sm:grid-cols-2">
              <ActionCard 
                to="/customer/book" 
                title="Book an Appointment" 
                desc="Schedule a visit with your preferred veterinarian." 
                icon={CalendarDays} 
                tone="primary"
              />
              <ActionCard 
                to="/customer/appointments" 
                title="Manage Appointments" 
                desc="View details, reschedule, or cancel your bookings." 
                icon={Clock} 
                tone="warning"
              />
            </div>

            {/* Recent Appointments */}
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-black text-foreground tracking-tight flex items-center gap-4">
                  <div className="h-10 w-1 bg-primary rounded-full shadow-[0_0_15px_rgba(var(--primary),0.5)]" />
                  Upcoming Visits
                </h2>
                <Link to="/customer/appointments" className="text-[10px] font-black uppercase tracking-[0.2em] text-primary hover:underline">View History →</Link>
              </div>

              <div className="grid gap-5">
                {upcoming.length === 0 ? (
                  <div className="rounded-[2.5rem] border border-dashed border-border p-20 text-center bg-muted/5">
                    <p className="text-xl font-bold text-muted-foreground">No upcoming appointments</p>
                    <Link to="/customer/book" className="mt-4 inline-block text-primary font-black uppercase tracking-widest text-[10px]">Book Now</Link>
                  </div>
                ) : (
                  upcoming.map((a) => (
                    <div key={a.id} className="group relative rounded-[2rem] border border-border bg-white p-2 transition-all hover:border-primary/30 hover:shadow-2xl hover:shadow-primary/5">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-6 p-4">
                        <div className="flex flex-col items-center justify-center h-24 w-24 rounded-2xl bg-muted/50 border border-white group-hover:bg-primary/5 group-hover:border-primary/20 transition-all duration-500 shadow-inner">
                          <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{new Date(a.date).toLocaleDateString(undefined, { weekday: "short" })}</span>
                          <span className="font-display text-3xl font-black text-foreground mt-1 tracking-tighter">{a.time}</span>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center flex-wrap gap-3 mb-2">
                            <h3 className="font-display text-2xl font-bold text-foreground tracking-tight group-hover:text-primary transition-colors">{a.petName}</h3>
                            <span className="px-3 py-1 rounded-full bg-primary/5 text-[10px] font-black uppercase tracking-widest text-primary border border-primary/10">{a.petType}</span>
                            <StatusPill status={a.status} />
                          </div>
                          <p className="text-muted-foreground font-medium leading-relaxed">
                            Scheduled with <span className="text-foreground/80 font-bold">{a.doctorName}</span> for <span className="italic">"{a.reason || a.notes}"</span>
                          </p>
                        </div>
                        <ArrowRight className="h-6 w-6 text-muted-foreground group-hover:text-primary group-hover:translate-x-2 transition-all hidden sm:block" />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="space-y-10">
            {/* Pets List Section */}
            <div className="relative group overflow-hidden rounded-[2.5rem] border border-border bg-card p-10 shadow-sm hover:shadow-2xl transition-all">
              <div className="absolute top-0 right-0 w-40 h-40 bg-success/5 rounded-full blur-[80px] -mr-20 -mt-20" />
              <div className="flex items-center justify-between mb-8">
                <h3 className="font-display text-2xl font-black text-foreground tracking-tight">Your Pets</h3>
                <Link to="/add-pet" className="h-10 w-10 rounded-full border border-border flex items-center justify-center hover:bg-primary hover:text-white hover:border-primary transition-all">
                  <span className="text-xl font-bold">+</span>
                </Link>
              </div>
              
              {pets.length === 0 ? (
                <div className="text-center py-10 opacity-40">
                  <PawPrint className="h-12 w-12 mx-auto mb-4" />
                  <p className="text-xs font-black uppercase tracking-widest">No pets added</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {pets.map(p => (
                    <Link 
                      key={p.id} 
                      to="/customer/pets/$petId" 
                      params={{ petId: p.id }}
                      className="flex items-center gap-4 p-4 rounded-2xl bg-white border border-border hover:border-primary hover:shadow-xl hover:shadow-primary/5 transition-all group"
                    >
                      <div className="h-12 w-12 rounded-xl bg-muted/50 flex items-center justify-center text-xl group-hover:bg-primary/5 group-hover:scale-110 transition-all duration-500">
                        🐾
                      </div>
                      <div className="flex-1">
                        <p className="font-display text-lg font-black text-foreground tracking-tight">{p.name}</p>
                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{p.type} • {p.breed}</p>
                      </div>
                      <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary" />
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Health Tips Card */}
            <div className="rounded-[2.5rem] bg-gradient-to-br from-success to-primary p-10 text-white shadow-2xl shadow-success/30 relative overflow-hidden group">
              <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
              <div className="relative">
                <Heart className="h-10 w-10 mb-8 opacity-40" />
                <h3 className="font-display text-3xl font-black tracking-tighter leading-none mb-4">Wellness Insight</h3>
                <p className="text-sm opacity-80 font-medium leading-relaxed mb-8">
                  Regular checkups are the secret to a long, happy life for your pets. Mochi is due for a checkup in 2 weeks!
                </p>
                <Link to="/customer/book" className="inline-flex items-center gap-2 h-12 px-6 rounded-xl bg-white text-success text-[10px] font-black uppercase tracking-widest shadow-xl hover:scale-105 transition-all">
                  Book Checkup
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

function StatMini({ label, value, icon: Icon, color }: { label: string; value: string; icon: any; color: string }) {
  const colorMap: any = {
    primary: "text-primary bg-primary/5 border-primary/20",
    warning: "text-warning bg-warning/5 border-warning/20",
    success: "text-success bg-success/5 border-success/20",
    accent: "text-accent bg-accent/5 border-accent/20"
  };
  return (
    <div className={`relative overflow-hidden rounded-[2rem] border p-8 bg-card transition-all hover:shadow-xl hover:-translate-y-1`}>
      <div className="flex items-center justify-between mb-4">
        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">{label}</span>
        <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${colorMap[color]}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
      <p className="text-4xl font-display font-black tracking-tighter leading-none">{value}</p>
    </div>
  );
}

function ActionCard({ to, title, desc, icon: Icon, tone }: { to: string; title: string; desc: string; icon: any; tone: string }) {
  return (
    <Link to={to} className="group relative rounded-[2.5rem] border border-border bg-white p-8 transition-all hover:border-primary/40 hover:shadow-2xl hover:shadow-primary/5 overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-[60px] -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-700" />
      <div className="relative">
        <div className="h-14 w-14 rounded-2xl bg-muted/50 flex items-center justify-center mb-6 group-hover:bg-primary group-hover:text-white group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 shadow-inner">
          <Icon className="h-7 w-7" />
        </div>
        <h3 className="font-display text-xl font-black text-foreground mb-2 tracking-tight group-hover:text-primary transition-colors">{title}</h3>
        <p className="text-sm text-muted-foreground font-medium leading-relaxed">{desc}</p>
      </div>
    </Link>
  );
}

