export interface Book {
  id: string;
  title: string;
  author: string;
  category: string;
  form: string;
  available: boolean;
  cover: string;
  fileUrl?: string;
}

export interface Discussion {
  id: string;
  name: string;
  description: string;
  members: number;
  posts: number;
  color: string;
}

export interface PastPaper {
  id: string;
  subject: string;
  year: number;
  term: string;
  form: string;
  fileUrl?: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  date: string;
  priority: "high" | "medium" | "low";
  author: string;
}

export const books: Book[] = [
  { id: "1", title: "Things Fall Apart", author: "Chinua Achebe", category: "Literature", form: "Form 3", available: true, cover: "📕" },
  { id: "2", title: "A Guide to Physics", author: "K. Johnson", category: "Science", form: "Form 3", available: true, cover: "📗" },
  { id: "9", title: "Agriculture Book 3", author: "Various", category: "Agriculture", form: "Form 3", available: true, cover: "🌾", fileUrl: "/books/Agricultural_book3.pdf" },
  { id: "3", title: "Mathematics Today", author: "J. Mbugua", category: "Mathematics", form: "Form 2", available: false, cover: "📘" },
  { id: "4", title: "Geography for Secondary", author: "P. Wanjiku", category: "Geography", form: "Form 1", available: true, cover: "📙" },
  { id: "5", title: "History of East Africa", author: "B. Ogot", category: "History", form: "Form 2", available: true, cover: "📕" },
  { id: "6", title: "Biology Made Easy", author: "S. Maina", category: "Science", form: "Form 4", available: false, cover: "📗" },
  { id: "10", title: "Form 4 Biology", author: "Sir Lita", category: "Science", form: "Form 4", available: true, cover: "🧬", fileUrl: "/books/FORM_4_BIOLOGY.pdf" },
  { id: "7", title: "English Grammar in Use", author: "R. Murphy", category: "English", form: "Form 1", available: true, cover: "📘" },
  { id: "8", title: "Chemistry Simplified", author: "M. Njoroge", category: "Science", form: "Form 4", available: true, cover: "📙" },
];

export const discussions: Discussion[] = [
  { id: "1", name: "Mathematics Help", description: "Get help with math problems and share solutions", members: 45, posts: 128, color: "bg-primary" },
  { id: "2", name: "Science Club", description: "Discuss experiments, theories, and science news", members: 38, posts: 95, color: "bg-secondary" },
  { id: "3", name: "Book Club", description: "Read and discuss set books and novels", members: 32, posts: 67, color: "bg-accent" },
  { id: "4", name: "Exam Prep", description: "Share study tips and revision strategies", members: 56, posts: 203, color: "bg-info" },
  { id: "5", name: "Debate Society", description: "Practice debate skills and discuss current affairs", members: 28, posts: 54, color: "bg-success" },
];

export const pastPapers: PastPaper[] = [
  { id: "1", subject: "Mathematics", year: 2024, term: "Term 1", form: "Form 3" },
  { id: "2", subject: "English", year: 2024, term: "Term 1", form: "Form 3" },
  { id: "3", subject: "Physics", year: 2024, term: "Term 1", form: "Form 4" },
  { id: "4", subject: "Chemistry", year: 2023, term: "Term 3", form: "Form 4" },
  { id: "5", subject: "Biology", year: 2023, term: "Term 3", form: "Form 3" },
  { id: "6", subject: "Geography", year: 2023, term: "Term 2", form: "Form 2" },
  { id: "7", subject: "History", year: 2024, term: "Term 2", form: "Form 4" },
  { id: "8", subject: "Mathematics", year: 2023, term: "Term 2", form: "Form 2" },
  { id: "9", subject: "English", year: 2023, term: "Term 1", form: "Form 1" },
  { id: "10", subject: "Physics", year: 2024, term: "Term 2", form: "Form 3" },
  { id: "11", subject: "Physical Science", year: 1999, term: "MSCE", form: "Form 4", fileUrl: "/papers/1999_MSCE_Physical_Science_Paper1.pdf" },
  { id: "12", subject: "Mathematics", year: 2024, term: "Term 2", form: "Form 4" },
  { id: "13", subject: "Mathematics", year: 2024, term: "Term 3", form: "Form 1" },
  { id: "14", subject: "English", year: 2024, term: "Term 2", form: "Form 2" },
  { id: "15", subject: "English", year: 2024, term: "Term 3", form: "Form 4" },
  { id: "16", subject: "Physics", year: 2023, term: "Term 1", form: "Form 3" },
  { id: "17", subject: "Physics", year: 2023, term: "Term 3", form: "Form 4" },
  { id: "18", subject: "Chemistry", year: 2024, term: "Term 1", form: "Form 3" },
  { id: "19", subject: "Chemistry", year: 2024, term: "Term 2", form: "Form 4" },
  { id: "20", subject: "Biology", year: 2024, term: "Term 1", form: "Form 2" },
  { id: "21", subject: "Biology", year: 2024, term: "Term 2", form: "Form 4" },
  { id: "22", subject: "Geography", year: 2024, term: "Term 1", form: "Form 3" },
  { id: "23", subject: "Geography", year: 2024, term: "Term 3", form: "Form 4" },
  { id: "24", subject: "History", year: 2023, term: "Term 1", form: "Form 2" },
  { id: "25", subject: "History", year: 2024, term: "Term 3", form: "Form 3" },
  { id: "26", subject: "Agriculture", year: 2024, term: "Term 1", form: "Form 3" },
  { id: "27", subject: "Agriculture", year: 2023, term: "Term 2", form: "Form 4" },
  { id: "28", subject: "Computer Studies", year: 2024, term: "Term 1", form: "Form 3" },
  { id: "29", subject: "Computer Studies", year: 2024, term: "Term 2", form: "Form 4" },
  { id: "30", subject: "Chichewa", year: 2024, term: "Term 1", form: "Form 2" },
  { id: "31", subject: "Chichewa", year: 2023, term: "Term 3", form: "Form 4" },
  { id: "32", subject: "Bible Knowledge", year: 2024, term: "Term 1", form: "Form 1" },
  { id: "33", subject: "Bible Knowledge", year: 2023, term: "Term 2", form: "Form 3" },
  { id: "34", subject: "Business Studies", year: 2024, term: "Term 1", form: "Form 3" },
  { id: "35", subject: "Business Studies", year: 2023, term: "Term 2", form: "Form 4" },
];

export const announcements: Announcement[] = [
  { id: "1", title: "Mid-Term Exams Schedule", content: "Mid-term examinations will begin on 14th April. Please collect your timetables from your class teachers.", date: "2026-03-25", priority: "high", author: "Principal" },
  { id: "2", title: "Science Fair Next Month", content: "The annual Science Fair will be held on 20th April. Students interested in participating should register with the Science department.", date: "2026-03-24", priority: "medium", author: "Science Dept" },
  { id: "3", title: "Library New Arrivals", content: "New textbooks and revision materials have arrived. Visit the library to check out the latest additions.", date: "2026-03-23", priority: "low", author: "Librarian" },
  { id: "4", title: "Sports Day Postponed", content: "Due to weather conditions, Sports Day has been moved to 28th March. All students should prepare accordingly.", date: "2026-03-22", priority: "medium", author: "Sports Dept" },
];
