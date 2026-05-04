import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Shield } from "lucide-react";
import schoolLogo from "@/assets/school-logo.png";
import StaffLogin from "./StaffLogin";

const Login = () => {
  const [name, setName] = useState("");
  const [dob, setDob] = useState("");
  const [showStaff, setShowStaff] = useState(false);
  const { login } = useAuth();

  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (name.trim() && dob) {
      const success = login(name.trim(), dob);
      if (!success) {
        setError("Student not found. Please check your name and date of birth, or contact staff.");
      }
    }
  };

  if (showStaff) {
    return <StaffLogin onBack={() => setShowStaff(false)} />;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center space-y-3">
          <img src={schoolLogo} alt="St Kizito Community School" className="w-20 h-20 mx-auto object-contain theme-logo" />
          <h1 className="text-3xl font-bold tracking-tight">St Kizito Community School</h1>
          <p className="text-muted-foreground">Student portal for learning & collaboration</p>
          <p className="text-sm font-semibold text-primary italic tracking-wide">ALWAYS STRIVING FOR EXCELLENCE</p>
        </div>

        <Card className="border-2">
          <CardHeader className="pb-4">
            <h2 className="text-xl font-semibold text-center">Student Login</h2>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input id="name" placeholder="Enter your full name" value={name} onChange={(e) => setName(e.target.value)} required className="h-12" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dob">Date of Birth</Label>
                <Input id="dob" type="date" value={dob} onChange={(e) => setDob(e.target.value)} required className="h-12" />
              </div>
              {error && <p className="text-sm text-destructive text-center">{error}</p>}
              <Button type="submit" className="w-full h-12 text-base font-semibold" size="lg">
                Sign In
              </Button>
            </form>
          </CardContent>
        </Card>

        <Button variant="outline" className="w-full gap-2" onClick={() => setShowStaff(true)}>
          <Shield className="w-4 h-4" /> Staff Login
        </Button>
      </div>
    </div>
  );
};

export default Login;
