import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useAppState } from "@/context/app-state";
import { PawPrint, CalendarDays, CheckCircle2, XCircle } from "lucide-react";

export const Route = createFileRoute("/doctor/appointments")({
  component: DoctorAppointments,
  head: () => ({ meta: [{ title: "My Appointments — Pet-Wet" }] }),
});

function DoctorAppointments() {
  const { appointments, doctors, updateAppointmentStatus, user, pets } = useAppState();
  const [filter, setFilter] = useState<"all" | "pending" | "confirmed" | "cancelled">("all");

  const me = doctors.find(d => d.email === user?.email) || doctors[0];
  const mine = appointments.filter((a) => a.doctorId === me.id);
  
  const filtered = mine.filter(a => {
    if (filter === "all") return true;
    return a.status === filter;
  });

  const getCount = (status: string) => mine.filter(a => status === 'all' ? true : a.status === status).length;

  return (
    <AppShell requiredRole="doctor">
      <div className="fixed inset-0 pointer-events-none -z-10 bg-[#f8fafc]" />

      <div className="max-w-[1000px] mx-auto space-y-8 pb-10">
        <div className="space-y-1">
          <h1 className="font-display text-3xl font-bold text-slate-900 tracking-tight">My Appointments</h1>
          <p className="text-sm text-slate-500">{mine.length} total appointments</p>
        </div>

        <div className="flex items-center gap-2">
          {[
            { id: "all", label: "All" },
            { id: "pending", label: "Pending" },
            { id: "confirmed", label: "Approved" },
            { id: "cancelled", label: "Rejected" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id as any)}
              className={`px-5 py-2 rounded-xl text-xs font-bold transition-all border ${
                filter === tab.id 
                  ? "bg-slate-900 text-white border-slate-900 shadow-md" 
                  : "bg-white text-slate-500 border-slate-200 hover:border-slate-300"
              }`}
            >
              {tab.label} ({getCount(tab.id)})
            </button>
          ))}
        </div>

        <div className="space-y-4">
          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 p-20 text-center bg-white">
              <PawPrint className="h-10 w-10 mx-auto mb-4 text-slate-200" />
              <p className="text-sm font-bold text-slate-300 uppercase tracking-widest">No appointments found</p>
            </div>
          ) : (
            filtered.map((a) => {
              const pet = pets.find(p => p.id === a.petId);
              return (
                <div key={a.id} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4 transition-all duration-300 hover:scale-[1.01] hover:shadow-md hover:border-slate-300">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <h3 className="font-bold text-slate-900 text-lg">{a.customerName}</h3>
                      <StatusPillDetailed status={a.status} />
                    </div>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => updateAppointmentStatus(a.id, 'confirmed')}
                        disabled={a.status === 'confirmed'}
                        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all duration-300 active:scale-95 ${
                          a.status === 'confirmed' 
                            ? "bg-emerald-50 text-emerald-600 border border-emerald-100 opacity-50" 
                            : "bg-emerald-500 text-white shadow-lg shadow-emerald-200 hover:scale-105 hover:bg-emerald-600"
                        }`}
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        {a.status === 'confirmed' ? "Approved" : "Approve"}
                      </button>
                      <button 
                        onClick={() => updateAppointmentStatus(a.id, 'cancelled')}
                        disabled={a.status === 'cancelled'}
                        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all duration-300 active:scale-95 ${
                          a.status === 'cancelled' 
                            ? "bg-rose-50 text-rose-500 border border-rose-100 opacity-50" 
                            : "bg-white border border-slate-200 text-slate-500 hover:bg-rose-50 hover:text-rose-500 hover:border-rose-200 hover:scale-105"
                        }`}
                      >
                        <XCircle className="h-4 w-4" />
                        {a.status === 'cancelled' ? "Rejected" : "Reject"}
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-6 text-slate-500">
                    <div className="flex items-center gap-2 text-xs font-medium">
                      <PawPrint className="h-4 w-4 text-slate-400" />
                      {a.petName} ({pet?.breed || a.petType})
                    </div>
                    <div className="flex items-center gap-2 text-xs font-medium">
                      <CalendarDays className="h-4 w-4 text-slate-400" />
                      {a.date} at {a.time}
                    </div>
                  </div>

                  <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 group-hover:bg-white transition-colors duration-300">
                    <p className="text-xs text-slate-600 leading-relaxed font-medium italic">
                      "{a.notes || "Annual check-up and clinical vaccination"}"
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </AppShell>
  );
}

function StatusPillDetailed({ status }: { status: string }) {
  const styles: any = {
    pending: "bg-amber-100 text-amber-700",
    confirmed: "bg-emerald-100 text-emerald-700",
    completed: "bg-blue-100 text-blue-700",
    cancelled: "bg-rose-100 text-rose-700",
  };
  const label: any = {
    pending: "PENDING",
    confirmed: "APPROVED",
    completed: "COMPLETED",
    cancelled: "REJECTED",
  };
  return (
    <span className={`px-3 py-1 rounded-lg text-[10px] font-black tracking-widest ${styles[status] || styles.pending}`}>
      {label[status] || "UNKNOWN"}
    </span>
  );
}
