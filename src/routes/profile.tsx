import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useAppState } from "@/context/app-state";
import { Mail, User, Stethoscope, ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/profile")({
  component: ProfilePage,
  head: () => ({ meta: [{ title: "My Profile — Pet-Wet" }] }),
});

function ProfilePage() {
  const { user } = useAppState();

  if (!user) return null;

  return (
    <AppShell>
      <div className="fixed inset-0 pointer-events-none -z-10 bg-[#f8fafc]" />

      <div className="max-w-[800px] mx-auto py-10">
        <div className="rounded-[2.5rem] border border-slate-200 bg-white p-12 shadow-xl space-y-12 transition-all duration-500 hover:shadow-2xl">
          <div className="flex flex-col items-center text-center space-y-6">
            <div className="h-32 w-32 rounded-full bg-gradient-to-br from-teal-400 to-blue-500 flex items-center justify-center text-white text-4xl font-black shadow-2xl border-4 border-white transition-transform duration-500 hover:scale-105">
              {user.name.split(' ').map(n => n[0]).join('')}
            </div>
            
            <div className="space-y-3">
              <h2 className="text-4xl font-black text-slate-900 tracking-tight">{user.name}</h2>
              <div className="flex justify-center">
                <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 border border-emerald-100 px-4 py-1.5 text-xs font-bold text-emerald-600 animate-in fade-in slide-in-from-bottom-2 duration-700">
                  <Stethoscope className="h-4 w-4" />
                  Veterinary {user.role === 'doctor' ? 'Doctor' : 'Care Specialist'}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-4">
             <ProfileField icon={User} label="FULL NAME" value={user.name} />
             <ProfileField icon={Mail} label="EMAIL" value={user.email} />
             <ProfileField icon={Stethoscope} label="ROLE" value={user.role === 'doctor' ? 'Doctor' : 'Customer'} />
             <ProfileField icon={ShieldCheck} label="ACCOUNT STATUS" value="Verified Professional" />
          </div>
        </div>
      </div>
    </AppShell>
  );
}

function ProfileField({ icon: Icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <div className="flex items-center gap-6 p-6 rounded-2xl bg-slate-50 border border-slate-100 group transition-all duration-300 hover:bg-white hover:scale-[1.02] hover:shadow-md hover:border-slate-200 cursor-default">
       <div className="h-12 w-12 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-lg shrink-0 transition-transform duration-300 group-hover:scale-110">
          <Icon className="h-6 w-6" />
       </div>
       <div className="flex-1 space-y-1">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">{label}</p>
          <p className="text-lg font-bold text-slate-900 capitalize">{value}</p>
       </div>
    </div>
  );
}