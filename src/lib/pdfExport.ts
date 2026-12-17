import { jsPDF } from 'jspdf';
import type { ClassPaper, QuizAttempt } from '../types';

function addHeader(doc: jsPDF, title: string, subtitle: string) {
  doc.setFillColor(255, 106, 61);
  doc.rect(0, 0, 210, 28, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('BrainBuzzPakistan Academic Platform', 14, 13);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(subtitle, 14, 21);

  doc.setTextColor(29, 36, 51);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text(title, 14, 40);
}

export function exportAttemptReportPdf(attempt: QuizAttempt) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  addHeader(doc, attempt.title, 'Official Automated Assessment & Explanation Report');

  let y = 49;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(80, 90, 110);

  const metaLines = [
    `Student: ${attempt.studentName}${attempt.studentEmail ? ` (${attempt.studentEmail})` : ''}`,
    `Board & Grade: ${attempt.board} · ${attempt.grade} · Subject: ${attempt.subject}`,
    `Score: ${attempt.teacherReviewed ? attempt.teacherMarks : attempt.autoScore} / ${attempt.maxScore} (${attempt.percentage}%)   |   Correct: ${attempt.correctCount}/${attempt.totalQuestions}   |   Time: ${attempt.durationSeconds}s`,
    `Status: ${attempt.teacherReviewed ? `Reviewed by ${attempt.gradedByName || 'Teacher'}` : 'Auto-Graded'}`,
  ];

  metaLines.forEach((line) => {
    doc.text(line, 14, y);
    y += 6;
  });

  if (attempt.teacherFeedback) {
    y += 2;
    doc.setFillColor(255, 244, 232);
    const fbLines = doc.splitTextToSize(`Teacher Remarks: ${attempt.teacherFeedback}`, 176);
    doc.rect(14, y - 4, 182, fbLines.length * 5 + 6, 'F');
    doc.setTextColor(29, 36, 51);
    doc.setFont('helvetica', 'bold');
    doc.text(fbLines, 17, y + 1);
    y += fbLines.length * 5 + 8;
  }

  y += 4;
  doc.setDrawColor(230, 215, 195);
  doc.line(14, y, 196, y);
  y += 8;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(29, 36, 51);
  doc.text('Question-by-Question Review & Explanations', 14, y);
  y += 8;

  attempt.items.forEach((item, idx) => {
    if (y > 260) {
      doc.addPage();
      y = 20;
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(29, 36, 51);
    const qLines = doc.splitTextToSize(`${idx + 1}. [${item.subject}] ${item.questionText}`, 180);
    doc.text(qLines, 14, y);
    y += qLines.length * 5 + 2;

    const selectedTexts = item.selectedIndices.map((i) => item.options[i]?.text).filter(Boolean);
    const correctTexts = item.correctIndices.map((i) => item.options[i]?.text).filter(Boolean);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(item.isCorrect ? 22 : 200, item.isCorrect ? 140 : 30, item.isCorrect ? 74 : 60);
    const ansLine = doc.splitTextToSize(
      `Your Answer: ${selectedTexts.length ? selectedTexts.join(', ') : 'Not answered'}  (${item.marksAwarded}/${item.maxMarks} marks)`,
      178
    );
    doc.text(ansLine, 16, y);
    y += ansLine.length * 4.5 + 1;

    doc.setTextColor(22, 130, 74);
    const corrLine = doc.splitTextToSize(`Correct Answer: ${correctTexts.join(', ')}`, 178);
    doc.text(corrLine, 16, y);
    y += corrLine.length * 4.5 + 1;

    if (item.explanation) {
      doc.setTextColor(90, 100, 120);
      const expLine = doc.splitTextToSize(`Explanation: ${item.explanation}`, 178);
      doc.text(expLine, 16, y);
      y += expLine.length * 4.5 + 2;
    }

    y += 4;
  });

  const safeTitle = attempt.title.replace(/[^a-zA-Z0-9_-]+/g, '_').slice(0, 40);
  doc.save(`BrainBuzzPakistan_Report_${safeTitle}.pdf`);
}

export function exportAnalyticsSummaryPdf(
  studentName: string,
  board: string,
  grade: string,
  attempts: QuizAttempt[]
) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  addHeader(doc, `Performance Analytics — ${studentName}`, `Board: ${board} · Grade: ${grade}`);

  const totalTests = attempts.length;
  const avgPct = totalTests ? Math.round(attempts.reduce((s, a) => s + a.percentage, 0) / totalTests) : 0;
  const bestPct = totalTests ? Math.max(...attempts.map((a) => a.percentage)) : 0;
  const totalCorrect = attempts.reduce((s, a) => s + a.correctCount, 0);
  const totalQ = attempts.reduce((s, a) => s + a.totalQuestions, 0);

  let y = 50;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  doc.setTextColor(29, 36, 51);
  doc.text(`Total Assessments Taken: ${totalTests}`, 14, y);
  doc.text(`Average Score: ${avgPct}%`, 80, y);
  doc.text(`Best Score: ${bestPct}%`, 135, y);
  y += 7;
  doc.text(`Overall Accuracy: ${totalCorrect} / ${totalQ} questions answered correctly`, 14, y);
  y += 12;

  // Subject breakdown
  const subjectStats = new Map<string, { attempts: number; sumPct: number }>();
  attempts.forEach((a) => {
    const prev = subjectStats.get(a.subject) || { attempts: 0, sumPct: 0 };
    subjectStats.set(a.subject, { attempts: prev.attempts + 1, sumPct: prev.sumPct + a.percentage });
  });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Subject Mastery Breakdown', 14, y);
  y += 7;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);

  subjectStats.forEach((stat, subject) => {
    if (y > 270) {
      doc.addPage();
      y = 20;
    }
    const avg = Math.round(stat.sumPct / stat.attempts);
    doc.text(`${subject}: ${avg}% average across ${stat.attempts} test(s)`, 16, y);
    y += 6;
  });

  y += 6;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Recent Assessment History', 14, y);
  y += 8;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);

  attempts.slice(0, 25).forEach((a, i) => {
    if (y > 270) {
      doc.addPage();
      y = 20;
    }
    const line = `${i + 1}. ${a.title} (${a.board} · ${a.subject}) — ${a.percentage}% (${a.teacherReviewed ? `${a.teacherMarks}/${a.maxScore} Teacher Graded` : `${a.autoScore}/${a.maxScore} Auto`})`;
    const wrapped = doc.splitTextToSize(line, 180);
    doc.text(wrapped, 14, y);
    y += wrapped.length * 5 + 2;
  });

  doc.save(`BrainBuzzPakistan_Analytics_${studentName.replace(/[^a-zA-Z0-9_-]+/g, '_')}.pdf`);
}

export function exportClassPaperPdf(paper: ClassPaper) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  addHeader(doc, paper.title, `${paper.board} · ${paper.grade} · ${paper.subject} (${paper.year})`);

  let y = 49;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(80, 90, 110);
  doc.text(
    `Paper Type: ${paper.paperType}   |   Duration: ${paper.durationMinutes} mins   |   Total Marks: ${paper.totalMarks}`,
    14,
    y
  );
  y += 6;
  doc.setDrawColor(230, 215, 195);
  doc.line(14, y, 196, y);
  y += 9;

  paper.sections.forEach((sec) => {
    if (y > 255) {
      doc.addPage();
      y = 20;
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(255, 106, 61);
    const hLines = doc.splitTextToSize(sec.heading, 180);
    doc.text(hLines, 14, y);
    y += hLines.length * 5.5 + 1;

    if (sec.instructions) {
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(9.5);
      doc.setTextColor(100, 110, 130);
      const iLines = doc.splitTextToSize(sec.instructions, 180);
      doc.text(iLines, 14, y);
      y += iLines.length * 4.5 + 3;
    }

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(29, 36, 51);
    sec.items.forEach((item) => {
      if (y > 268) {
        doc.addPage();
        y = 20;
      }
      const itemLines = doc.splitTextToSize(item, 176);
      doc.text(itemLines, 16, y);
      y += itemLines.length * 5 + 3;
    });
    y += 4;
  });

  const safeName = paper.title.replace(/[^a-zA-Z0-9_-]+/g, '_').slice(0, 45);
  doc.save(`${safeName}.pdf`);
}

export interface AdminReportExportPayload {
  title: string;
  subtitle: string;
  summaryLines: string[];
  columns: string[];
  rows: string[][];
  fileNameBase: string;
}

export function exportAdminReportPdf(payload: AdminReportExportPayload) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  doc.setFillColor(255, 106, 61);
  doc.rect(0, 0, 297, 26, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.text('BrainBuzzPakistan — Official Admin Report', 14, 12);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(payload.subtitle, 14, 20);

  doc.setTextColor(29, 36, 51);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(payload.title, 14, 36);

  let y = 43;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(70, 80, 100);
  payload.summaryLines.forEach((line) => {
    doc.text(line, 14, y);
    y += 5.2;
  });

  y += 3;
  doc.setDrawColor(225, 215, 200);
  doc.line(14, y, 283, y);
  y += 6;

  const usableWidth = 269;
  const colCount = Math.max(1, payload.columns.length);
  const colWidth = usableWidth / colCount;

  const drawTableHeader = () => {
    doc.setFillColor(244, 245, 248);
    doc.rect(14, y - 4, usableWidth, 7, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(29, 36, 51);
    payload.columns.forEach((col, i) => {
      doc.text(String(col).slice(0, 24), 15 + i * colWidth, y + 0.5);
    });
    y += 7;
  };

  drawTableHeader();

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);

  payload.rows.forEach((row, rIdx) => {
    if (y > 190) {
      doc.addPage();
      y = 18;
      drawTableHeader();
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.2);
    }
    if (rIdx % 2 === 1) {
      doc.setFillColor(250, 250, 252);
      doc.rect(14, y - 3.8, usableWidth, 6, 'F');
    }
    doc.setTextColor(35, 42, 58);
    row.forEach((cell, i) => {
      const safeCell = String(cell || '—').slice(0, 28);
      doc.text(safeCell, 15 + i * colWidth, y);
    });
    y += 6;
  });

  const safeBase = payload.fileNameBase.replace(/[^a-zA-Z0-9_-]+/g, '_').slice(0, 50);
  doc.save(`${safeBase}.pdf`);
}

export function exportAdminReportCsv(payload: AdminReportExportPayload) {
  const escapeCsv = (val: string) => {
    const str = String(val ?? '');
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const lines = [
    payload.columns.map(escapeCsv).join(','),
    ...payload.rows.map((row) => row.map(escapeCsv).join(',')),
  ];

  const blob = new Blob([`\uFEFF${lines.join('\r\n')}`], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const safeBase = payload.fileNameBase.replace(/[^a-zA-Z0-9_-]+/g, '_').slice(0, 50);
  link.href = url;
  link.setAttribute('download', `${safeBase}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

