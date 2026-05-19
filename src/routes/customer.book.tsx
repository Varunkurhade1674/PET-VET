import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useAppState } from "@/context/app-state";
import { PageHeader } from "@/components/ui-bits";
import { useState } from "react";
import { Siren, CheckCircle2 } from "lucide-react";

export const Route = createFileRoute("/customer/book")({
  component: BookPage,
  head: () => ({ meta: [{ title: "Book — Pet-Wet" }] }),
});

function BookPage() {
  const { doctors, addAppointment, user, slots, pets, appointments } = useAppState();
  const navigate = useNavigate();
  
  const [doctorId, setDoctorId] = useState(doctors[0].id);
  const [selectedPetId, setSelectedPetId] = useState(pets[0]?.id || "");
  const [manualPetName, setManualPetName] = useState("");
  const [manualPetType, setManualPetType] = useState("Cat");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [time, setTime] = useState("");
  const [notes, setNotes] = useState("");
  const [isEmergency, setIsEmergency] = useState(false);
  const [success, setSuccess] = useState(false);
  const [isBooking, setIsBooking] = useState(false);
  const [error, setError] = useState("");

  const selectedDoctor = doctors.find(d => d.id === doctorId) || doctors[0];

  // Get doctor's published slots for this date, then remove any that are already booked
  const publishedSlots = slots.find(s => s.doctorId === doctorId && s.date === date)?.slots || [];
  const bookedTimes = appointments
    .filter(a => a.doctorId === doctorId && a.date === date && (a.status === "pending" || a.status === "confirmed"))
    .map(a => a.time);
  const availableSlots = publishedSlots.filter(s => !bookedTimes.includes(s));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!time) {
      setError("Please select a time slot");
      return;
    }

    setIsBooking(true);
    setError("");
    
    try {
      const pet = pets.find(p => p.id === selectedPetId);
      await addAppointment({
        doctorId,
        doctorName: selectedDoctor.name,
        petId: selectedPetId || "manual",
        petName: pet?.name || manualPetName,
        petType: pet?.type || manualPetType,
        date,
        time,
        type: isEmergency ? "emergency" : "normal",
        status: isEmergency ? "confirmed" : "pending",
        notes
      });
      setSuccess(true);
      setTimeout(() => navigate({ to: "/customer/appointments" }), 1200);
    } catch (err: any) {
      setError(err.message || "Failed to book appointment");
    } finally {
      setIsBooking(false);
    }
  };

  if (success) {
    return (
      <AppShell requiredRole="customer">
        <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-success/15 text-success shadow-lg shadow-success/10 animate-bounce">
            <CheckCircle2 className="h-10 w-10" />
          </div>
          <h2 className="mt-8 font-display text-4xl font-black tracking-tight text-foreground">Appointment Secured!</h2>
          <p className="mt-2 text-muted-foreground font-medium text-lg">We've notified {selectedDoctor.name}.</p>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell requiredRole="customer">
      <div className="flex flex-col gap-8">
        <PageHeader title="Secure an Appointment" subtitle="Access top-tier veterinary care with real-time scheduling." />
        
        {error && (
          <div className="rounded-2xl bg-emergency/10 p-4 text-sm font-bold text-emergency border border-emergency/20 shadow-sm">
            ⚠️ {error}
          </div>
        )}
        
        <form onSubmit={submit} className="grid gap-10 lg:grid-cols-3">
          <div className="space-y-8 lg:col-span-2">
            {/* Doctor Selection */}
            <div className="glass rounded-[2rem] border border-white/20 p-8 shadow-xl">
              <h3 className="mb-6 font-display text-xl font-bold text-foreground">Select Specialist</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                {doctors.map((d) => {
                  const active = doctorId === d.id;
                  return (
                    <button type="button" key={d.id} onClick={() => setDoctorId(d.id)}
                      className={`group relative flex items-center gap-4 rounded-2xl border p-4 text-left transition-all duration-300 ${active ? "border-primary bg-primary shadow-xl shadow-primary/20" : "border-border bg-white hover:border-primary/40 shadow-sm"}`}>
                      <div className={`flex h-12 w-12 items-center justify-center rounded-xl text-2xl shadow-inner ${active ? "bg-white/20" : "bg-muted"}`}>{d.avatar}</div>
                      <div className="flex-1">
                        <p className={`text-sm font-black tracking-tight ${active ? "text-white" : "text-foreground"}`}>{d.name}</p>
                        <p className={`text-[10px] font-bold uppercase tracking-widest ${active ? "text-white/80" : "text-muted-foreground"}`}>{d.specialty}</p>
                      </div>
                      {d.isEmergencyAvailable && <Siren className={`h-5 w-5 ${active ? "text-white animate-pulse" : "text-emergency"}`} />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Date & Time Selection */}
            <div className="glass rounded-[2rem] border border-white/20 p-8 shadow-xl">
              <h3 className="mb-6 font-display text-xl font-bold text-foreground">Date & Availability</h3>
              <div className="grid gap-6 sm:grid-cols-2">
                <Field label="Service Date">
                  <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full rounded-2xl border border-border bg-white px-5 py-3.5 font-bold outline-none focus:border-primary shadow-sm" />
                </Field>
                <div className="sm:col-span-2">
                  <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-3">Available Slots</p>
                  <div className="flex flex-wrap gap-2">
                    {availableSlots.length === 0 ? (
                      <p className="text-xs text-muted-foreground italic bg-muted/30 px-4 py-2 rounded-xl">No slots available for this date.</p>
                    ) : (
                      availableSlots.map((t) => (
                        <button key={t} type="button" onClick={() => setTime(t)} 
                          className={`px-5 py-3 rounded-2xl font-black text-[10px] tracking-widest uppercase transition-all ${t === time ? "bg-primary text-white shadow-lg shadow-primary/20" : "bg-white border border-border text-muted-foreground hover:border-primary/40"}`}> 
                          {t} 
                        </button>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Pet Info */}
            <div className="glass rounded-[2rem] border border-white/20 p-8 shadow-xl">
              <h3 className="mb-6 font-display text-xl font-bold text-foreground">Pet Information</h3>
              <div className="grid gap-6 sm:grid-cols-2">
                <Field label="Select Patient">
                  <select value={selectedPetId} onChange={(e) => setSelectedPetId(e.target.value)} className="w-full rounded-2xl border border-border bg-white px-5 py-3.5 font-bold outline-none focus:border-primary shadow-sm">
                    <option value="">Manual Entry</option>
                    {pets.map(p => <option key={p.id} value={p.id}>{p.name} ({p.type})</option>)}
                  </select>
                </Field>
                {!selectedPetId && (
                  <>
                    <Field label="Pet Name"><input value={manualPetName} onChange={(e) => setManualPetName(e.target.value)} className="w-full rounded-2xl border border-border bg-white px-5 py-3.5 font-bold outline-none focus:border-primary shadow-sm" /></Field>
                    <Field label="Species">
                      <select value={manualPetType} onChange={(e) => setManualPetType(e.target.value)} className="w-full rounded-2xl border border-border bg-white px-5 py-3.5 font-bold outline-none focus:border-primary shadow-sm">
                        {["Cat", "Dog", "Rabbit", "Bird", "Reptile", "Other"].map((p) => <option key={p}>{p}</option>)}
                      </select>
                    </Field>
                  </>
                )}
                <div className="sm:col-span-2">
                  <Field label="Symptoms / Purpose of Visit">
                    <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} placeholder="Please describe the condition..." className="w-full rounded-2xl border border-border bg-white px-5 py-3.5 font-bold outline-none focus:border-primary shadow-sm" />
                  </Field>
                </div>
              </div>
            </div>
          </div>

          {/* Right Sidebar: Actions & Summary */}
          <div className="space-y-6">
            <button type="button" onClick={() => setIsEmergency((v) => !v)}
              className={`w-full group relative flex items-center gap-4 rounded-3xl border px-6 py-5 transition-all duration-500 ${isEmergency ? "border-emergency bg-emergency/5 shadow-lg shadow-emergency/10" : "border-border bg-white hover:border-emergency/40 shadow-sm"}`}>
              <div className={`flex h-12 w-12 items-center justify-center rounded-2xl transition-all duration-500 ${isEmergency ? "bg-emergency text-white scale-110 rotate-12" : "bg-muted text-muted-foreground"}`}><Siren className="h-6 w-6" /></div>
              <div className="text-left">
                <p className={`text-[10px] font-black uppercase tracking-widest ${isEmergency ? "text-emergency" : "text-muted-foreground"}`}>Emergency Mode</p>
                <p className="font-display text-sm font-black text-foreground leading-tight">Mark as Urgent</p>
              </div>
            </button>

            <div className="glass rounded-[2rem] border border-white/20 p-8 shadow-xl">
              <h3 className="font-display text-xl font-bold text-foreground mb-6">Order Summary</h3>
              <div className="space-y-4">
                <Row k="Doctor" v={selectedDoctor.name} />
                <Row k="Specialty" v={selectedDoctor.specialty} />
                <Row k="When" v={`${date} @ ${time || "—"}`} />
                <div className="h-px bg-border/50 my-2" />
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-muted-foreground">Total Fee</span>
                  <span className="text-2xl font-black text-success">${isEmergency ? selectedDoctor.fee * 1.5 : selectedDoctor.fee}</span>
                </div>
              </div>
              <button type="submit" disabled={isBooking} className={`mt-8 w-full h-14 rounded-2xl font-black uppercase tracking-[0.2em] shadow-xl transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-50 ${isEmergency ? "bg-emergency text-white shadow-emergency/20" : "bg-primary text-white shadow-primary/20"}`}>
                {isBooking ? "Securing..." : isEmergency ? "Instant Emergency" : "Confirm Appointment"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </AppShell>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground block mb-2 px-1">{label}</span>
      <div>{children}</div>
    </label>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-border/30 last:border-0">
      <dt className="text-xs font-bold text-muted-foreground uppercase tracking-widest">{k}</dt>
      <dd className="text-sm font-black text-foreground">{v}</dd>
    </div>
  );
}
