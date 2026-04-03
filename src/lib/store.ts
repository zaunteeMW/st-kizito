import { books as defaultBooks, pastPapers as defaultPapers, announcements as defaultAnnouncements, Book, PastPaper, Announcement } from "./data";

const BOOKS_KEY = "staff_books";
const PAPERS_KEY = "staff_papers";
const ANNOUNCEMENTS_KEY = "staff_announcements";

export function getBooks(): Book[] {
  const saved = localStorage.getItem(BOOKS_KEY);
  return saved ? JSON.parse(saved) : defaultBooks;
}

export function saveBooks(books: Book[]) {
  localStorage.setItem(BOOKS_KEY, JSON.stringify(books));
}

export function getPapers(): PastPaper[] {
  const saved = localStorage.getItem(PAPERS_KEY);
  return saved ? JSON.parse(saved) : defaultPapers;
}

export function savePapers(papers: PastPaper[]) {
  localStorage.setItem(PAPERS_KEY, JSON.stringify(papers));
}

export function getAnnouncements(): Announcement[] {
  const saved = localStorage.getItem(ANNOUNCEMENTS_KEY);
  return saved ? JSON.parse(saved) : defaultAnnouncements;
}

export function saveAnnouncements(announcements: Announcement[]) {
  localStorage.setItem(ANNOUNCEMENTS_KEY, JSON.stringify(announcements));
}
