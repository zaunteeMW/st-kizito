import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UserPlus, Trash2, KeyRound, ShieldCheck, GraduationCap } from "lucide-react";
import { toast } from "sonner";
import {
  getStaffUsers,
  addStaffUser,
  removeStaffUser,
  resetStaffPassword,
  updateStaffRole,
  type StaffUser,
  type StaffRole,
} from "@/lib/staff-users";
import { useAuth } from "@/lib/auth";

interface StudentRecord {
  id: string;
  name: string;
  dob: string;
  form: string;
  status: "active" | "inactive";
  [k: string]: any;
}

export default function UserManagement() {
  const { staff } = useAuth();
  const [users, setUsers] = useState<StaffUser[]>([]);
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [newStaff, setNewStaff] = useState({ username: "", password: "", role: "teacher" as StaffRole, fullName: "" });
  const [resetFor, setResetFor] = useState<string | null>(null);
  const [resetPwd, setResetPwd] = useState("");
  const [studentForm, setStudentForm] = useState({ name: "", dob: "", form: "Form 1" });

  const refresh = () => setUsers(getStaffUsers());

  useEffect(() => {
    refresh();
    const raw = localStorage.getItem("staff_students");
    setStudents(raw ? JSON.parse(raw) : []);
  }, []);

  const saveStudents = (next: StudentRecord[]) => {
    setStudents(next);
    localStorage.setItem("staff_students", JSON.stringify(next));
  };

  const handleAddStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStaff.username.trim() || !newStaff.password.trim()) {
      toast.error("Username and password are required");
      return;
    }
    const res = addStaffUser({ ...newStaff, username: newStaff.username.trim() });
    if (!res.ok) {
      toast.error(res.error || "Could not add user");
      return;
    }
    toast.success(`${newStaff.role === "admin" ? "Admin" : "Teacher"} added`);
    setNewStaff({ username: "", password: "", role: "teacher", fullName: "" });
    refresh();
  };

  const handleRemove = (username: string) => {
    if (username === staff?.username) {
      toast.error("You cannot remove yourself");
      return;
    }
    removeStaffUser(username);
    toast.success("User removed");
    refresh();
  };

  const handleResetPassword = () => {
    if (!resetFor || !resetPwd) return;
    resetStaffPassword(resetFor, resetPwd);
    toast.success(`Password reset for ${resetFor}`);
    setResetFor(null);
    setResetPwd("");
  };

  const handleRoleChange = (username: string, role: StaffRole) => {
    updateStaffRole(username, role);
    toast.success("Role updated");
    refresh();
  };

  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentForm.name.trim() || !studentForm.dob) {
      toast.error("Name and date of birth are required");
      return;
    }
    const next: StudentRecord = {
      id: crypto.randomUUID(),
      name: studentForm.name.trim(),
      dob: studentForm.dob,
      form: studentForm.form,
      status: "active",
    };
    saveStudents([...students, next]);
    setStudentForm({ name: "", dob: "", form: "Form 1" });
    toast.success("Student added");
  };

  const handleRemoveStudent = (id: string) => {
    saveStudents(students.filter((s) => s.id !== id));
    toast.success("Student removed");
  };

  return (
    <div className="space-y-6 max-w-6xl">
      <div>
        <h1 className="font-serif text-3xl font-bold">User Management</h1>
        <p className="text-muted-foreground">Manage admins, teachers, and students</p>
      </div>

      <Tabs defaultValue="staff" className="space-y-4">
        <TabsList>
          <TabsTrigger value="staff" className="gap-2"><ShieldCheck className="w-4 h-4" /> Staff</TabsTrigger>
          <TabsTrigger value="students" className="gap-2"><GraduationCap className="w-4 h-4" /> Students</TabsTrigger>
        </TabsList>

        <TabsContent value="staff" className="space-y-4">
          <Card>
            <CardHeader><h2 className="font-semibold">Add staff account</h2></CardHeader>
            <CardContent>
              <form onSubmit={handleAddStaff} className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
                <div className="space-y-1.5">
                  <Label>Full name</Label>
                  <Input value={newStaff.fullName} onChange={(e) => setNewStaff({ ...newStaff, fullName: e.target.value })} placeholder="Jane Doe" />
                </div>
                <div className="space-y-1.5">
                  <Label>Username</Label>
                  <Input value={newStaff.username} onChange={(e) => setNewStaff({ ...newStaff, username: e.target.value })} required />
                </div>
                <div className="space-y-1.5">
                  <Label>Password</Label>
                  <Input value={newStaff.password} onChange={(e) => setNewStaff({ ...newStaff, password: e.target.value })} required />
                </div>
                <div className="space-y-1.5">
                  <Label>Role</Label>
                  <Select value={newStaff.role} onValueChange={(v) => setNewStaff({ ...newStaff, role: v as StaffRole })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="teacher">Teacher</SelectItem>
                      <SelectItem value="admin">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button type="submit" className="gap-2"><UserPlus className="w-4 h-4" /> Add</Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><h2 className="font-semibold">Staff accounts</h2></CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Username</TableHead>
                    <TableHead>Full name</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((u) => (
                    <TableRow key={u.username}>
                      <TableCell className="font-medium">{u.username}</TableCell>
                      <TableCell>{u.fullName || "—"}</TableCell>
                      <TableCell>
                        <Select value={u.role} onValueChange={(v) => handleRoleChange(u.username, v as StaffRole)}>
                          <SelectTrigger className="w-32 h-8">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="teacher">Teacher</SelectItem>
                            <SelectItem value="admin">Admin</SelectItem>
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell className="text-right space-x-2">
                        <Dialog open={resetFor === u.username} onOpenChange={(o) => { if (!o) { setResetFor(null); setResetPwd(""); } }}>
                          <DialogTrigger asChild>
                            <Button size="sm" variant="outline" className="gap-1.5" onClick={() => setResetFor(u.username)}>
                              <KeyRound className="w-3.5 h-3.5" /> Reset
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader><DialogTitle>Reset password for {u.username}</DialogTitle></DialogHeader>
                            <div className="space-y-3">
                              <Label>New password</Label>
                              <Input value={resetPwd} onChange={(e) => setResetPwd(e.target.value)} />
                              <Button onClick={handleResetPassword} className="w-full">Update password</Button>
                            </div>
                          </DialogContent>
                        </Dialog>
                        <Button size="sm" variant="destructive" className="gap-1.5" onClick={() => handleRemove(u.username)} disabled={u.username === staff?.username}>
                          <Trash2 className="w-3.5 h-3.5" /> Remove
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="students" className="space-y-4">
          <Card>
            <CardHeader><h2 className="font-semibold">Add student</h2></CardHeader>
            <CardContent>
              <form onSubmit={handleAddStudent} className="grid sm:grid-cols-4 gap-3 items-end">
                <div className="space-y-1.5">
                  <Label>Full name</Label>
                  <Input value={studentForm.name} onChange={(e) => setStudentForm({ ...studentForm, name: e.target.value })} required />
                </div>
                <div className="space-y-1.5">
                  <Label>Date of birth</Label>
                  <Input type="date" value={studentForm.dob} onChange={(e) => setStudentForm({ ...studentForm, dob: e.target.value })} required />
                </div>
                <div className="space-y-1.5">
                  <Label>Form</Label>
                  <Select value={studentForm.form} onValueChange={(v) => setStudentForm({ ...studentForm, form: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {["Form 1", "Form 2", "Form 3", "Form 4"].map((f) => (
                        <SelectItem key={f} value={f}>{f}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button type="submit" className="gap-2"><UserPlus className="w-4 h-4" /> Add</Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><h2 className="font-semibold">Students ({students.length})</h2></CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>DOB</TableHead>
                    <TableHead>Form</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {students.map((s) => (
                    <TableRow key={s.id}>
                      <TableCell className="font-medium">{s.name}</TableCell>
                      <TableCell>{s.dob}</TableCell>
                      <TableCell>{s.form}</TableCell>
                      <TableCell>
                        <Badge variant={s.status === "active" ? "default" : "secondary"}>{s.status}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button size="sm" variant="destructive" className="gap-1.5" onClick={() => handleRemoveStudent(s.id)}>
                          <Trash2 className="w-3.5 h-3.5" /> Remove
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                  {students.length === 0 && (
                    <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-8">No students yet</TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
