import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Shield, User, Calendar, Loader2, Lock, UserCircle2 } from "lucide-react";
import FloatingField from "@/components/FloatingField";
import LoginShell from "@/components/LoginShell";
import StaffLogin from "./StaffLogin";

const GENERIC_ERROR = "Invalid login details. Please try again.";

const Login = () => {
  const [name, setName] = useState("");
  const [dob, setDob] = useState("");
  const [showStaff, setShowStaff] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [forgotOpen, setForgotOpen] = useState(false);
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!name.trim() || !dob) return;
    setLoading(true);
    try {
      await new Promise((r) => setTimeout(r, 400));
      const success = login(name.trim(), dob);
      if (!success) setError(GENERIC_ERROR);
    } finally {
      setLoading(false);
    }
  };

  if (showStaff) return <StaffLogin onBack={() => setShowStaff(false)} />;

  return (
<<<<<<< HEAD
    <div className="relative min-h-dvh flex items-center justify-center bg-background p-4 sm:p-6 overflow-hidden">
      {/* Watermark logo */}
      <img
        src={schoolLogo}
        alt=""
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-0 m-auto w-[80vmin] max-w-none opacity-[0.06] dark:opacity-[0.08] theme-logo"
      />

      <div className="relative w-full max-w-md space-y-5">
        <header className="text-center space-y-2 animate-fade-in">
          <img
            src={schoolLogo}
            alt="St Kizito CDSS"
            className="w-28 h-28 sm:w-32 sm:h-32 mx-auto object-contain theme-logo drop-shadow-md"
          />
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight">
            St Kizito CDSS
          </h1>
          <p className="text-sm text-muted-foreground">
            Welcome to ST Kizito CDSS Library Portal
          </p>
          <p className="text-xs font-semibold text-primary italic tracking-wider">
            ALWAYS STRIVING FOR EXCELLENCE
          </p>
        </header>

        <Card className="border rounded-3xl shadow-xl backdrop-blur-sm bg-card/95 animate-fade-in">
          <CardHeader className="pb-3">
            <h2 className="text-xl font-semibold text-center">Student Login</h2>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                  <Input
                    id="name"
                    placeholder="Enter your full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    autoComplete="name"
                    className="h-12 pl-10"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="dob">Date of Birth</Label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                  <Input
                    id="dob"
                    type="date"
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    required
                    className="h-12 pl-10"
                  />
                </div>
              </div>
              {error && (
                <p role="alert" className="text-sm text-destructive text-center">
                  {error}
                </p>
              )}
              <Button
                type="submit"
                disabled={loading}
                className="w-full h-12 text-base font-semibold transition-transform hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98]"
                size="lg"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Signing in…
                  </>
                ) : (
                  "Sign In"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

=======
    <LoginShell
      heading="Welcome Back!"
      subheading="Sign in to access your student portal"
      headingIcon={<UserCircle2 className="w-6 h-6" />}
      footerAction={
>>>>>>> ae559cd9bcfd4e7a3176b883aeb4cbe02a173e20
        <Button
          type="button"
          onClick={() => setShowStaff(true)}
          className="w-full h-12 gap-2 rounded-2xl bg-slate-900 text-white border border-slate-700 hover:bg-slate-800 focus-visible:ring-2 focus-visible:ring-slate-400 shadow-md"
        >
          <Shield className="w-4 h-4" /> Staff Login
        </Button>
      }
    >
      <Card className="border rounded-3xl shadow-xl backdrop-blur-sm bg-card/95 animate-fade-in">
        <CardHeader className="pb-2">
          <h3 className="text-lg font-semibold text-center text-primary">
            Student Login
            <span className="block mx-auto mt-1 h-0.5 w-16 bg-primary/40 rounded-full" />
          </h3>
          <p className="text-xs text-center text-muted-foreground mt-2">
            Use your registered name and date of birth to sign in.
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <FloatingField
              id="name"
              label="Full Name"
              icon={<User className="w-4 h-4" />}
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              required
            />
            <FloatingField
              id="dob"
              label="Date of Birth"
              type="date"
              icon={<Calendar className="w-4 h-4" />}
              value={dob}
              onChange={(e) => setDob(e.target.value)}
              required
            />

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setForgotOpen(true)}
                className="text-xs font-medium text-primary hover:underline focus:outline-none focus:underline"
              >
                Forgot details?
              </button>
            </div>

            {error && (
              <p role="alert" className="text-sm text-destructive text-center">
                {error}
              </p>
            )}

            <Button
              type="submit"
              disabled={loading}
              className="w-full h-12 text-base font-semibold rounded-2xl transition-transform hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98]"
              size="lg"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> logging in…
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" /> Login to Portal
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Dialog open={forgotOpen} onOpenChange={setForgotOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Need help signing in?</DialogTitle>
            <DialogDescription>
              Your login uses your full name and date of birth exactly as
              registered with the school. If you can't sign in, please contact
              a school administrator — an admin can update your details from
              the User Management page.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button onClick={() => setForgotOpen(false)} className="w-full">Got it</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </LoginShell>
  );
};

export default Login;
