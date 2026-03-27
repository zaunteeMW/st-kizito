import { useState } from "react";
import { books } from "@/lib/data";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search } from "lucide-react";
import { toast } from "sonner";

export default function Library() {
  const [search, setSearch] = useState("");
  const [borrowed, setBorrowed] = useState<string[]>([]);

  const filtered = books.filter(b =>
    b.title.toLowerCase().includes(search.toLowerCase()) ||
    b.author.toLowerCase().includes(search.toLowerCase()) ||
    b.category.toLowerCase().includes(search.toLowerCase())
  );

  const handleBorrow = (id: string, title: string) => {
    setBorrowed(prev => [...prev, id]);
    toast.success(`"${title}" has been borrowed! Return by next week.`);
  };

  const handleReturn = (id: string, title: string) => {
    setBorrowed(prev => prev.filter(b => b !== id));
    toast.success(`"${title}" has been returned. Thank you!`);
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-2xl font-bold">School Library</h1>
        <p className="text-muted-foreground mt-1">Browse and borrow books for your studies.</p>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search books by title, author, or category..."
          className="pl-10 h-11"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filtered.map(book => {
          const isBorrowed = borrowed.includes(book.id);
          return (
            <Card key={book.id} className="border-2 hover:shadow-md transition-shadow">
              <CardContent className="p-4 space-y-3">
                <div className="text-5xl text-center py-3 bg-muted/50 rounded-lg">{book.cover}</div>
                <div>
                  <p className="font-semibold text-sm leading-tight">{book.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{book.author}</p>
                </div>
                <div className="flex items-center justify-between">
                  <Badge variant="outline" className="text-xs">{book.category}</Badge>
                  {!book.available && !isBorrowed ? (
                    <Badge variant="secondary" className="text-xs">Unavailable</Badge>
                  ) : isBorrowed ? (
                    <Button size="sm" variant="outline" className="text-xs h-7" onClick={() => handleReturn(book.id, book.title)}>
                      Return
                    </Button>
                  ) : (
                    <Button size="sm" className="text-xs h-7" onClick={() => handleBorrow(book.id, book.title)}>
                      Borrow
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
