import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import schoolLogo from "@/assets/school-logo.png";

const Login = () => {
  const [name, setName] = useState("");
  const [dob, setDob] = useState("");
  const { login } = useAuth();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim() && dob) {
      login(name.trim(), dob);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center space-y-3">
          <img src={schoolLogo} alt="St Kizito Community School" className="w-20 h-20 mx-auto object-contain" />
          <h1 className="text-3xl font-bold tracking-tight">St Kizito Community School</h1>
          <p className="text-xs font-semibold tracking-[0.2em] text-primary uppercase"><p className="text-xs font-semibold tracking-[0.2em] text-primary uppercase">Always Striving For Excellence</p></p>
          <p className="text-muted-foreground">Student portal for learning & collaboration</p>
        </div>

        <Card className="border-2">
          <CardHeader className="pb-4">
            <h2 className="text-xl font-semibold text-center">Student Login</h2>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="h-12"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dob">Date of Birth</Label>
                <Input
                  id="dob"
                  type="date"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  required
                  className="h-12"
                />
              </div>
              <Button type="submit" className="w-full h-12 text-base font-semibold" size="lg">
                Sign In
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Login;
