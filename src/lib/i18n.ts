// Shared bilingual English <-> Urdu lookup helpers for domain terms, enums, boards, grades, and subjects.
// Stored Firestore values remain canonical English strings; only UI display labels are translated.

const BOARD_URDU: Record<string, string> = {
  'Sindh Board': 'سندھ بورڈ',
  'Federal Board': 'فیڈرل بورڈ',
  'Punjab Board': 'پنجاب بورڈ',
  'O & A Level': 'او اور اے لیول',
  'Aga Khan University': 'آغا خان یونیورسٹی',
  'Competitive Exams': 'مقابلے کے امتحانات',
};

const BOARD_SUBTITLE_URDU: Record<string, string> = {
  'Sindh Board': 'کراچی، حیدرآباد، سکھر، لاڑکانہ اور میرپورخاص بورڈز',
  'Federal Board': 'اسلام آباد اور اوورسیز SLO پر مبنی قومی نصاب',
  'Punjab Board': 'لاہور، راولپنڈی، ملتان، فیصل آباد اور گوجرانوالہ',
  'O & A Level': 'کیمبرج انٹرنیشنل GCE او لیول، AS اور A2 نصاب',
  'Aga Khan University': 'آغا خان یونیورسٹی ایگزامینیشن بورڈ اور میڈیکل تیاری',
  'Competitive Exams': 'FPSC، PPSC، NTS، CSS، PMS اور وفاقی بھرتی ٹیسٹ',
};

const SUBJECT_URDU: Record<string, string> = {
  Physics: 'فزکس',
  Chemistry: 'کیمسٹری',
  Biology: 'بائیولوجی',
  Mathematics: 'ریاضی',
  'Computer Science': 'کمپیوٹر سائنس',
  English: 'انگریزی',
  'Pakistan Studies': 'مطالعہ پاکستان',
  'Islamic Studies': 'اسلامیات',
  Economics: 'معاشیات',
  Accounting: 'اکاؤنٹنگ',
  'General Knowledge': 'جنرل نالج',
  'Current Affairs': 'حالاتِ حاضرہ',
  'Everyday Science': 'روزمرہ سائنس',
  Urdu: 'اردو',
};

const GRADE_URDU: Record<string, string> = {
  'Grade 9': 'جماعت نہم (Grade 9)',
  'Grade 10': 'جماعت دہم (Grade 10)',
  'Grade 11': 'جماعت یازدہم (Grade 11)',
  'Grade 12': 'جماعت دوازدہم (Grade 12)',
  'O-Level': 'او لیول',
  'AS-Level': 'AS لیول',
  'A2-Level': 'A2 لیول',
  'AS & A Level': 'AS اور A لیول',
  IGCSE: 'IGCSE',
  'O Level': 'او لیول (O Level)',
  'Pre U': 'پری یو (Pre U)',
  General: 'عمومی / مسابقتی',
};

const ROLE_URDU: Record<string, string> = {
  student: 'طالب علم',
  teacher: 'استاد / ٹیچر',
  parent: 'والدین',
  admin: 'ایڈمن',
};

const STATUS_URDU: Record<string, string> = {
  approved: 'منظور شدہ',
  pending: 'زیر التواء',
  hold: 'روکا ہوا',
};

const DIFFICULTY_URDU: Record<string, string> = {
  Easy: 'آسان',
  Medium: 'درمیانہ',
  Hard: 'مشکل',
};

const QUESTION_LANG_URDU: Record<string, string> = {
  English: 'انگریزی',
  Urdu: 'اردو',
  Bilingual: 'دو لسانی (انگریزی و اردو)',
};

const PAPER_TYPE_URDU: Record<string, string> = {
  'Past Paper': 'پرانا پرچہ',
  'Model Paper': 'ماڈل پیپر',
  'Guess Paper': 'گیس پیپر',
  'Syllabus Guide': 'نصاب گائیڈ',
};

const PAPER_CATEGORY_URDU: Record<string, string> = {
  'Standard / Board Papers': 'معیاری / بورڈ پیپرز',
  'Yearly Past Papers - Free': 'سالانہ پرانے پرچے - مفت',
  'Yearly Compiled Past Papers': 'سالانہ مرتب شدہ پرانے پرچے',
};

const RESOURCE_TYPE_URDU: Record<string, string> = {
  Notes: 'نوٹس',
  'Study Guide': 'اسٹڈی گائیڈ',
  'Formula Sheet': 'فارمولا شیٹ',
  'Past Paper': 'پرانا پرچہ',
};

const BLOG_CATEGORY_URDU: Record<string, string> = {
  'Study Guide': 'اسٹڈی گائیڈ',
  'Exam Alert': 'امتحانی الرٹ',
  'Syllabus Update': 'نصاب اپڈیٹ',
  'Success Tips': 'کامیابی کے نکات',
};

export function trBoard(board: string, isUrdu: boolean): string {
  return isUrdu ? BOARD_URDU[board] || board : board;
}

export function trBoardSub(board: string, fallback: string, isUrdu: boolean): string {
  return isUrdu ? BOARD_SUBTITLE_URDU[board] || fallback : fallback;
}

export function trSubject(subject: string, isUrdu: boolean): string {
  return isUrdu ? SUBJECT_URDU[subject] || subject : subject;
}

export function trGrade(grade: string, isUrdu: boolean): string {
  return isUrdu ? GRADE_URDU[grade] || grade : grade;
}

export function trRole(role: string, isUrdu: boolean): string {
  return isUrdu ? ROLE_URDU[role] || role : role;
}

export function trStatus(status: string, isUrdu: boolean): string {
  return isUrdu ? STATUS_URDU[status] || status : status;
}

export function trDifficulty(difficulty: string, isUrdu: boolean): string {
  return isUrdu ? DIFFICULTY_URDU[difficulty] || difficulty : difficulty;
}

export function trQuestionLang(language: string, isUrdu: boolean): string {
  return isUrdu ? QUESTION_LANG_URDU[language] || language : language;
}

export function trPaperType(paperType: string, isUrdu: boolean): string {
  return isUrdu ? PAPER_TYPE_URDU[paperType] || paperType : paperType;
}

export function trPaperCategory(paperCategory: string, isUrdu: boolean): string {
  return isUrdu ? PAPER_CATEGORY_URDU[paperCategory] || paperCategory : paperCategory;
}

export function trResourceType(resourceType: string, isUrdu: boolean): string {
  return isUrdu ? RESOURCE_TYPE_URDU[resourceType] || resourceType : resourceType;
}

export function trBlogCategory(category: string, isUrdu: boolean): string {
  return isUrdu ? BLOG_CATEGORY_URDU[category] || category : category;
}
