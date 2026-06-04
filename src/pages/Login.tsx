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
import { Shield, User, Calendar, Loader2, Lock } from "lucide-react";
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
    <LoginShell
      footerAction={
        <Button
          variant="outline"
          className="w-full gap-2 h-11 rounded-2xl"
          onClick={() => setShowStaff(true)}
        >
          <Shield className="w-4 h-4" /> Staff Login
        </Button>
      }
    >
      <Card className="border rounded-3xl shadow-xl backdrop-blur-sm bg-card/95 animate-fade-in">
        <CardHeader className="pb-3">
          <h2 className="text-xl font-semibold text-center">Student Login</h2>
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
              className="w-full h-12 text-base font-semibold transition-transform hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98]"
              size="lg"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> logging in…
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" /> Login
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
