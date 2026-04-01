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
  { id: "1", title: "Agriculture Form 3 (Kayembe)", author: "Kayembe", category: "Agriculture", form: "Form 3", available: true, cover: "🌾", fileUrl: "/books/agriculture_form_3_kayembe.pdf" },
  { id: "2", title: "Agricultural Book 3", author: "Various", category: "Agriculture", form: "Form 3", available: true, cover: "🌾", fileUrl: "/books/Agricultural_book3_v2.pdf" },
  { id: "3", title: "Agriculture Form 3 (Kayembe) Vol.2", author: "Kayembe", category: "Agriculture", form: "Form 3", available: true, cover: "🌾", fileUrl: "/books/agriculture_form_3_kayembe_v2.pdf" },
  { id: "4", title: "Arise in Mathematics Book 3", author: "Various", category: "Mathematics", form: "Form 3", available: true, cover: "📘", fileUrl: "/books/Arise_in_Mathematics_Students_Book_3.pdf" },
  { id: "5", title: "Excel Biology Form 4", author: "Various", category: "Science", form: "Form 4", available: true, cover: "🧬", fileUrl: "/books/EXCEL_BIO4.pdf" },
  { id: "6", title: "Complete MSCE English Grammar", author: "Wongani Chipeta", category: "English", form: "Form 4", available: true, cover: "📗", fileUrl: "/books/COMPLETE_MSCE_ENGLISH_GRAMMAR.pdf" },
  { id: "7", title: "Tizame M'Chichewa", author: "Various", category: "Chichewa", form: "Form 3", available: true, cover: "📕", fileUrl: "/books/Tizame_m_chichewa.pdf" },
  { id: "8", title: "Chichewa Galamala", author: "Various", category: "Chichewa", form: "Form 4", available: true, cover: "📕", fileUrl: "/books/CHICHEWA_GALAMALA.pdf" },
  { id: "9", title: "Agriculture Form 1", author: "Various", category: "Agriculture", form: "Form 1", available: true, cover: "🌾", fileUrl: "/books/agriculture_form_1.pdf" },
  { id: "10", title: "Physics (Kudinkula Mwapaizy Wizy)", author: "Various", category: "Physics", form: "Form 3", available: true, cover: "⚛️", fileUrl: "/books/physics_Kudinkula_mwapaizy_wizy.pdf" },
  { id: "11", title: "Bible Knowledge Form 1 Notes", author: "Various", category: "Bible Knowledge", form: "Form 1", available: true, cover: "📖", fileUrl: "/books/BK_FORM_1_NOTES.pdf" },
  { id: "12", title: "Bible Knowledge Form 1", author: "Various", category: "Bible Knowledge", form: "Form 1", available: true, cover: "📖", fileUrl: "/books/BK_FORM_1_015434.pdf" },
  { id: "13", title: "Bible Knowledge Form 1 (Revised 2022)", author: "Various", category: "Bible Knowledge", form: "Form 1", available: true, cover: "📖", fileUrl: "/books/REVISED_2022_F1_BK.pdf" },
  { id: "14", title: "JCE Bible Knowledge Form 2", author: "Various", category: "Bible Knowledge", form: "Form 2", available: true, cover: "📖", fileUrl: "/books/J_C_E_BK_FORM_2.pdf" },
  { id: "15", title: "Bible Knowledge for MSCE", author: "Various", category: "Bible Knowledge", form: "Form 4", available: true, cover: "📖", fileUrl: "/books/BIBLE_KNOWLEDGE_FOR_MSCE.pdf" },
  { id: "16", title: "Bible Knowledge Form 3 Term 3", author: "Various", category: "Bible Knowledge", form: "Form 3", available: true, cover: "📖", fileUrl: "/books/BK_FORM_3_TERM_THREE_1.pdf" },
  { id: "17", title: "JC Biology Form 1", author: "Various", category: "Biology", form: "Form 1", available: true, cover: "🧬", fileUrl: "/books/JC_BIOLOGY_FORM_1.pdf" },
  { id: "18", title: "JC Biology Form 2", author: "Various", category: "Biology", form: "Form 2", available: true, cover: "🧬", fileUrl: "/books/JC_BIOLOGY_FORM_2.pdf" },
  { id: "19", title: "MSCE Biology Form 3", author: "Various", category: "Biology", form: "Form 3", available: true, cover: "🧬", fileUrl: "/books/MSCE_BIOLOGY_FORM_3.pdf" },
  { id: "20", title: "MSCE Biology Form 4", author: "Various", category: "Biology", form: "Form 4", available: true, cover: "🧬", fileUrl: "/books/MSCE_BIOLOGY_FORM_4.pdf" },
  { id: "21", title: "Business Studies JCE", author: "Various", category: "Business Studies", form: "Form 2", available: true, cover: "💼", fileUrl: "/books/BUSINESS_STUDIES_JCE.pdf" },
  { id: "22", title: "Business Studies MSCE", author: "Various", category: "Business Studies", form: "Form 4", available: true, cover: "💼", fileUrl: "/books/BUSINESS_STUDIES_MSCE.pdf" },
  { id: "23", title: "JC Chemistry Form 1", author: "Various", category: "Chemistry", form: "Form 1", available: true, cover: "🧪", fileUrl: "/books/JC_CHEMISTRY_FORM_1.pdf" },
  { id: "24", title: "JC Chemistry Form 2", author: "Various", category: "Chemistry", form: "Form 2", available: true, cover: "🧪", fileUrl: "/books/JC_CHEMISTRY_FORM_2.pdf" },
  { id: "25", title: "MSCE Chemistry Form 3", author: "Various", category: "Chemistry", form: "Form 3", available: true, cover: "🧪", fileUrl: "/books/MSCE_CHEMISTRY_FORM_3.pdf" },
  { id: "26", title: "MSCE Chemistry Form 4", author: "Various", category: "Chemistry", form: "Form 4", available: true, cover: "🧪", fileUrl: "/books/MSCE_CHEMISTRY_FORM_4.pdf" },
  { id: "27", title: "JC Chichewa Form 1", author: "Various", category: "Chichewa", form: "Form 1", available: true, cover: "📕", fileUrl: "/books/JC_CHICHEWA_FORM_1.pdf" },
  { id: "28", title: "JC Chichewa Form 2", author: "Various", category: "Chichewa", form: "Form 2", available: true, cover: "📕", fileUrl: "/books/JC_CHICHEWA_FORM_2.pdf" },
  { id: "29", title: "MSCE Chichewa Form 3", author: "Various", category: "Chichewa", form: "Form 3", available: true, cover: "📕", fileUrl: "/books/MSCE_CHICHEWA_FORM_3.pdf" },
  { id: "30", title: "MSCE Chichewa Form 3 Vol.2", author: "Various", category: "Chichewa", form: "Form 3", available: true, cover: "📕", fileUrl: "/books/MSCE_CHICHEWA_FORM_3_v2.pdf" },
  { id: "31", title: "Introduction to Computers", author: "Various", category: "Computer Studies", form: "Form 1", available: true, cover: "💻", fileUrl: "/books/INTRODUCTION_TO_COMPUTERS.pdf" },
  { id: "32", title: "Computer Hardware Part 1", author: "Various", category: "Computer Studies", form: "Form 1", available: true, cover: "💻", fileUrl: "/books/COMPUTER_HARDWARE_1.pdf" },
  { id: "33", title: "Computer Hardware Part 2", author: "Various", category: "Computer Studies", form: "Form 1", available: true, cover: "💻", fileUrl: "/books/COMPUTER_HARDWARE_2.pdf" },
  { id: "34", title: "Computer Software", author: "Various", category: "Computer Studies", form: "Form 1", available: true, cover: "💻", fileUrl: "/books/COMPUTER_SOFTWARE.pdf" },
  { id: "35", title: "Management of Computers", author: "Various", category: "Computer Studies", form: "Form 1", available: true, cover: "💻", fileUrl: "/books/MANAGEMENT_OF_COMPUTERS.pdf" },
  { id: "36", title: "Safe Use of Computers", author: "Various", category: "Computer Studies", form: "Form 1", available: true, cover: "💻", fileUrl: "/books/SAFE_USE_OF_COMPUTERS.pdf" },
  { id: "37", title: "Word Processing", author: "Various", category: "Computer Studies", form: "Form 2", available: true, cover: "💻", fileUrl: "/books/WORD_PROCESSING.pdf" },
  { id: "38", title: "Presentation Software", author: "Various", category: "Computer Studies", form: "Form 2", available: true, cover: "💻", fileUrl: "/books/PRESENTATION_SOFTWARE.pdf" },
  { id: "39", title: "Computers and Their Use", author: "Various", category: "Computer Studies", form: "Form 2", available: true, cover: "💻", fileUrl: "/books/COMPUTERS_AND_THEIR_USE.pdf" },
  { id: "40", title: "Computer and the Society", author: "Various", category: "Computer Studies", form: "Form 3", available: true, cover: "💻", fileUrl: "/books/COMPUTER_AND_THE_SOCIETY.pdf" },
  { id: "41", title: "Assembling a Computer", author: "Various", category: "Computer Studies", form: "Form 3", available: true, cover: "💻", fileUrl: "/books/ASSEMBLING_A_COMPUTER.pdf" },
  { id: "42", title: "MS Publisher", author: "Various", category: "Computer Studies", form: "Form 3", available: true, cover: "💻", fileUrl: "/books/Ms_Publisher.pdf" },
  { id: "43", title: "Programming Fundamentals", author: "Various", category: "Computer Studies", form: "Form 4", available: true, cover: "💻", fileUrl: "/books/PROGRAMMING_FUNDAMENTALS.pdf" },
  { id: "44", title: "Software Installation", author: "Various", category: "Computer Studies", form: "Form 4", available: true, cover: "💻", fileUrl: "/books/SOFTWARE_INSTALLATION.pdf" },
  { id: "45", title: "Troubleshooting Computer Hardware", author: "Various", category: "Computer Studies", form: "Form 4", available: true, cover: "💻", fileUrl: "/books/TROUBLESHOOTING_COMPUTER_HARDWARE.pdf" },
  { id: "46", title: "Using Desktop Publisher 2007", author: "Various", category: "Computer Studies", form: "Form 3", available: true, cover: "💻", fileUrl: "/books/USING_DESKTOP_PUBLISHER_2007.pdf" },
  { id: "47", title: "Microsoft Excel 2013 in Brief", author: "Various", category: "Computer Studies", form: "Form 3", available: true, cover: "💻", fileUrl: "/books/MICROSOFT_EXCEL_2013_in_Brief.pdf" },
  { id: "48", title: "Network Applications", author: "Various", category: "Computer Studies", form: "Form 4", available: true, cover: "💻", fileUrl: "/books/NETWORK_APPLICATIONS.pdf" },
  { id: "49", title: "Using Database", author: "Various", category: "Computer Studies", form: "Form 3", available: true, cover: "💻", fileUrl: "/books/USING_DATABASE.pdf" },
  { id: "50", title: "Using Microsoft Excel 2007", author: "Various", category: "Computer Studies", form: "Form 2", available: true, cover: "💻", fileUrl: "/books/USING_MICROSOFT_EXCEL_2007.pdf" },
  { id: "51", title: "MSCE English Literature", author: "Various", category: "English", form: "Form 4", available: true, cover: "📗", fileUrl: "/books/MSCE_ENGLISH_LITERATURE.pdf" },
  { id: "52", title: "MSCE English Grammar", author: "Various", category: "English", form: "Form 4", available: true, cover: "📗", fileUrl: "/books/MSCE_ENGLISH_GRAMMAR.pdf" },
  { id: "53", title: "JC English Literature", author: "Various", category: "English", form: "Form 2", available: true, cover: "📗", fileUrl: "/books/JC_ENGLISH_LITERATURE.pdf" },
  { id: "54", title: "JC English Grammar Form 1 & 2", author: "Various", category: "English", form: "Form 1", available: true, cover: "📗", fileUrl: "/books/JC_ENGLISH_GRAMMAR_FORM_1_2.pdf" },
  { id: "55", title: "MSCE Geography Form 4", author: "Various", category: "Geography", form: "Form 4", available: true, cover: "🌍", fileUrl: "/books/MSCE_GEOGRAPHY_FORM_4.pdf" },
  { id: "56", title: "MSCE Geography Form 3", author: "Various", category: "Geography", form: "Form 3", available: true, cover: "🌍", fileUrl: "/books/MSCE_GEOGRAPHY_FORM_3.pdf" },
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
