import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { formatCurrency, formatDate } from './formatters';

export const generateFinancialReportPDF = (reportData) => {
  const { reportInfo, summary, expenseCategories, incomeCategories, transactions } = reportData;
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: 'a4',
  });

  const currency = reportInfo.currency || 'INR';

  // 1. Header Banner
  doc.setFillColor(11, 16, 32); // #0B1020
  doc.rect(0, 0, 595.28, 85, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(241, 245, 249); // #F1F5F9
  doc.text('SpendWise', 40, 42);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(148, 163, 184); // #94A3B8
  doc.text('Take control of your money', 40, 58);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(139, 124, 246); // #8B7CF6
  doc.text('FINANCIAL STATEMENT', 555, 42, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(148, 163, 184);
  doc.text(`Period: ${reportInfo.periodLabel}`, 555, 58, { align: 'right' });

  // 2. Metadata Section
  let currentY = 110;
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('ACCOUNT HOLDER:', 40, currentY);
  doc.setFont('helvetica', 'normal');
  doc.text(`${reportInfo.userName} (${reportInfo.userEmail})`, 160, currentY);

  currentY += 16;
  doc.setFont('helvetica', 'bold');
  doc.text('GENERATED ON:', 40, currentY);
  doc.setFont('helvetica', 'normal');
  doc.text(new Date(reportInfo.generatedAt).toLocaleString(), 160, currentY);

  // 3. Financial Summary Table
  currentY += 24;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text('EXECUTIVE FINANCIAL SUMMARY', 40, currentY);

  const summaryRows = [
    ['Total Income', formatCurrency(summary.totalIncome, currency)],
    ['Total Expenses', formatCurrency(summary.totalExpenses, currency)],
    ['Net Cash Flow / Savings', formatCurrency(summary.netSavings, currency)],
    ['Savings Rate', `${summary.savingsRate}%`],
    ['Total Transactions Recorded', `${summary.transactionCount} records`],
  ];

  autoTable(doc, {
    startY: currentY + 8,
    margin: { left: 40, right: 40 },
    theme: 'striped',
    head: [['Metric', 'Amount / Value']],
    body: summaryRows,
    headStyles: {
      fillColor: [27, 39, 64],
      textColor: [241, 245, 249],
      fontStyle: 'bold',
      fontSize: 9,
    },
    styles: {
      fontSize: 9,
      cellPadding: 5,
    },
    columnStyles: {
      0: { fontStyle: 'bold', cellWidth: 260 },
      1: { halign: 'right', fontStyle: 'bold' },
    },
  });

  // 4. Category Breakdown
  currentY = doc.lastAutoTable.finalY + 25;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text('CATEGORY-WISE EXPENSE BREAKDOWN', 40, currentY);

  const catRows = expenseCategories.map((c) => [
    c.category,
    `${c.count}`,
    `${c.percentage}%`,
    formatCurrency(c.amount, currency),
  ]);

  if (catRows.length === 0) {
    catRows.push(['No expense records', '0', '0%', formatCurrency(0, currency)]);
  }

  autoTable(doc, {
    startY: currentY + 8,
    margin: { left: 40, right: 40 },
    theme: 'grid',
    head: [['Category', 'Transactions', 'Share of Total', 'Total Amount']],
    body: catRows,
    headStyles: {
      fillColor: [27, 39, 64],
      textColor: [241, 245, 249],
      fontStyle: 'bold',
      fontSize: 9,
    },
    styles: {
      fontSize: 9,
      cellPadding: 4,
    },
    columnStyles: {
      0: { fontStyle: 'bold' },
      1: { halign: 'center' },
      2: { halign: 'center' },
      3: { halign: 'right', fontStyle: 'bold' },
    },
  });

  // 5. Itemized Transaction Ledger
  currentY = doc.lastAutoTable.finalY + 25;
  if (currentY > 700) {
    doc.addPage();
    currentY = 40;
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text('ITEMIZED TRANSACTION LEDGER', 40, currentY);

  const txRows = transactions.slice(0, 50).map((t) => [
    formatDate(t.date, 'standard'),
    t.title,
    t.type.toUpperCase(),
    t.category,
    t.type === 'income'
      ? `+${formatCurrency(t.amount, currency)}`
      : `-${formatCurrency(t.amount, currency)}`,
  ]);

  autoTable(doc, {
    startY: currentY + 8,
    margin: { left: 40, right: 40 },
    theme: 'striped',
    head: [['Date', 'Title', 'Type', 'Category', 'Amount']],
    body: txRows,
    headStyles: {
      fillColor: [27, 39, 64],
      textColor: [241, 245, 249],
      fontStyle: 'bold',
      fontSize: 9,
    },
    styles: {
      fontSize: 8.5,
      cellPadding: 4,
    },
    columnStyles: {
      0: { cellWidth: 70 },
      1: { cellWidth: 180 },
      2: { cellWidth: 60, halign: 'center' },
      3: { cellWidth: 90 },
      4: { halign: 'right', fontStyle: 'bold' },
    },
  });

  // Footer on all pages
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(
      `SpendWise Personal Finance Management • Page ${i} of ${pageCount}`,
      297.64,
      820,
      { align: 'center' }
    );
  }

  const safeFileName = `SpendWise_Report_${reportInfo.periodLabel.replace(/[\s/\\:]+/g, '_')}.pdf`;
  doc.save(safeFileName);
};
