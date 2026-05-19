import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { auth } from "@/lib/firebase";
import { sendPasswordResetEmail } from "firebase/auth";
import { PawPrint, ArrowRight, Mail, Lock, ArrowLeft, CheckCircle2, Shield } from "lucide-react";
import { generateOTP, saveOTP, verifyOTP } from "@/lib/otp";

export const Route = createFileRoute("/forgot-password")({
  component: ForgotPasswordPage,
  head: () => ({ meta: [{ title: "Reset Password — Pet-Wet" }] }),
});

function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isEmailSent, setIsEmailSent] = useState(false);

  // We now use Firebase's built-in sendPasswordResetEmail.
  // This is the correct, secure approach — it sends an official Firebase
  // password reset link to the user's email. No OTP or custom flow needed.
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);
    
    try {
      await sendPasswordResetEmail(auth, email);
      setIsEmailSent(true);
    } catch (err: any) {
      console.error(err);
      // Show friendly error messages
      switch (err.code) {
        case "auth/user-not-found":
          setError("No account found with this email address. Please check and try again.");
          break;
        case "auth/invalid-email":
          setError("Please enter a valid email address.");
          break;
        case "auth/too-many-requests":
          setError("Too many attempts. Please wait a few minutes before trying again.");
          break;
        default:
          setError(err.message || "Failed to send reset email. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Success state — email has been sent
  if (isEmailSent) {
    return (
      <div className="flex min-h-screen items-center justify-center px-6 py-12">
        <div className="w-full max-w-md text-center space-y-6">
          <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-emerald-50 text-emerald-500 shadow-xl animate-in zoom-in duration-500">
            <CheckCircle2 className="h-12 w-12" />
          </div>
          
          <div className="space-y-3">
            <h1 className="font-display text-3xl font-bold text-slate-900">Check Your Inbox</h1>
            <p className="text-slate-500 leading-relaxed">
              We've sent a password reset link to{" "}
              <span className="font-bold text-slate-900">{email}</span>.
              Follow the link in the email to set a new password.
            </p>
          </div>

          <div className="rounded-2xl border border-amber-100 bg-amber-50 p-4 text-left">
            <p className="text-xs font-medium text-amber-700 leading-relaxed">
              <span className="font-bold">Didn't receive it?</span> Check your spam folder, or wait a minute and try again. The link expires in 1 hour.
            </p>
          </div>

          <div className="space-y-3 pt-4">
            <button
              onClick={() => { setIsEmailSent(false); setEmail(""); }}
              className="w-full rounded-xl border border-slate-200 bg-white py-3.5 text-sm font-bold text-slate-600 transition-all duration-300 hover:scale-[1.02] hover:border-slate-300 hover:shadow-md"
            >
              Try a different email
            </button>
            <Link
              to="/login"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 py-3.5 text-sm font-bold text-white shadow-lg transition-all duration-300 hover:scale-[1.02] hover:shadow-xl"
            >
              Back to Sign In
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Default state — email input form
  return (
    <div className="flex min-h-screen items-center justify-center px-6 py-12 bg-[#f8fafc]">
      <div className="w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center space-y-4">
          <Link to="/" className="flex h-16 w-16 items-center justify-center rounded-2xl gradient-primary shadow-elegant transition-all duration-300 hover:scale-105">
            <PawPrint className="h-8 w-8 text-primary-foreground" />
          </Link>
          <div>
            <h1 className="font-display text-3xl font-bold text-slate-900">Reset Password</h1>
            <p className="mt-2 text-sm text-slate-500">Enter your email and we'll send you a reset link</p>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xl">
          {error && (
            <div className="mb-6 rounded-xl bg-red-50 p-4 text-sm font-medium text-red-600 border border-red-100 flex items-start gap-3">
              <span className="text-red-400 mt-0.5 shrink-0">⚠</span>
              <span>{error}</span>
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-400">Email Address *</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-4 text-sm outline-none transition-all duration-300 focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/20"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="group flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 py-4 text-sm font-bold text-white shadow-lg transition-all duration-300 hover:scale-[1.02] hover:bg-slate-800 hover:shadow-xl disabled:opacity-60 disabled:hover:scale-100"
            >
              {isLoading ? (
                <>
                  <div className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  Sending Link...
                </>
              ) : (
                <>
                  Send Reset Link
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 flex items-center justify-center">
            <Link
              to="/login"
              className="flex items-center gap-2 text-sm font-medium text-slate-400 transition-colors hover:text-slate-900"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
