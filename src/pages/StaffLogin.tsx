import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Shield, ArrowLeft } from "lucide-react";
import schoolLogo from "@/assets/school-logo.png";

interface StaffLoginProps {
  onBack: () => void;
}

const StaffLogin = ({ onBack }: StaffLoginProps) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { staffLogin } = useAuth();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!username.trim() || !password) {
      setError("Please fill in all fields");
      return;
    }
    const success = staffLogin(username.trim(), password);
    if (!success) {
      setError("Invalid staff credentials");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center space-y-3">
          <img src={schoolLogo} alt="St Kizito Community School" className="w-20 h-20 mx-auto object-contain theme-logo" />
          <h1 className="text-3xl font-bold tracking-tight">St Kizito Community School</h1>
          <div className="flex items-center justify-center gap-2 text-primary">
            <Shield className="w-5 h-5" />
            <p className="text-sm font-semibold italic tracking-wide">STAFF PORTAL</p>
          </div>
        </div>

        <Card className="border-2">
          <CardHeader className="pb-4">
            <h2 className="text-xl font-semibold text-center">Staff Login</h2>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  placeholder="Enter your username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  className="h-12"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="h-12"
                />
              </div>
              {error && (
                <p className="text-sm text-destructive text-center">{error}</p>
              )}
              <Button type="submit" className="w-full h-12 text-base font-semibold" size="lg">
                Sign In as Staff
              </Button>
              <Button type="button" variant="ghost" className="w-full gap-2" onClick={onBack}>
                <ArrowLeft className="w-4 h-4" /> Back to Student Login
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default StaffLogin;
