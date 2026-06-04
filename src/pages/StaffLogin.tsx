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
import { Shield, ArrowLeft, User, Lock, Loader2 } from "lucide-react";
import FloatingField from "@/components/FloatingField";
import LoginShell from "@/components/LoginShell";

const GENERIC_ERROR = "Invalid username or password.";

interface StaffLoginProps {
  onBack: () => void;
}

const StaffLogin = ({ onBack }: StaffLoginProps) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const { staffLogin } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!username.trim() || !password) {
      setError(GENERIC_ERROR);
      return;
    }
    setLoading(true);
    try {
      await new Promise((r) => setTimeout(r, 300));
      const success = staffLogin(username.trim(), password);
      if (!success) setError(GENERIC_ERROR);
    } finally {
      setLoading(false);
    }
  };

  return (
    <LoginShell
      heading="Staff Sign In"
      subheading="Use your staff credentials to continue"
      headingIcon={<Shield className="w-6 h-6" />}
      footerAction={
        <Button
          type="button"
          variant="outline"
          className="w-full gap-2 h-12 rounded-2xl"
          onClick={onBack}
        >
          <ArrowLeft className="w-4 h-4" /> Back to Student Login
        </Button>
      }
    >
      <Card className="border rounded-3xl shadow-xl backdrop-blur-sm bg-card/95 animate-fade-in">
        <CardHeader className="pb-2">
          <h3 className="text-lg font-semibold text-center text-primary">
            Staff Login
            <span className="block mx-auto mt-1 h-0.5 w-16 bg-primary/40 rounded-full" />
          </h3>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <FloatingField
              id="staff-username"
              label="Username"
              icon={<User className="w-4 h-4" />}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              required
            />
            <FloatingField
              id="staff-password"
              label="Password"
              icon={<Lock className="w-4 h-4" />}
              type="password"
              passwordToggle
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setForgotOpen(true)}
                className="text-xs font-medium text-primary hover:underline focus:outline-none focus:underline"
              >
                Forgot password?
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
                  <Loader2 className="w-4 h-4 animate-spin" /> signing in…
                </>
              ) : (
                <>
                  <Shield className="w-4 h-4" /> Sign In
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Dialog open={forgotOpen} onOpenChange={setForgotOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reset your password</DialogTitle>
            <DialogDescription>
              For security, staff passwords can only be reset by an
              administrator. Please contact the school admin — they can issue
              you a new password from the User Management page.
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

export default StaffLogin;
