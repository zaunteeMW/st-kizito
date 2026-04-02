import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { UserPlus, Pencil, Trash2, Search, Users } from "lucide-react";
import { toast } from "sonner";

interface StudentRecord {
  id: string;
  name: string;
  dob: string;
  form: string;
  gender: string;
  guardian: string;
  phone: string;
  status: "active" | "inactive";
}

const initialStudents: StudentRecord[] = [
  { id: "1", name: "John Banda", dob: "2010-03-15", form: "Form 1", gender: "Male", guardian: "Mary Banda", phone: "0991234567", status: "active" },
  { id: "2", name: "Grace Phiri", dob: "2009-07-22", form: "Form 2", gender: "Female", guardian: "Peter Phiri", phone: "0881234567", status: "active" },
  { id: "3", name: "James Mwale", dob: "2008-11-05", form: "Form 3", gender: "Male", guardian: "Agnes Mwale", phone: "0771234567", status: "active" },
  { id: "4", name: "Mercy Chirwa", dob: "2008-01-18", form: "Form 4", gender: "Female", guardian: "David Chirwa", phone: "0991234568", status: "active" },
  { id: "5", name: "Joseph Kamanga", dob: "2010-09-30", form: "Form 1", gender: "Male", guardian: "Ruth Kamanga", phone: "0881234568", status: "inactive" },
];

type StudentForm = { name: string; dob: string; form: string; gender: string; guardian: string; phone: string; status: "active" | "inactive" };
const emptyForm: StudentForm = { name: "", dob: "", form: "Form 1", gender: "Male", guardian: "", phone: "", status: "active" };

export default function StudentManagement() {
  const [students, setStudents] = useState<StudentRecord[]>(() => {
    const saved = localStorage.getItem("staff_students");
    return saved ? JSON.parse(saved) : initialStudents;
  });
  const [search, setSearch] = useState("");
  const [filterForm, setFilterForm] = useState("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<StudentRecord | null>(null);
  const [form, setForm] = useState<StudentForm>(emptyForm);

  const save = (updated: StudentRecord[]) => {
    setStudents(updated);
    localStorage.setItem("staff_students", JSON.stringify(updated));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.dob || !form.guardian.trim()) {
      toast.error("Please fill in all required fields");
      return;
    }
    if (editing) {
      const updated = students.map((s) => s.id === editing.id ? { ...editing, ...form } : s);
      save(updated);
      toast.success("Student updated successfully");
    } else {
      const newStudent: StudentRecord = { ...form, id: Date.now().toString() };
      save([...students, newStudent]);
      toast.success("Student added successfully");
    }
    setDialogOpen(false);
    setEditing(null);
    setForm(emptyForm);
  };

  const handleEdit = (student: StudentRecord) => {
    setEditing(student);
    setForm({ name: student.name, dob: student.dob, form: student.form, gender: student.gender, guardian: student.guardian, phone: student.phone, status: student.status });
    setDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    save(students.filter((s) => s.id !== id));
    toast.success("Student removed");
  };

  const filtered = students.filter((s) => {
    const matchSearch = s.name.toLowerCase().includes(search.toLowerCase()) || s.guardian.toLowerCase().includes(search.toLowerCase());
    const matchForm = filterForm === "all" || s.form === filterForm;
    return matchSearch && matchForm;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Users className="w-6 h-6" /> Student Management
          </h1>
          <p className="text-muted-foreground text-sm mt-1">{students.length} students registered</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) { setEditing(null); setForm(emptyForm); } }}>
          <DialogTrigger asChild>
            <Button className="gap-2"><UserPlus className="w-4 h-4" /> Add Student</Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>{editing ? "Edit Student" : "Add New Student"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label>Full Name *</Label>
                <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Student full name" required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>Date of Birth *</Label>
                  <Input type="date" value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} required />
                </div>
                <div className="space-y-2">
                  <Label>Gender</Label>
                  <Select value={form.gender} onValueChange={(v) => setForm({ ...form, gender: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Male">Male</SelectItem>
                      <SelectItem value="Female">Female</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>Form/Class</Label>
                  <Select value={form.form} onValueChange={(v) => setForm({ ...form, form: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {["Form 1", "Form 2", "Form 3", "Form 4"].map((f) => (
                        <SelectItem key={f} value={f}>{f}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Status</Label>
                  <Select value={form.status} onValueChange={(v: "active" | "inactive") => setForm({ ...form, status: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Guardian Name *</Label>
                <Input value={form.guardian} onChange={(e) => setForm({ ...form, guardian: e.target.value })} placeholder="Guardian full name" required />
              </div>
              <div className="space-y-2">
                <Label>Guardian Phone</Label>
                <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="0991234567" />
              </div>
              <Button type="submit" className="w-full">{editing ? "Update Student" : "Add Student"}</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Search by name or guardian..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
            </div>
            <Select value={filterForm} onValueChange={setFilterForm}>
              <SelectTrigger className="w-full sm:w-36"><SelectValue placeholder="All Forms" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Forms</SelectItem>
                {["Form 1", "Form 2", "Form 3", "Form 4"].map((f) => (
                  <SelectItem key={f} value={f}>{f}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Student Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Form</TableHead>
                  <TableHead className="hidden sm:table-cell">Gender</TableHead>
                  <TableHead className="hidden md:table-cell">DOB</TableHead>
                  <TableHead className="hidden md:table-cell">Guardian</TableHead>
                  <TableHead className="hidden lg:table-cell">Phone</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">No students found</TableCell>
                  </TableRow>
                ) : filtered.map((s) => (
                  <TableRow key={s.id}>
                    <TableCell className="font-medium">{s.name}</TableCell>
                    <TableCell>{s.form}</TableCell>
                    <TableCell className="hidden sm:table-cell">{s.gender}</TableCell>
                    <TableCell className="hidden md:table-cell">{s.dob}</TableCell>
                    <TableCell className="hidden md:table-cell">{s.guardian}</TableCell>
                    <TableCell className="hidden lg:table-cell">{s.phone}</TableCell>
                    <TableCell>
                      <Badge variant={s.status === "active" ? "default" : "secondary"}>{s.status}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon" onClick={() => handleEdit(s)}><Pencil className="w-4 h-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(s.id)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
