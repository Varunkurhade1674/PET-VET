import { useAppState } from "@/context/app-state";
import { Link } from "@tanstack/react-router";
import { Siren, ArrowRight } from "lucide-react";

export function EmergencyBanner() {
  const { doctors } = useAppState();
  const onCall = doctors.filter((d) => d.emergency);
  if (onCall.length === 0) return null;

  return (
    <div className="relative overflow-hidden rounded-2xl border border-emergency/40 bg-gradient-to-r from-emergency/20 via-emergency/10 to-transparent p-4 sm:p-5 shadow-emergency">
      <div className="absolute -top-12 -right-12 h-40 w-40 rounded-full bg-emergency/30 blur-3xl" aria-hidden />
      <div className="relative flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="relative">
            <span className="absolute inset-0 rounded-full pulse-emergency" aria-hidden />
            <div className="relative flex h-10 w-10 items-center justify-center rounded-full bg-emergency text-emergency-foreground">
              <Siren className="h-5 w-5" />
            </div>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-emergency">Emergency Mode Active</p>
            <h3 className="font-display text-lg font-bold text-foreground">
              {onCall.length} doctor{onCall.length > 1 ? "s" : ""} on call right now
            </h3>
            <p className="text-sm text-muted-foreground">
              {onCall.map((d) => d.name).join(" • ")} — available for instant booking.
            </p>
          </div>
        </div>
        <Link
          to="/customer/book"
          className="group inline-flex items-center justify-center gap-2 rounded-xl bg-emergency px-5 py-3 font-semibold text-emergency-foreground shadow-lg transition hover:scale-[1.02] hover:brightness-110"
        >
          Book Emergency Now
          <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
        </Link>
      </div>
    </div>
  );
}