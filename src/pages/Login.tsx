import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Shield, User, Calendar, Loader2 } from "lucide-react";
import schoolLogo from "@/assets/school-logo.png";
import StaffLogin from "./StaffLogin";

const Login = () => {
  const [name, setName] = useState("");
  const [dob, setDob] = useState("");
  const [showStaff, setShowStaff] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!name.trim() || !dob) return;
    setLoading(true);
    try {
      await new Promise((r) => setTimeout(r, 400));
      const success = login(name.trim(), dob);
      if (!success) {
        setError("Student not found. Please check your name and date of birth, or contact staff.");
      }
    } finally {
      setLoading(false);
    }
  };

  if (showStaff) {
    return <StaffLogin onBack={() => setShowStaff(false)} />;
  }

  return (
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
            alt="St Kizito Community School"
            className="w-28 h-28 sm:w-32 sm:h-32 mx-auto object-contain theme-logo drop-shadow-md"
          />
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight">
            St Kizito Community School
          </h1>
          <p className="text-sm text-muted-foreground">
            Welcome to ST Kizito Community School Portal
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

        <Button
          variant="outline"
          className="w-full gap-2 h-11 rounded-2xl"
          onClick={() => setShowStaff(true)}
        >
          <Shield className="w-4 h-4" /> Staff Login
        </Button>

        <footer className="text-center pt-2 space-y-1">
          <p className="text-sm font-semibold">ST Kizito Community School</p>
          <p className="text-xs text-muted-foreground italic">Always Striving for Excellence</p>
        </footer>
      </div>
    </div>
  );
};

export default Login;
