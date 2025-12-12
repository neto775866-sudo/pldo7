import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { WorkSession } from '../types';

// Helper to format currency
const formatCurrency = (val: number) => {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
};

// Helper to format seconds to HH:MM:SS
const formatDuration = (seconds: number) => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
};

export const generateWeeklyReport = (
  username: string,
  startDate: string,
  endDate: string,
  sessions: WorkSession[],
  totalEarned: number,
  weeklyCost: number
) => {
  const doc = new jsPDF();

  // Header - Spain Colors
  doc.setFillColor(198, 40, 40); // Spain Red
  doc.rect(0, 0, 210, 20, 'F');
  doc.setFillColor(255, 193, 7); // Spain Yellow
  doc.rect(0, 20, 210, 5, 'F');

  // Title
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.text('Relatório Semanal - ESPANHA', 105, 13, { align: 'center' });

  // User Info
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(12);
  doc.text(`Usuário: ${username}`, 14, 40);
  doc.text(`Período: ${new Date(startDate).toLocaleDateString('pt-BR')} a ${new Date(endDate).toLocaleDateString('pt-BR')}`, 14, 48);
  doc.text(`Gerado em: ${new Date().toLocaleString('pt-BR')}`, 14, 56);

  // Summary Box
  doc.setDrawColor(198, 40, 40);
  doc.setLineWidth(1);
  doc.rect(14, 65, 180, 30);
  
  doc.setFontSize(14);
  doc.setTextColor(198, 40, 40);
  doc.text('Resumo Financeiro', 20, 75);
  
  doc.setFontSize(12);
  doc.setTextColor(0, 0, 0);
  doc.text(`Faturamento Bruto: ${formatCurrency(totalEarned)}`, 20, 85);
  doc.text(`Custo Semanal: ${formatCurrency(weeklyCost)}`, 100, 85);
  
  const profit = totalEarned - weeklyCost;
  doc.setFont(undefined, 'bold');
  if (profit >= 0) {
    doc.setTextColor(0, 128, 0); // Green
  } else {
    doc.setTextColor(198, 40, 40); // Red
  }
  doc.text(`Lucro Líquido: ${formatCurrency(profit)}`, 20, 92);
  doc.setFont(undefined, 'normal');

  // Table Data Preparation
  const tableData = sessions.map(s => [
    new Date(s.date).toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: '2-digit' }),
    new Date(s.startTime).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    new Date(s.endTime).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    formatDuration(s.durationSeconds),
    formatCurrency(s.amountEarned)
  ]);

  // Generate Table
  autoTable(doc, {
    startY: 110,
    head: [['Data', 'Início', 'Fim', 'Duração', 'Valor (R$)']],
    body: tableData,
    theme: 'grid',
    headStyles: { fillColor: [198, 40, 40], textColor: [255, 255, 255] }, // Red header
    alternateRowStyles: { fillColor: [255, 248, 225] }, // Light yellow alternating
  });

  // Footer
  const pageHeight = doc.internal.pageSize.height;
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text('Olé! Sistema ESPANHA - Gestão Financeira.', 105, pageHeight - 10, { align: 'center' });

  doc.save(`relatorio_espanha_${startDate}.pdf`);
};