import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useAppState, type Role } from "@/context/app-state";
import { PawPrint, ArrowRight, User, Mail, Lock, ChevronDown, Stethoscope, X, Shield } from "lucide-react";
import { auth, db } from "@/lib/firebase";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { generateOTP, saveOTP, verifyOTP } from "@/lib/otp";

export const Route = createFileRoute("/register")({
  component: RegisterPage,
  head: () => ({ meta: [{ title: "Create account — Pet-Wet" }] }),
});

const SPEC_OPTIONS = [
  "General", "Surgeon", "Dermatologist", "Dentist", 
  "Cardiologist", "Neurologist", "Ophthalmologist", 
  "Orthopedic", "Exotic"
];

function RegisterPage() {
  const navigate = useNavigate();
  
  const [role, setRole] = useState<Role>("customer");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pwd, setPwd] = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");
  const [specializations, setSpecializations] = useState<string[]>([]);
  const [specInput, setSpecInput] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isVerificationSent, setIsVerificationSent] = useState(false);
  const [otp, setOtp] = useState("");

  const addSpec = () => {
    if (specInput.trim() && !specializations.includes(specInput.trim())) {
      setSpecializations([...specializations, specInput.trim()]);
      setSpecInput("");
    }
  };

  const removeSpec = (spec: string) => {
    setSpecializations(specializations.filter(s => s !== spec));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pwd !== confirmPwd) {
      setError("Passwords do not match");
      return;
    }
    setError("");
    setIsLoading(true);
    
    try {
      // First, generate and send OTP
      const code = generateOTP();
      await saveOTP(email, code, "registration");
      setIsVerificationSent(true);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to send verification code");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);
    try {
      await verifyOTP(email, otp, "registration");
      
      // Successfully verified code, now create the user
      const userCredential = await createUserWithEmailAndPassword(auth, email, pwd);
      const uid = userCredential.user.uid;
      
      const userData: any = {
        name: name || "New User",
        email: email,
        role: role,
        avatar: role === "doctor" ? "👩‍⚕️" : "🐾",
        isVerified: true, // Mark as verified in Firestore
      };
      
      if (role === "doctor") {
        userData.specializations = specializations;
      }
      
      await setDoc(doc(db, "users", uid), userData);
      
      if (role === "doctor") {
        // Also create the clinical doctor record
        await setDoc(doc(db, "doctors", uid), {
          id: uid,
          name: name,
          email: email,
          specialty: specializations[0] || "General Veterinary",
          experience: 0,
          qualification: "New Graduate",
          clinicName: "My New Clinic",
          location: "Not set",
          avatar: "👩‍⚕️",
          isAvailable: true,
          isEmergencyAvailable: false,
          rating: 5.0,
          reviews: 0,
          fee: 50
        });
        navigate({ to: "/doctor" });
      } else {
        navigate({ to: "/customer" });
      }
    } catch (err: any) {
      console.error(err);
      if (err.code === "auth/email-already-in-use") {
        setError("This email is already registered. Please sign in or use a different email.");
      } else {
        setError(err.message || "Invalid or expired code");
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (isVerificationSent) {
    return (
      <div className="flex min-h-screen items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <div className="mb-8 flex flex-col items-center text-center">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl gradient-primary shadow-elegant animate-in zoom-in duration-500">
              <Shield className="h-10 w-10 text-primary-foreground" />
            </div>
            <h1 className="font-display text-3xl font-bold">Enter Verification Code</h1>
            <p className="mt-4 text-muted-foreground leading-relaxed">
              We've sent a 6-digit code to <span className="font-semibold text-foreground">{email}</span>. 
              Please enter it below to verify your account.
            </p>
            <p className="mt-2 text-xs text-primary font-medium bg-primary/10 px-3 py-1 rounded-full border border-primary/20">
              Check browser console for the code (testing mode)
            </p>
          </div>

          <div className="rounded-3xl border border-border bg-card p-8 shadow-card">
            {error && (
              <div className="mb-6 rounded-xl bg-red-500/10 p-4 text-sm font-medium text-red-500 border border-red-500/20">
                {error}
              </div>
            )}
            <form onSubmit={handleVerifyOtp} className="space-y-6">
              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-muted-foreground text-center">6-Digit Code</label>
                <input 
                  required 
                  type="text" 
                  maxLength={6}
                  value={otp} 
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))} 
                  placeholder="000000"
                  className="w-full text-center text-3xl font-bold tracking-[0.5em] rounded-xl border border-border bg-background/50 py-4 outline-none transition focus:border-primary focus:ring-1 focus:ring-primary" 
                />
              </div>

              <button type="submit" disabled={isLoading} className="group flex w-full items-center justify-center gap-2 rounded-xl gradient-primary py-4 text-sm font-bold tracking-wide text-primary-foreground shadow-elegant transition hover:scale-[1.02] disabled:opacity-70">
                {isLoading ? "Verifying..." : "Verify & Create Account"}
              </button>
            </form>

            <button 
              onClick={() => setIsVerificationSent(false)}
              className="mt-6 w-full text-sm font-medium text-muted-foreground hover:text-primary transition"
            >
              ← Back to registration
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-6 py-12">
      <div className="w-full max-w-xl">
        <div className="mb-8 flex flex-col items-center text-center">
          <Link to="/" className="flex h-16 w-16 items-center justify-center rounded-2xl gradient-primary shadow-elegant transition hover:scale-105">
            <PawPrint className="h-8 w-8 text-primary-foreground" />
          </Link>
          <h1 className="mt-6 font-display text-3xl font-bold">Create Account</h1>
          <p className="mt-2 text-sm text-muted-foreground">Join PetWet to manage your pet's health</p>
        </div>

        <div className="rounded-3xl border border-border bg-card p-8 shadow-card">
          {error && (
            <div className="mb-6 rounded-xl bg-red-500/10 p-4 text-sm font-medium text-red-500 border border-red-500/20">
              {error}
            </div>
          )}
          <form onSubmit={submit} className="space-y-6">
            
            {/* Role Toggle at the top */}
            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-muted-foreground">Role *</label>
              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button" onClick={() => setRole("customer")}
                  className={`rounded-xl border p-4 text-left transition ${role === "customer" ? "border-primary bg-primary/10 shadow-elegant" : "border-border bg-background/50 hover:border-primary/40"}`}
                >
                  <PawPrint className={`h-5 w-5 ${role === "customer" ? "text-primary" : "text-muted-foreground"}`} />
                  <p className="mt-3 text-sm font-semibold">Pet Owner / Customer</p>
                </button>
                <button
                  type="button" onClick={() => setRole("doctor")}
                  className={`rounded-xl border p-4 text-left transition ${role === "doctor" ? "border-primary bg-primary/10 shadow-elegant" : "border-border bg-background/50 hover:border-primary/40"}`}
                >
                  <Stethoscope className={`h-5 w-5 ${role === "doctor" ? "text-primary" : "text-muted-foreground"}`} />
                  <p className="mt-3 text-sm font-semibold">Doctor</p>
                </button>
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-muted-foreground">Full Name *</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="John Doe"
                  className="w-full rounded-xl border border-border bg-background/50 py-3.5 pl-11 pr-4 text-sm outline-none transition focus:border-primary focus:ring-1 focus:ring-primary" />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-muted-foreground">Email *</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com"
                  className="w-full rounded-xl border border-border bg-background/50 py-3.5 pl-11 pr-4 text-sm outline-none transition focus:border-primary focus:ring-1 focus:ring-primary" />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-muted-foreground">Password *</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input required type="password" value={pwd} onChange={(e) => setPwd(e.target.value)} placeholder="Min 6 chars"
                    className="w-full rounded-xl border border-border bg-background/50 py-3.5 pl-11 pr-4 text-sm outline-none transition focus:border-primary focus:ring-1 focus:ring-primary" />
                </div>
              </div>
              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-muted-foreground">Confirm Password *</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input required type="password" value={confirmPwd} onChange={(e) => setConfirmPwd(e.target.value)} placeholder="Repeat password"
                    className="w-full rounded-xl border border-border bg-background/50 py-3.5 pl-11 pr-4 text-sm outline-none transition focus:border-primary focus:ring-1 focus:ring-primary" />
                </div>
              </div>
            </div>



            {role === "doctor" && (
              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-muted-foreground">Specializations</label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <select 
                      value={specInput} 
                      onChange={(e) => setSpecInput(e.target.value)}
                      className="w-full appearance-none rounded-xl border border-border bg-background/50 px-4 py-3.5 text-sm outline-none transition focus:border-primary focus:ring-1 focus:ring-primary"
                    >
                      <option value="" disabled>Select specialization</option>
                      {SPEC_OPTIONS.map(opt => (
                        <option key={opt} value={opt} disabled={specializations.includes(opt)}>{opt}</option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                  </div>
                  <button type="button" onClick={addSpec} disabled={!specInput} className="rounded-xl bg-primary/10 px-6 font-semibold text-primary transition hover:bg-primary/20 disabled:opacity-50">
                    Add
                  </button>
                </div>
                {specializations.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {specializations.map(s => (
                      <span key={s} className="inline-flex items-center gap-1 rounded-lg bg-primary/15 px-3 py-1.5 text-xs font-medium text-primary">
                        {s} <X className="h-3 w-3 cursor-pointer opacity-70 hover:opacity-100" onClick={() => removeSpec(s)} />
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}

            <button type="submit" disabled={isLoading} className="group mt-8 flex w-full items-center justify-center gap-2 rounded-xl gradient-primary py-4 text-sm font-bold tracking-wide text-primary-foreground shadow-elegant transition hover:scale-[1.02] disabled:opacity-70 disabled:hover:scale-100">
              {isLoading ? "Creating Account..." : "Create Account"} {!isLoading && <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-muted-foreground">
            Already have an account? <Link to="/login" className="font-bold text-primary hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}