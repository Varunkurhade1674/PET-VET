import { createFileRoute, Link } from "@tanstack/react-router";
import { PawPrint, Siren, Stethoscope, ShieldCheck, ArrowRight, Sparkles, CalendarCheck, Heart, Users } from "lucide-react";

export const Route = createFileRoute("/")({
  component: Landing,
  head: () => ({
    meta: [
      { title: "Pet-Wet — Veterinary Care, Reimagined" },
      { name: "description", content: "Book vet appointments, manage your clinic, and respond to emergencies — all in one beautifully designed platform." },
    ],
  }),
});

function Landing() {
  return (
    <div className="min-h-screen">
      {/* Nav */}
      <header className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl gradient-primary">
            <PawPrint className="h-5 w-5 text-primary-foreground" />
          </div>
          <div>
            <p className="font-display text-lg font-bold leading-none">Pet-Wet</p>
            <p className="text-[10px] uppercase tracking-widest text-muted-foreground">Vet Care OS</p>
          </div>
        </Link>
        <nav className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
          <a href="#features" className="hover:text-foreground">Features</a>
          <a href="#emergency" className="hover:text-foreground">Emergency</a>
          <a href="#roles" className="hover:text-foreground">For everyone</a>
        </nav>
        <div className="flex items-center gap-2">
          <Link to="/login" className="rounded-xl px-4 py-2 text-sm font-medium hover:bg-card">Login</Link>
          <Link to="/register" className="rounded-xl gradient-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-elegant transition hover:scale-[1.02]">
            Get started
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-7xl px-6 pb-20 pt-10 sm:pt-16">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card/40 px-3 py-1 text-xs text-muted-foreground">
              <Sparkles className="h-3.5 w-3.5 text-primary" /> New — One-tap Emergency Mode
            </span>
            <h1 className="mt-5 font-display text-5xl font-bold leading-[1.05] sm:text-6xl">
              Smart Veterinary Care <br className="hidden sm:block" />
              <span className="text-gradient-primary">for Your Beloved Pets</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-muted-foreground">
              Pet-Wet connects pet owners with verified doctors and clinics. Book in seconds, get emergency help instantly, and keep your pet's full medical journey in one place.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to="/register" className="group inline-flex items-center gap-2 rounded-xl gradient-primary px-6 py-3.5 font-semibold text-primary-foreground shadow-elegant transition hover:scale-[1.02]">
                Start for free <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
              </Link>
              <Link to="/login" className="rounded-xl border border-border px-6 py-3.5 font-medium hover:bg-card">
                I already have an account
              </Link>
            </div>
            <div className="mt-10 grid grid-cols-3 gap-6 border-t border-border pt-6 text-left">
              {[
                { k: "98%", v: "Booking success" },
                { k: "<5min", v: "Avg. emergency response" },
                { k: "12k+", v: "Happy pets" },
              ].map((s) => (
                <div key={s.v}>
                  <p className="font-display text-2xl font-bold text-foreground">{s.k}</p>
                  <p className="text-xs text-muted-foreground">{s.v}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Visual mock */}
          <div className="relative">
            <div className="absolute -inset-6 -z-10 rounded-[2.5rem] bg-gradient-to-br from-primary/20 via-transparent to-emergency/20 blur-3xl" />
            <div className="relative rounded-3xl border border-border bg-card shadow-card">
              <div className="border-b border-border p-5">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-emergency" />
                  <span className="h-2.5 w-2.5 rounded-full bg-warning" />
                  <span className="h-2.5 w-2.5 rounded-full bg-success" />
                  <span className="ml-3 text-xs text-muted-foreground">app.pet-wet.io / dashboard</span>
                </div>
              </div>
              <div className="space-y-4 p-5">
                <div className="rounded-2xl border border-success/40 bg-success/10 p-4 shadow-[0_0_0_1px_rgba(16,185,129,0.2),0_12px_50px_-10px_rgba(16,185,129,0.25)]">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <span className="absolute inset-0 rounded-full animate-ping bg-success/50" />
                      <div className="relative flex h-9 w-9 items-center justify-center rounded-full bg-success text-success-foreground">
                        <Stethoscope className="h-4 w-4" />
                      </div>
                    </div>
                    <div className="flex-1">
                      <p className="text-[10px] font-semibold uppercase tracking-widest text-success">Healthcare Active</p>
                      <p className="text-sm font-semibold">Dr. Maya Okafor is on call</p>
                    </div>
                    <button className="rounded-lg bg-success px-3 py-1.5 text-xs font-semibold text-success-foreground transition hover:bg-success/90">Book now</button>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { icon: CalendarCheck, label: "Today", value: "4 visits" },
                    { icon: Heart, label: "Pets cared", value: "12k+" },
                    { icon: Stethoscope, label: "Vets", value: "240" },
                    { icon: ShieldCheck, label: "Verified", value: "100%" },
                  ].map((c) => (
                    <div key={c.label} className="rounded-xl border border-border bg-background/40 p-3">
                      <c.icon className="h-4 w-4 text-primary" />
                      <p className="mt-2 text-xs text-muted-foreground">{c.label}</p>
                      <p className="font-display text-lg font-bold">{c.value}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features - Everything You Need */}
      <section id="features" className="mx-auto max-w-7xl px-6 pb-24">
        <div className="text-center">
          <h2 className="font-display text-3xl font-bold sm:text-4xl">Everything You Need</h2>
          <p className="mt-4 text-muted-foreground">A complete platform for pet healthcare management</p>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: ShieldCheck, title: "Emergency System", desc: "Doctors toggle emergency mode in real-time. Customers get instant alerts and can book emergency appointments immediately." },
            { icon: CalendarCheck, title: "Smart Booking", desc: "Browse available vets, select time slots, and book appointments with just a few clicks. No phone calls needed." },
            { icon: Users, title: "Role-Based Access", desc: "Separate dashboards for Admins, Doctors, and Pet Owners — each with tailored features and views." },
            { icon: Stethoscope, title: "Doctor Management", desc: "Doctors can manage their appointments, update statuses, and control their availability with ease." },
          ].map((f) => (
            <div key={f.title} className="hover-card rounded-2xl border border-border bg-card p-6 shadow-sm">
              <div className="mb-4 text-primary">
                <f.icon className="h-6 w-6" />
              </div>
              <h3 className="font-display text-lg font-bold">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Ready to Get Started */}
      <section className="bg-secondary/50 py-24">
        <div className="mx-auto max-w-4xl px-6 text-center">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <PawPrint className="h-8 w-8" />
          </div>
          <h2 className="font-display text-3xl font-bold sm:text-5xl">Ready to Get Started?</h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
            Join thousands of pet owners who trust PetWet for their pet's healthcare needs.
          </p>
          <div className="mt-8 flex justify-center">
            <Link to="/register" className="inline-flex items-center gap-2 rounded-xl gradient-primary px-8 py-4 font-semibold text-primary-foreground shadow-elegant transition hover:scale-[1.02]">
              Create Free Account <ArrowRight className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
}
