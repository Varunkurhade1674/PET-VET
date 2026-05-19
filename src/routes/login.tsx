import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useAppState, type Role } from "@/context/app-state";
import { PawPrint, ArrowRight, Mail, Lock, Shield, ChevronDown, Stethoscope } from "lucide-react";
import { auth, db } from "@/lib/firebase";
import { signInWithEmailAndPassword, sendEmailVerification, signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";

export const Route = createFileRoute("/login")({
  component: LoginPage,
  head: () => ({ meta: [{ title: "Sign in — Pet-Wet" }] }),
});

function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [pwd, setPwd] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);
    
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, pwd);
      
      const userDoc = await getDoc(doc(db, "users", userCredential.user.uid));
      
      let userRole = "customer";
      if (userDoc.exists()) {
        userRole = userDoc.data().role || "customer";
      }
      
      if (userRole === "admin") navigate({ to: "/admin" });
      else if (userRole === "doctor") navigate({ to: "/doctor" });
      else navigate({ to: "/customer" });
    } catch (err: any) {
      console.error(err);
      // Map Firebase error codes to friendly messages
      switch (err.code) {
        case "auth/user-not-found":
        case "auth/invalid-credential":
          setError("No account found with these credentials. Please check your email and password.");
          break;
        case "auth/wrong-password":
          setError("Incorrect password. Please try again or use 'Forgot password?' to reset it.");
          break;
        case "auth/invalid-email":
          setError("Please enter a valid email address.");
          break;
        case "auth/user-disabled":
          setError("This account has been disabled. Please contact support.");
          break;
        case "auth/too-many-requests":
          setError("Too many failed attempts. Please wait a few minutes before trying again.");
          break;
        default:
          setError("Sign in failed. Please check your credentials and try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-6 py-12">
      <div className="w-full max-w-xl">
        <div className="mb-8 flex flex-col items-center text-center">
          <Link to="/" className="flex h-16 w-16 items-center justify-center rounded-2xl gradient-primary shadow-elegant transition hover:scale-105">
            <PawPrint className="h-8 w-8 text-primary-foreground" />
          </Link>
          <h1 className="mt-6 font-display text-3xl font-bold">Welcome Back</h1>
          <p className="mt-2 text-sm text-muted-foreground">Sign in to manage your pet's healthcare</p>
        </div>

        <div className="rounded-3xl border border-border bg-card p-8 shadow-card">
          {error && (
            <div className="mb-6 rounded-xl bg-red-500/10 p-4 text-sm font-medium text-red-500 border border-red-500/20">
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-6">

            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-muted-foreground">Email *</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com"
                  className="w-full rounded-xl border border-border bg-background/50 py-3.5 pl-11 pr-4 text-sm outline-none transition focus:border-primary focus:ring-1 focus:ring-primary" />
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Password *</label>
                <Link to="/forgot-password" tabIndex={-1} className="text-xs font-bold text-primary hover:underline">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input required type="password" value={pwd} onChange={(e) => setPwd(e.target.value)} placeholder="••••••••"
                  className="w-full rounded-xl border border-border bg-background/50 py-3.5 pl-11 pr-4 text-sm outline-none transition focus:border-primary focus:ring-1 focus:ring-primary" />
              </div>
            </div>

            <button type="submit" disabled={isLoading} className="group mt-8 flex w-full items-center justify-center gap-2 rounded-xl gradient-primary py-4 text-sm font-bold tracking-wide text-primary-foreground shadow-elegant transition hover:scale-[1.02] disabled:opacity-70 disabled:hover:scale-100">
              {isLoading ? "Signing In..." : "Sign In"} {!isLoading && <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />}
            </button>
          </form>

          <div className="mt-6 flex flex-col items-center gap-4">
            {/* Removed admin backdoor */}
          </div>

          <p className="mt-8 text-center text-sm text-muted-foreground">
            Don't have an account? <Link to="/register" className="font-bold text-primary hover:underline">Sign up</Link>
          </p>
        </div>
      </div>
    </div>
  );
}