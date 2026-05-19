import { useState, useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useAppState } from "@/context/app-state";
import { StatusPill } from "@/components/ui-bits";
import { CalendarDays, Clock, Siren, CheckCircle2, XCircle, ShieldAlert, Star, PawPrint, LayoutDashboard } from "lucide-react";

export const Route = createFileRoute("/doctor/")({
  component: DoctorDashboard,
  head: () => ({ meta: [{ title: "Doctor — Pet-Wet" }] }),
});

function DoctorDashboard() {
  const { appointments, updateAppointmentStatus, doctors, toggleEmergency, user, pets } = useAppState();
  const [filter, setFilter] = useState<"all" | "pending" | "approved" | "rejected">("all");
  
  const me = doctors.find(d => d.email === user?.email) || doctors[0];
  const mine = appointments.filter((a) => a.doctorId === me.id);
  
  const totalCount = mine.length;
  const todayCount = mine.filter(a => a.date === new Date().toISOString().split("T")[0]).length;
  const pendingCount = mine.filter(a => a.status === 'pending').length;
  const approvedCount = mine.filter(a => a.status === 'confirmed').length;

  const recentAppointments = mine.slice(0, 5); // Just show recent ones for the table

  return (
    <AppShell requiredRole="doctor">
      {/* Light Clean Background */}
      <div className="fixed inset-0 pointer-events-none -z-10 bg-[#f8fafc]" />

      <div className="max-w-[1400px] mx-auto space-y-8 pb-10">
        
        {/* Header Section from Image 1 */}
        <div className="space-y-1">
          <h1 className="font-display text-3xl font-bold text-slate-900 tracking-tight">Doctor Dashboard</h1>
          <p className="text-sm text-slate-500">Welcome, {me.name}</p>
        </div>

        {/* 2. Emergency Mode Banner (Exact match to Image 1) */}
        <div className={`rounded-2xl border p-6 shadow-sm flex items-center justify-between group transition-all duration-500 hover:scale-[1.01] hover:shadow-md ${me.isEmergencyAvailable ? "border-rose-200 bg-rose-50/30 ring-4 ring-rose-50/50" : "border-slate-200 bg-white"}`}>
          <div className="flex items-center gap-5">
            <div className={`h-12 w-12 rounded-xl flex items-center justify-center transition-all duration-500 ${me.isEmergencyAvailable ? "bg-rose-500 text-white shadow-lg shadow-rose-200 animate-pulse" : "bg-slate-50 text-slate-400"}`}>
              <ShieldAlert className="h-6 w-6" />
            </div>
            <div className="space-y-1">
              <h3 className={`font-bold transition-colors ${me.isEmergencyAvailable ? "text-rose-900" : "text-slate-900"}`}>Emergency Mode — {me.isEmergencyAvailable ? "Active" : "Inactive"}</h3>
              <p className="text-xs text-slate-500">Toggle to indicate you are available for emergency appointments</p>
            </div>
          </div>
          <button 
            onClick={() => toggleEmergency(me.id)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-all duration-500 outline-none ring-offset-2 focus-visible:ring-2 focus-visible:ring-primary active:scale-90 ${me.isEmergencyAvailable ? "bg-slate-900" : "bg-slate-200"}`}
          >
            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-500 shadow-md ${me.isEmergencyAvailable ? "translate-x-6" : "translate-x-1"}`} />
          </button>
        </div>

        {/* 3. Stat Cards Row (Exact match to Image 1) */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <ScreenshotStat label="TOTAL APPOINTMENTS" value={String(totalCount)} color="border-l-primary" />
          <ScreenshotStat label="TODAY'S SCHEDULE" value={String(todayCount)} color="border-l-blue-400" />
          <ScreenshotStat label="PENDING REVIEW" value={String(pendingCount)} color="border-l-amber-400" />
          <ScreenshotStat label="APPROVED" value={String(approvedCount)} color="border-l-emerald-400" />
        </div>

        {/* 4. Recent Appointments Table (Exact match to Image 1) */}
        <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm transition-all hover:shadow-md">
          <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-bold text-slate-900">Recent Appointments</h3>
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-50 px-3 py-1 rounded-full border border-slate-100">Live Feed</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50/50">
                  <th className="text-left px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Patient</th>
                  <th className="text-left px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Pet</th>
                  <th className="text-left px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Date & Time</th>
                  <th className="text-left px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Reason</th>
                  <th className="text-left px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentAppointments.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-8 py-12 text-center text-slate-400 text-xs font-medium">No recent activity recorded</td>
                  </tr>
                ) : (
                  recentAppointments.map((a) => (
                    <tr key={a.id} className="hover:bg-slate-50/80 transition-colors group">
                      <td className="px-8 py-5 text-sm font-medium text-slate-900">{a.customerName}</td>
                      <td className="px-8 py-5 text-sm text-slate-600 font-medium">{a.petName} <span className="text-slate-300 mx-1">·</span> {a.petType}</td>
                      <td className="px-8 py-5">
                        <div className="space-y-0.5">
                          <p className="text-sm font-bold text-slate-900">{a.date}</p>
                          <p className="text-[10px] text-slate-400 font-black">{a.time}</p>
                        </div>
                      </td>
                      <td className="px-8 py-5 text-xs text-slate-500 max-w-xs truncate italic">"{a.notes || "Standard clinical check-up"}"</td>
                      <td className="px-8 py-5">
                        <StatusPillCompact status={a.status} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </AppShell>
  );
}

function ScreenshotStat({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className={`rounded-xl border border-slate-200 bg-white p-8 shadow-sm border-l-4 transition-all duration-300 hover:scale-[1.02] hover:shadow-md cursor-default ${color}`}>
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">{label}</p>
      <p className="text-4xl font-display font-black text-slate-900 tracking-tighter">{value}</p>
    </div>
  );
}

function StatusPillCompact({ status }: { status: string }) {
  const styles: any = {
    pending: "bg-amber-50 text-amber-600 border-amber-200",
    confirmed: "bg-emerald-50 text-emerald-600 border-emerald-200",
    completed: "bg-blue-50 text-blue-600 border-blue-200",
    cancelled: "bg-slate-100 text-slate-500 border-slate-200",
  };
  const label: any = {
    pending: "PENDING",
    confirmed: "APPROVED",
    completed: "COMPLETED",
    cancelled: "CANCELLED",
  };
  return (
    <span className={`px-3 py-1 rounded-full border text-[9px] font-black uppercase tracking-widest ${styles[status] || styles.pending}`}>
      {label[status] || "UNKNOWN"}
    </span>
  );
}


