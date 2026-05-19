import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useAppState } from "@/context/app-state";
import { ShieldAlert, Info } from "lucide-react";

export const Route = createFileRoute("/doctor/emergency")({
  component: DoctorEmergency,
  head: () => ({ meta: [{ title: "Emergency Mode — Pet-Wet" }] }),
});

function DoctorEmergency() {
  const { doctors, toggleEmergency, user } = useAppState();
  const me = doctors.find(d => d.email === user?.email) || doctors[0];
  
  return (
    <AppShell requiredRole="doctor">
      <div className="fixed inset-0 pointer-events-none -z-10 bg-[#f8fafc]" />

      <div className="max-w-[1000px] mx-auto space-y-8 pb-10">
        <div className="space-y-1">
          <h1 className="font-display text-3xl font-bold text-slate-900 tracking-tight">Emergency Mode</h1>
          <p className="text-sm text-slate-500">Toggle your emergency availability for patients</p>
        </div>

        <div className={`rounded-[2.5rem] border p-16 shadow-xl flex flex-col items-center text-center space-y-8 transition-all duration-500 hover:shadow-2xl hover:scale-[1.01] ${me.isEmergencyAvailable ? "border-rose-200 bg-rose-50/20 ring-8 ring-rose-50/50" : "border-slate-200 bg-white"}`}>
           <div className={`h-24 w-24 rounded-full flex items-center justify-center transition-all duration-700 ${me.isEmergencyAvailable ? "bg-rose-500 text-white shadow-[0_0_40px_-10px_rgba(244,63,94,0.6)] animate-pulse" : "bg-slate-50 text-slate-300"}`}>
              <ShieldAlert className="h-12 w-12" />
           </div>
           
           <div className="space-y-3 max-w-lg">
             <h2 className={`text-4xl font-black tracking-tight transition-colors duration-500 ${me.isEmergencyAvailable ? "text-rose-900" : "text-slate-900"}`}>
               Emergency Mode {me.isEmergencyAvailable ? "On" : "Off"}
             </h2>
             <p className="text-slate-500 font-medium leading-relaxed">
               Enable emergency mode to let patients know you are available for urgent veterinary care right now.
             </p>
           </div>

           <div className="flex items-center gap-4">
              <span className={`text-sm font-bold transition-colors duration-500 ${me.isEmergencyAvailable ? "text-rose-600" : "text-slate-900"}`}>
                Turn {me.isEmergencyAvailable ? "Off" : "On"}
              </span>
              <button 
                onClick={() => toggleEmergency(me.id)}
                className={`relative inline-flex h-8 w-14 items-center rounded-full transition-all duration-500 outline-none ring-offset-2 focus-visible:ring-2 focus-visible:ring-primary active:scale-90 ${me.isEmergencyAvailable ? "bg-slate-900" : "bg-slate-200"}`}
              >
                <span className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform duration-500 shadow-md ${me.isEmergencyAvailable ? "translate-x-7" : "translate-x-1"}`} />
              </button>
           </div>
        </div>

        <div className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm flex items-start gap-6">
           <div className="h-10 w-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-500 shrink-0">
              <Info className="h-5 w-5" />
           </div>
           <div className="space-y-2">
             <h4 className="font-bold text-slate-900">How Emergency Mode Works</h4>
             <p className="text-sm text-slate-500 leading-relaxed font-medium">
               A live banner appears in all customer dashboards when you are on call. This allows pet owners in your local area to find and book your clinic for immediate assistance during critical situations.
             </p>
           </div>
        </div>
      </div>
    </AppShell>
  );
}
