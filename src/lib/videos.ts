export interface TutorialVideo {
  id: string;
  title: string;
  subject: string;
  youtubeId: string;
  form: string;
}

export const tutorialVideos: TutorialVideo[] = [
  // Mathematics
  { id: "m1", title: "Introduction to Algebra", subject: "Mathematics", youtubeId: "NybHckSEQBI", form: "Form 1" },
  { id: "m2", title: "Solving Linear Equations", subject: "Mathematics", youtubeId: "GmMX3-nTWbE", form: "Form 1" },
  { id: "m3", title: "Fractions Made Easy", subject: "Mathematics", youtubeId: "n0FZhQ_GkKw", form: "Form 1" },
  { id: "m4", title: "Quadratic Equations", subject: "Mathematics", youtubeId: "IlNAJl36-10", form: "Form 2" },
  { id: "m5", title: "Geometry Basics", subject: "Mathematics", youtubeId: "302eJ3TzJQU", form: "Form 2" },
  { id: "m6", title: "Trigonometry Introduction", subject: "Mathematics", youtubeId: "PUB0TaZ7bhA", form: "Form 3" },
  { id: "m7", title: "Statistics & Probability", subject: "Mathematics", youtubeId: "sxQaBpKfDRk", form: "Form 3" },
  { id: "m8", title: "Simultaneous Equations", subject: "Mathematics", youtubeId: "nok99JOhcjo", form: "Form 2" },
  { id: "m9", title: "Indices and Logarithms", subject: "Mathematics", youtubeId: "VSl_KTiV2L0", form: "Form 3" },
  { id: "m10", title: "Matrices & Transformations", subject: "Mathematics", youtubeId: "XkY2DOUCWMU", form: "Form 4" },
  { id: "m11", title: "Circle Theorems", subject: "Mathematics", youtubeId: "dSLP3fMJdNg", form: "Form 4" },
  { id: "m12", title: "Calculus Introduction", subject: "Mathematics", youtubeId: "WUvTyaaNkzM", form: "Form 4" },

  // Biology
  { id: "b1", title: "Cell Structure & Function", subject: "Biology", youtubeId: "URUJD5NEXC8", form: "Form 1" },
  { id: "b2", title: "Classification of Living Things", subject: "Biology", youtubeId: "SA02un37GFQ", form: "Form 1" },
  { id: "b3", title: "Nutrition in Plants", subject: "Biology", youtubeId: "eo5XndJaz-Y", form: "Form 1" },
  { id: "b4", title: "Human Digestive System", subject: "Biology", youtubeId: "Og5xAdC8EUI", form: "Form 2" },
  { id: "b5", title: "Transport in Plants", subject: "Biology", youtubeId: "5GMLIMtMaPk", form: "Form 2" },
  { id: "b6", title: "Respiration", subject: "Biology", youtubeId: "eJ9Zjc-jdys", form: "Form 2" },
  { id: "b7", title: "Reproduction in Plants", subject: "Biology", youtubeId: "e55WjfFNYqE", form: "Form 3" },
  { id: "b8", title: "Human Reproduction", subject: "Biology", youtubeId: "zkv-_LqTeQA", form: "Form 3" },
  { id: "b9", title: "Genetics & Heredity", subject: "Biology", youtubeId: "CBezq1fFUEA", form: "Form 3" },
  { id: "b10", title: "Ecology & Ecosystems", subject: "Biology", youtubeId: "izRvPaAWgyw", form: "Form 4" },
  { id: "b11", title: "Evolution", subject: "Biology", youtubeId: "GhHOjC4oxh8", form: "Form 4" },
  { id: "b12", title: "Nervous System", subject: "Biology", youtubeId: "x4PPZCLnVkA", form: "Form 4" },

  // Chemistry
  { id: "c1", title: "Introduction to Chemistry", subject: "Chemistry", youtubeId: "bka20Q9TN6M", form: "Form 1" },
  { id: "c2", title: "States of Matter", subject: "Chemistry", youtubeId: "s-KvoVzukHo", form: "Form 1" },
  { id: "c3", title: "Atoms & Elements", subject: "Chemistry", youtubeId: "IFKnq9QM6_A", form: "Form 1" },
  { id: "c4", title: "Chemical Bonding", subject: "Chemistry", youtubeId: "CGA8sRwqIFg", form: "Form 2" },
  { id: "c5", title: "Periodic Table Explained", subject: "Chemistry", youtubeId: "0RRVV4Diomg", form: "Form 2" },
  { id: "c6", title: "Acids, Bases & Salts", subject: "Chemistry", youtubeId: "ANi709MYnWg", form: "Form 2" },
  { id: "c7", title: "Oxidation & Reduction", subject: "Chemistry", youtubeId: "lQ6FBA1HM3s", form: "Form 3" },
  { id: "c8", title: "Electrolysis", subject: "Chemistry", youtubeId: "Jveer7vhjGo", form: "Form 3" },
  { id: "c9", title: "Organic Chemistry Basics", subject: "Chemistry", youtubeId: "bSMx0NS0XfY", form: "Form 3" },
  { id: "c10", title: "Moles & Calculations", subject: "Chemistry", youtubeId: "AsqEkF7hcII", form: "Form 4" },
  { id: "c11", title: "Rates of Reaction", subject: "Chemistry", youtubeId: "OttRV5ykP7A", form: "Form 4" },
  { id: "c12", title: "Metals & Reactivity", subject: "Chemistry", youtubeId: "RnGoj4gMsZY", form: "Form 4" },

  // Physics
  { id: "p1", title: "Measurement & Units", subject: "Physics", youtubeId: "AtjeNMjkVao", form: "Form 1" },
  { id: "p2", title: "Forces & Motion", subject: "Physics", youtubeId: "aAMEoj7gLG0", form: "Form 1" },
  { id: "p3", title: "Energy Types & Conservation", subject: "Physics", youtubeId: "CW0_S5YpYVo", form: "Form 1" },
  { id: "p4", title: "Pressure in Fluids", subject: "Physics", youtubeId: "jHKKTEzcLWY", form: "Form 2" },
  { id: "p5", title: "Light & Reflection", subject: "Physics", youtubeId: "IOYEJWnYhkU", form: "Form 2" },
  { id: "p6", title: "Sound Waves", subject: "Physics", youtubeId: "qV4lR9EWGlY", form: "Form 2" },
  { id: "p7", title: "Electricity Basics", subject: "Physics", youtubeId: "mc979OhitAg", form: "Form 3" },
  { id: "p8", title: "Magnetism", subject: "Physics", youtubeId: "s94suB5uLWw", form: "Form 3" },
  { id: "p9", title: "Waves & Properties", subject: "Physics", youtubeId: "Rbuhdo0AZDU", form: "Form 3" },
  { id: "p10", title: "Nuclear Physics", subject: "Physics", youtubeId: "rcOFV4y5z8c", form: "Form 4" },
  { id: "p11", title: "Electromagnetic Spectrum", subject: "Physics", youtubeId: "7eutept5h0Q", form: "Form 4" },
  { id: "p12", title: "Electronics", subject: "Physics", youtubeId: "7ukDKVHnac4", form: "Form 4" },

  // English
  { id: "e1", title: "Parts of Speech", subject: "English", youtubeId: "SceDmiBEIBo", form: "Form 1" },
  { id: "e2", title: "Tenses Explained", subject: "English", youtubeId: "13MiHl5dMY4", form: "Form 1" },
  { id: "e3", title: "Sentence Structure", subject: "English", youtubeId: "dEoVXgyDQ6w", form: "Form 1" },
  { id: "e4", title: "Essay Writing Skills", subject: "English", youtubeId: "dS-bNHk-pNU", form: "Form 2" },
  { id: "e5", title: "Comprehension Skills", subject: "English", youtubeId: "WwGn7085gZo", form: "Form 2" },
  { id: "e6", title: "Punctuation Rules", subject: "English", youtubeId: "87AIFbQ-Fo4", form: "Form 2" },
  { id: "e7", title: "Summary Writing", subject: "English", youtubeId: "eGWO1ldEhtQ", form: "Form 3" },
  { id: "e8", title: "Literature Analysis", subject: "English", youtubeId: "MSYw502dJNY", form: "Form 3" },
  { id: "e9", title: "Figures of Speech", subject: "English", youtubeId: "2Ic_Fl36IyQ", form: "Form 3" },
  { id: "e10", title: "Report Writing", subject: "English", youtubeId: "SkBKYCOkLfI", form: "Form 4" },
  { id: "e11", title: "Formal Letter Writing", subject: "English", youtubeId: "S3D3tTUhOLI", form: "Form 4" },
  { id: "e12", title: "MSCE English Preparation", subject: "English", youtubeId: "4HvVKH7cXjE", form: "Form 4" },

  // Agriculture
  { id: "a1", title: "Introduction to Agriculture", subject: "Agriculture", youtubeId: "E8Fk5WHO4Jg", form: "Form 1" },
  { id: "a2", title: "Soil Types & Properties", subject: "Agriculture", youtubeId: "uB61rfeeAsM", form: "Form 1" },
  { id: "a3", title: "Crop Production Basics", subject: "Agriculture", youtubeId: "dMjQ3hA9mEA", form: "Form 1" },
  { id: "a4", title: "Animal Husbandry", subject: "Agriculture", youtubeId: "t-hMtBpFk0Q", form: "Form 2" },
  { id: "a5", title: "Irrigation Methods", subject: "Agriculture", youtubeId: "Y1JV0Vy8jFw", form: "Form 2" },
  { id: "a6", title: "Pest & Disease Control", subject: "Agriculture", youtubeId: "F-b9yPgieDQ", form: "Form 2" },
  { id: "a7", title: "Farm Management", subject: "Agriculture", youtubeId: "RTcjLaBXvqY", form: "Form 3" },
  { id: "a8", title: "Soil Conservation", subject: "Agriculture", youtubeId: "im4HVXMGI68", form: "Form 3" },
  { id: "a9", title: "Crop Rotation", subject: "Agriculture", youtubeId: "ZPW3YxigKqM", form: "Form 3" },
  { id: "a10", title: "Agricultural Economics", subject: "Agriculture", youtubeId: "p3VpsBYpaiA", form: "Form 4" },
  { id: "a11", title: "Livestock Production", subject: "Agriculture", youtubeId: "3CcNP0MqlIQ", form: "Form 4" },

  // Geography
  { id: "g1", title: "Map Reading Basics", subject: "Geography", youtubeId: "VVGmSIr-sFE", form: "Form 1" },
  { id: "g2", title: "Weather & Climate", subject: "Geography", youtubeId: "vH298zSCQzY", form: "Form 1" },
  { id: "g3", title: "Earth's Structure", subject: "Geography", youtubeId: "eXiVGEEPQ6c", form: "Form 1" },
  { id: "g4", title: "Rivers & Drainage", subject: "Geography", youtubeId: "6H0hkps4sKU", form: "Form 2" },
  { id: "g5", title: "Population Geography", subject: "Geography", youtubeId: "E8491DEgFmg", form: "Form 2" },
  { id: "g6", title: "Plate Tectonics", subject: "Geography", youtubeId: "kwfNGatxUJI", form: "Form 2" },
  { id: "g7", title: "Settlement Patterns", subject: "Geography", youtubeId: "pjgIpJ--xE0", form: "Form 3" },
  { id: "g8", title: "Agriculture & Land Use", subject: "Geography", youtubeId: "cjOqDhHIMog", form: "Form 3" },
  { id: "g9", title: "Environmental Issues", subject: "Geography", youtubeId: "HBkXarNakdo", form: "Form 3" },
  { id: "g10", title: "Mining & Industry", subject: "Geography", youtubeId: "ASFoazU1EvA", form: "Form 4" },
  { id: "g11", title: "Transport & Trade", subject: "Geography", youtubeId: "7J44bA1AxhA", form: "Form 4" },

  // Computer Studies
  { id: "cs1", title: "What is a Computer?", subject: "Computer Studies", youtubeId: "mCq8-xTH7jA", form: "Form 1" },
  { id: "cs2", title: "Computer Hardware", subject: "Computer Studies", youtubeId: "ctAVC2JwEwI", form: "Form 1" },
  { id: "cs3", title: "Operating Systems", subject: "Computer Studies", youtubeId: "26QPDBe-NB8", form: "Form 1" },
  { id: "cs4", title: "Word Processing", subject: "Computer Studies", youtubeId: "S-nHYzK-BVg", form: "Form 2" },
  { id: "cs5", title: "Spreadsheets Basics", subject: "Computer Studies", youtubeId: "rwbho0CgEAE", form: "Form 2" },
  { id: "cs6", title: "Presentations", subject: "Computer Studies", youtubeId: "TDAnmD1PEDs", form: "Form 2" },
  { id: "cs7", title: "Computer Networks", subject: "Computer Studies", youtubeId: "3QhU9jd03a0", form: "Form 3" },
  { id: "cs8", title: "Databases Introduction", subject: "Computer Studies", youtubeId: "wR0jg0eQsZA", form: "Form 3" },
  { id: "cs9", title: "Desktop Publishing", subject: "Computer Studies", youtubeId: "sMqGFg2ixCk", form: "Form 3" },
  { id: "cs10", title: "Programming Concepts", subject: "Computer Studies", youtubeId: "zOjov-2OZ0E", form: "Form 4" },
  { id: "cs11", title: "Internet & Email", subject: "Computer Studies", youtubeId: "Dxcc6ycZ73M", form: "Form 4" },

  // Business Studies
  { id: "bs1", title: "Introduction to Business", subject: "Business Studies", youtubeId: "FkrFwbGnJOw", form: "Form 1" },
  { id: "bs2", title: "Demand & Supply", subject: "Business Studies", youtubeId: "kIFBaaPJUO0", form: "Form 1" },
  { id: "bs3", title: "Types of Business", subject: "Business Studies", youtubeId: "1xrFjxCZNCY", form: "Form 1" },
  { id: "bs4", title: "Banking & Finance", subject: "Business Studies", youtubeId: "bfpSIc3hFnA", form: "Form 2" },
  { id: "bs5", title: "Marketing Basics", subject: "Business Studies", youtubeId: "5ejHx2sMY-s", form: "Form 2" },
  { id: "bs6", title: "Insurance", subject: "Business Studies", youtubeId: "kYngDkUHZYE", form: "Form 2" },
  { id: "bs7", title: "Accounting Principles", subject: "Business Studies", youtubeId: "yYX4bvQSqbo", form: "Form 3" },
  { id: "bs8", title: "Trade & Commerce", subject: "Business Studies", youtubeId: "BHm6S6ub41E", form: "Form 3" },
  { id: "bs9", title: "Entrepreneurship", subject: "Business Studies", youtubeId: "oux8iOcNNAc", form: "Form 3" },
  { id: "bs10", title: "Business Finance", subject: "Business Studies", youtubeId: "PHe0bXAIuk0", form: "Form 4" },
  { id: "bs11", title: "International Trade", subject: "Business Studies", youtubeId: "geoe-6NBy10", form: "Form 4" },

  // Chichewa
  { id: "ch1", title: "Mawu Oyamba (Introduction)", subject: "Chichewa", youtubeId: "bX6GLiyptuw", form: "Form 1" },
  { id: "ch2", title: "Chilankhulo (Language Skills)", subject: "Chichewa", youtubeId: "eiB-dDmrapk", form: "Form 1" },
  { id: "ch3", title: "Kuwerenga (Reading Skills)", subject: "Chichewa", youtubeId: "dcF9_BSVW0E", form: "Form 1" },
  { id: "ch4", title: "Kulemba (Writing Skills)", subject: "Chichewa", youtubeId: "aeq-Dc0IKjQ", form: "Form 2" },
  { id: "ch5", title: "Ndakatulo (Poetry)", subject: "Chichewa", youtubeId: "THrHHJo9b4c", form: "Form 2" },
  { id: "ch6", title: "Nthano (Stories)", subject: "Chichewa", youtubeId: "3WGNsh_Nw3Y", form: "Form 2" },
  { id: "ch7", title: "Chigamulo (Proverbs)", subject: "Chichewa", youtubeId: "YVyeqJae95w", form: "Form 3" },
  { id: "ch8", title: "Kalembedwe ka Ndime", subject: "Chichewa", youtubeId: "ik5NWuXj8Mw", form: "Form 3" },
  { id: "ch9", title: "Mawu Ofanana (Synonyms)", subject: "Chichewa", youtubeId: "gBJ1bCdsWFo", form: "Form 3" },
  { id: "ch10", title: "MSCE Chichewa Prep", subject: "Chichewa", youtubeId: "z_I5DbfIxPM", form: "Form 4" },

  // Bible Knowledge
  { id: "bk1", title: "Old Testament Overview", subject: "Bible Knowledge", youtubeId: "ALsluAKBZ-c", form: "Form 1" },
  { id: "bk2", title: "Creation & Fall", subject: "Bible Knowledge", youtubeId: "teu7BCZTgDs", form: "Form 1" },
  { id: "bk3", title: "The Patriarchs", subject: "Bible Knowledge", youtubeId: "F4isSyennFo", form: "Form 1" },
  { id: "bk4", title: "Moses & Exodus", subject: "Bible Knowledge", youtubeId: "oNpTha80yyE", form: "Form 2" },
  { id: "bk5", title: "The Prophets", subject: "Bible Knowledge", youtubeId: "edcqUu_BtN0", form: "Form 2" },
  { id: "bk6", title: "Kings of Israel", subject: "Bible Knowledge", youtubeId: "SA-vsfKhUCk", form: "Form 2" },
  { id: "bk7", title: "Life of Jesus", subject: "Bible Knowledge", youtubeId: "7hGD2M8GIXY", form: "Form 3" },
  { id: "bk8", title: "Parables of Jesus", subject: "Bible Knowledge", youtubeId: "XX-aAg3jMyw", form: "Form 3" },
  { id: "bk9", title: "Acts of the Apostles", subject: "Bible Knowledge", youtubeId: "Z-17KxKjefg", form: "Form 3" },
  { id: "bk10", title: "Letters of Paul", subject: "Bible Knowledge", youtubeId: "2houCdQR2bI", form: "Form 4" },
  { id: "bk11", title: "Revelation Overview", subject: "Bible Knowledge", youtubeId: "5nvVVcYD-0w", form: "Form 4" },
];

export const videoSubjects = [
  "All Subjects",
  "Mathematics",
  "Biology",
  "Chemistry",
  "Physics",
  "English",
  "Agriculture",
  "Geography",
  "Computer Studies",
  "Business Studies",
  "Chichewa",
  "Bible Knowledge",
];
