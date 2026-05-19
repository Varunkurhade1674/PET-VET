import type { Role } from "@/context/app-state";
import { Shield, Stethoscope, PawPrint } from "lucide-react";

const config: Record<Role, { label: string; icon: typeof Shield; className: string }> = {
  admin: { label: "Admin", icon: Shield, className: "bg-chart-5/15 text-chart-5 border-chart-5/30" },
  doctor: { label: "Doctor", icon: Stethoscope, className: "bg-primary/15 text-primary border-primary/30" },
  customer: { label: "Pet Owner", icon: PawPrint, className: "bg-success/15 text-success border-success/30" },
};

export function RoleBadge({ role }: { role: Role }) {
  const c = config[role];
  const Icon = c.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${c.className}`}>
      <Icon className="h-3.5 w-3.5" /> {c.label}
    </span>
  );
}