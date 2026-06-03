import { ShieldAlert } from "lucide-react";

export default function AccessDenied() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-6">
      <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mb-4">
        <ShieldAlert className="w-8 h-8 text-destructive" />
      </div>
      <h2 className="font-serif text-2xl font-bold mb-2">Access Denied</h2>
      <p className="text-muted-foreground max-w-md">
        You don't have permission to view this page. Contact your administrator if you
        believe this is a mistake.
      </p>
      <p className="text-sm font-semibold text-primary mt-4">Contact Admin</p>
    </div>
  );
}
