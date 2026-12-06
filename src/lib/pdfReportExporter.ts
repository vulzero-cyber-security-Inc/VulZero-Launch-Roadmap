import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  ASSETS,
  CRITICAL_DEPENDENCIES,
  RISKS,
  type LaunchMilestone,
} from '../data/roadmapData';
import { computeProjectHealthMetrics } from './projectHealth';

interface LoadedImage {
  dataUrl: string;
  width: number;
  height: number;
}

const COLORS = {
  obsidian: [12, 13, 15] as [number, number, number],
  charcoal: [28, 32, 40] as [number, number, number],
  slate: [71, 85, 105] as [number, number, number],
  muted: [113, 123, 138] as [number, number, number],
  border: [226, 232, 240] as [number, number, number],
  surface: [248, 250, 252] as [number, number, number],
  white: [255, 255, 255] as [number, number, number],
  amber: [245, 158, 11] as [number, number, number],
  amberDark: [180, 83, 9] as [number, number, number],
  emerald: [5, 150, 105] as [number, number, number],
  crimson: [220, 38, 38] as [number, number, number],
  silver: [244, 246, 248] as [number, number, number],
};

async function loadImageAsDataUrl(url: string): Promise<LoadedImage | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const blob = await res.blob();
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
    const dims = await new Promise<{ width: number; height: number }>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve({ width: img.naturalWidth || 200, height: img.naturalHeight || 56 });
      img.onerror = reject;
      img.src = dataUrl;
    });
    return { dataUrl, ...dims };
  } catch {
    return null;
  }
}

function getLastTableY(doc: jsPDF, fallback: number): number {
  const internal = doc as jsPDF & { lastAutoTable?: { finalY?: number } };
  return internal.lastAutoTable?.finalY ?? fallback;
}

function drawSectionHeading(doc: jsPDF, title: string, subtitle: string, y: number): number {
  const margin = 14;
  doc.setFillColor(...COLORS.amber);
  doc.rect(margin, y - 3.5, 2.2, 5, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(...COLORS.obsidian);
  doc.text(title, margin + 5, y);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...COLORS.muted);
  doc.text(subtitle, margin + 5, y + 4.5);

  return y + 9.5;
}

function drawRiskMatrixChart(doc: jsPDF, startY: number): number {
  const margin = 14;
  const pageWidth = doc.internal.pageSize.getWidth();
  const boxW = pageWidth - margin * 2;
  const boxH = 74;

  // Outer card frame
  doc.setFillColor(...COLORS.surface);
  doc.setDrawColor(...COLORS.border);
  doc.setLineWidth(0.35);
  doc.roundedRect(margin, startY, boxW, boxH, 3, 3, 'FD');

  const plotX = margin + 18;
  const plotY = startY + 9;
  const plotW = boxW - 26;
  const plotH = boxH - 22;

  // 4 Quadrant background tints (x=50%, y=60% threshold)
  const midX = plotX + plotW * 0.5;
  const midY = plotY + plotH * 0.4; // y=60 when scale is 0..100 (top=100)

  // Bottom-Left: Low
  doc.setFillColor(241, 245, 249);
  doc.rect(plotX, midY, midX - plotX, plotY + plotH - midY, 'F');
  // Bottom-Right: Watch
  doc.setFillColor(254, 249, 235);
  doc.rect(midX, midY, plotX + plotW - midX, plotY + plotH - midY, 'F');
  // Top-Left: High Impact
  doc.setFillColor(255, 247, 237);
  doc.rect(plotX, plotY, midX - plotX, midY - plotY, 'F');
  // Top-Right: Critical
  doc.setFillColor(254, 242, 242);
  doc.rect(midX, plotY, plotX + plotW - midX, midY - plotY, 'F');

  // Grid & axes
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.25);
  doc.rect(plotX, plotY, plotW, plotH, 'S');
  doc.line(midX, plotY, midX, plotY + plotH);
  doc.line(plotX, midY, plotX + plotW, midY);

  // Quadrant captions
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.5);
  doc.setTextColor(...COLORS.muted);
  doc.text('HIGH IMPACT / MONITOR', plotX + 2.5, plotY + 4);
  doc.setTextColor(...COLORS.crimson);
  doc.text('CRITICAL EXPOSURE', plotX + plotW - 2.5, plotY + 4, { align: 'right' });
  doc.setTextColor(...COLORS.muted);
  doc.text('LOW PRIORITY', plotX + 2.5, plotY + plotH - 2);
  doc.setTextColor(...COLORS.amberDark);
  doc.text('LIKELY / CONTAINED', plotX + plotW - 2.5, plotY + plotH - 2, { align: 'right' });

  // Axis labels
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(...COLORS.slate);
  doc.text('Probability (%) ->', plotX + plotW / 2, plotY + plotH + 8.5, { align: 'center' });
  doc.text('0%', plotX, plotY + plotH + 4);
  doc.text('50%', midX, plotY + plotH + 4, { align: 'center' });
  doc.text('100%', plotX + plotW, plotY + plotH + 4, { align: 'right' });

  doc.text('100', plotX - 2.5, plotY + 2.5, { align: 'right' });
  doc.text('60', plotX - 2.5, midY + 1.5, { align: 'right' });
  doc.text('0', plotX - 2.5, plotY + plotH, { align: 'right' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.text('Impact', margin + 3.5, plotY + plotH / 2 + 2);

  // Plot Risk Bubbles
  RISKS.forEach((r) => {
    const cx = plotX + (Math.max(5, Math.min(95, r.probability)) / 100) * plotW;
    const cy = plotY + ((100 - Math.max(8, Math.min(96, r.impactScore))) / 100) * plotH;
    const exposure = (r.probability * r.impactScore) / 100;
    const radius = 3.2 + (exposure / 100) * 3.1;

    const fillColor = r.severity === 'High' ? COLORS.amber : COLORS.charcoal;
    doc.setFillColor(...fillColor);
    doc.setDrawColor(...COLORS.white);
    doc.setLineWidth(0.5);
    doc.circle(cx, cy, radius, 'FD');

    // Bubble ID inside
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.2);
    doc.setTextColor(...(r.severity === 'High' ? COLORS.obsidian : COLORS.white));
    doc.text(r.id.toUpperCase(), cx, cy + 1.6, { align: 'center' });

    // Trend badge dot on top-right edge
    const badgeX = cx + radius * 0.72;
    const badgeY = cy - radius * 0.72;
    const badgeColor =
      r.trend === 'increased'
        ? COLORS.crimson
        : r.trend === 'decreased'
          ? COLORS.emerald
          : COLORS.slate;
    doc.setFillColor(...badgeColor);
    doc.setDrawColor(...COLORS.white);
    doc.setLineWidth(0.35);
    doc.circle(badgeX, badgeY, 1.75, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(5);
    doc.setTextColor(...COLORS.white);
    const symbol = r.trend === 'increased' ? '+' : r.trend === 'decreased' ? '-' : '=';
    doc.text(symbol, badgeX, badgeY + 1.15, { align: 'center' });
  });

  // Compact Legend
  const legendY = startY + 5.2;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.8);
  doc.setTextColor(...COLORS.slate);
  doc.setFillColor(...COLORS.amber);
  doc.circle(plotX + 2, legendY - 1, 1.4, 'F');
  doc.text('High Severity', plotX + 4.8, legendY);

  doc.setFillColor(...COLORS.charcoal);
  doc.circle(plotX + 28, legendY - 1, 1.4, 'F');
  doc.text('Medium Severity', plotX + 30.8, legendY);

  doc.setFillColor(...COLORS.crimson);
  doc.circle(plotX + 60, legendY - 1, 1.4, 'F');
  doc.text('(+) Increased', plotX + 62.8, legendY);

  doc.setFillColor(...COLORS.emerald);
  doc.circle(plotX + 86, legendY - 1, 1.4, 'F');
  doc.text('(-) Decreased', plotX + 88.8, legendY);

  doc.setFillColor(...COLORS.slate);
  doc.circle(plotX + 112, legendY - 1, 1.4, 'F');
  doc.text('(=) Stable', plotX + 114.8, legendY);

  return startY + boxH + 6;
}

export interface PdfExportResult {
  filename: string;
  pageCount: number;
}

export async function exportRoadmapPdfReport(
  milestones: LaunchMilestone[]
): Promise<PdfExportResult> {
  const metrics = computeProjectHealthMetrics(milestones);
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;
  const now = new Date();
  const dateStamp = now.toISOString().slice(0, 10);
  const readableStamp = now.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  // ── Header Banner (VulZero Obsidian + Amber) ──
  doc.setFillColor(...COLORS.obsidian);
  doc.rect(0, 0, pageWidth, 34, 'F');
  doc.setFillColor(...COLORS.amber);
  doc.rect(0, 34, pageWidth, 1.5, 'F');

  const logoImg = await loadImageAsDataUrl(ASSETS.logoDark);
  let titleX = margin;
  if (logoImg) {
    const targetH = 9.5;
    const targetW = Math.min(44, (logoImg.width / logoImg.height) * targetH);
    doc.addImage(logoImg.dataUrl, 'PNG', margin, 8.5, targetW, targetH);
    titleX = margin;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13.5);
    doc.setTextColor(...COLORS.silver);
    doc.text('Launch Roadmap Status Report', titleX, 24.5);
  } else {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.setTextColor(...COLORS.amber);
    doc.text('VULZERO', margin, 14);
    doc.setFontSize(13);
    doc.setTextColor(...COLORS.silver);
    doc.text('Launch Roadmap Status Report', margin, 23);
  }

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(180, 190, 204);
  doc.text('Q1 2027 - Q4 2028  |  Android 14-16 & iOS 18-19  |  Rust + PQ Core', margin, 30);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...COLORS.amber);
  doc.text('EXECUTIVE BRIEF', pageWidth - margin, 13, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(203, 213, 225);
  doc.text(`Generated ${readableStamp}`, pageWidth - margin, 18.5, { align: 'right' });
  doc.text(
    `Health Posture: ${metrics.healthStatus} (${metrics.healthScore}/100)`,
    pageWidth - margin,
    24,
    { align: 'right' }
  );

  let cursorY = 44;

  // ── Section 1: Project Health Summary ──
  cursorY = drawSectionHeading(
    doc,
    '1. Project Health Summary',
    'Aggregate delivery score, milestone velocity, active risk exposure, and audit delta.',
    cursorY
  );

  const cardGap = 3.5;
  const cardW = (contentWidth - cardGap * 3) / 4;
  const cardH = 26;

  const healthAccent =
    metrics.healthStatus === 'Healthy'
      ? COLORS.emerald
      : metrics.healthStatus === 'On Track'
        ? COLORS.amber
        : COLORS.crimson;

  const kpiCards = [
    {
      label: 'PROJECT HEALTH',
      value: `${metrics.healthScore} / 100`,
      sub: `${metrics.healthStatus} posture`,
      accent: healthAccent,
      progress: metrics.healthScore,
    },
    {
      label: 'MILESTONES DONE',
      value: `${metrics.doneCount} / ${metrics.totalMilestones}`,
      sub: `${metrics.completionPct}% done · ${metrics.inProgressCount} active`,
      accent: COLORS.emerald,
      progress: metrics.completionPct,
    },
    {
      label: 'ACTIVE RISKS',
      value: `${metrics.totalRisks} Tracked`,
      sub: `${metrics.highRiskCount} High · ${metrics.mediumRiskCount} Medium`,
      accent: COLORS.amber,
      progress: Math.min(100, metrics.avgExposure),
    },
    {
      label: 'AUDIT TREND',
      value: `${metrics.netImpactDelta > 0 ? `+${metrics.netImpactDelta}` : metrics.netImpactDelta} pts`,
      sub: `${metrics.increasedCount} Up · ${metrics.decreasedCount} Down · ${metrics.stableCount} Flat`,
      accent:
        metrics.netImpactDelta < 0
          ? COLORS.emerald
          : metrics.netImpactDelta > 0
            ? COLORS.crimson
            : COLORS.slate,
      progress: null as number | null,
    },
  ];

  kpiCards.forEach((card, idx) => {
    const x = margin + idx * (cardW + cardGap);
    doc.setFillColor(...COLORS.surface);
    doc.setDrawColor(...COLORS.border);
    doc.setLineWidth(0.3);
    doc.roundedRect(x, cursorY, cardW, cardH, 2.5, 2.5, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.5);
    doc.setTextColor(...COLORS.muted);
    doc.text(card.label, x + 3, cursorY + 5.5);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(...COLORS.obsidian);
    doc.text(card.value, x + 3, cursorY + 13);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(...COLORS.slate);
    doc.text(card.sub, x + 3, cursorY + 18.2);

    if (card.progress !== null) {
      const barW = cardW - 6;
      doc.setFillColor(226, 232, 240);
      doc.roundedRect(x + 3, cursorY + 21, barW, 2, 1, 1, 'F');
      doc.setFillColor(...card.accent);
      doc.roundedRect(x + 3, cursorY + 21, Math.max(2, (barW * card.progress) / 100), 2, 1, 1, 'F');
    } else {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(6.8);
      doc.setTextColor(...card.accent);
      doc.text(
        metrics.netImpactDelta <= 0 ? 'Net risk declining' : 'Net risk elevated',
        x + 3,
        cursorY + 22.8
      );
    }
  });

  cursorY += cardH + 9;

  // ── Section 2: Upcoming High-Priority Milestones & Full Schedule ──
  cursorY = drawSectionHeading(
    doc,
    '2. High-Priority Milestones & Launch Schedule',
    `${metrics.remainingMajorCount} major launch gates remaining · ${metrics.weightedProgress}% weighted velocity across all 8 milestones.`,
    cursorY
  );

  // Highlight upcoming high-priority milestones strip
  if (metrics.upcomingPriority.length > 0) {
    const stripH = 14;
    const stripW = (contentWidth - cardGap * (metrics.upcomingPriority.length - 1)) / metrics.upcomingPriority.length;
    metrics.upcomingPriority.forEach((m, idx) => {
      const x = margin + idx * (stripW + cardGap);
      doc.setFillColor(255, 251, 235);
      doc.setDrawColor(252, 211, 77);
      doc.setLineWidth(0.3);
      doc.roundedRect(x, cursorY, stripW, stripH, 2, 2, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(6.5);
      doc.setTextColor(...COLORS.amberDark);
      doc.text(
        `NEXT PRIORITY #${idx + 1} · ${m.date.toUpperCase()}`,
        x + 2.8,
        cursorY + 4.5
      );

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(...COLORS.obsidian);
      const truncatedTitle =
        m.milestone.length > 32 ? `${m.milestone.slice(0, 31)}...` : m.milestone;
      doc.text(truncatedTitle, x + 2.8, cursorY + 9);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(6.8);
      doc.setTextColor(...COLORS.slate);
      doc.text(
        `${m.track}${m.major ? ' · Major Gate' : ''} · ${m.status}`,
        x + 2.8,
        cursorY + 12.4
      );
    });
    cursorY += stripH + 4.5;
  }

  autoTable(doc, {
    startY: cursorY,
    margin: { left: margin, right: margin },
    head: [['Date', 'Milestone & Delivery Notes', 'Track', 'Priority', 'Status']],
    body: milestones.map((m) => [
      m.date,
      `${m.milestone}\n${m.notes}`,
      m.track,
      m.major ? 'Major Gate' : 'Standard',
      m.status,
    ]),
    theme: 'grid',
    styles: {
      font: 'helvetica',
      fontSize: 7.6,
      cellPadding: 2.5,
      lineColor: COLORS.border,
      lineWidth: 0.2,
      textColor: COLORS.charcoal,
      valign: 'top',
    },
    headStyles: {
      fillColor: COLORS.obsidian,
      textColor: COLORS.silver,
      fontStyle: 'bold',
      fontSize: 7.8,
    },
    alternateRowStyles: {
      fillColor: COLORS.surface,
    },
    columnStyles: {
      0: { cellWidth: 20, fontStyle: 'bold' },
      1: { cellWidth: 'auto' },
      2: { cellWidth: 22 },
      3: { cellWidth: 21 },
      4: { cellWidth: 22, fontStyle: 'bold' },
    },
    didParseCell: (data) => {
      if (data.section === 'body' && data.column.index === 4) {
        const val = String(data.cell.raw);
        if (val === 'Done') data.cell.styles.textColor = COLORS.emerald;
        else if (val === 'In Progress') data.cell.styles.textColor = COLORS.amberDark;
        else data.cell.styles.textColor = COLORS.muted;
      }
      if (data.section === 'body' && data.column.index === 3) {
        const val = String(data.cell.raw);
        if (val === 'Major Gate') {
          data.cell.styles.fontStyle = 'bold';
          data.cell.styles.textColor = COLORS.obsidian;
        }
      }
    },
  });

  // ── Page 2: Risk Matrix Summary & Critical Dependencies ──
  doc.addPage();
  cursorY = 18;

  cursorY = drawSectionHeading(
    doc,
    '3. Risk Matrix Summary & Audit Delta',
    `Impact vs. Probability matrix across ${metrics.totalRisks} active risks (mean exposure ${metrics.avgExposure}/100, net audit delta ${metrics.netImpactDelta > 0 ? `+${metrics.netImpactDelta}` : metrics.netImpactDelta} pts).`,
    cursorY
  );

  cursorY = drawRiskMatrixChart(doc, cursorY);

  autoTable(doc, {
    startY: cursorY,
    margin: { left: margin, right: margin },
    head: [['ID', 'Risk & Audit Context', 'Owner', 'Severity', 'Prob.', 'Impact', 'Delta', 'Mitigation']],
    body: RISKS.map((r) => {
      const delta = r.impactScore - r.previousImpactScore;
      const deltaText =
        delta > 0 ? `+${delta} Up` : delta < 0 ? `${delta} Down` : '0 Flat';
      return [
        r.id.toUpperCase(),
        `${r.risk}\nImpact: ${r.impact}`,
        r.owner,
        r.severity,
        `${r.probability}%`,
        `${r.impactScore}`,
        deltaText,
        r.mitigation,
      ];
    }),
    theme: 'grid',
    styles: {
      font: 'helvetica',
      fontSize: 7.2,
      cellPadding: 2.2,
      lineColor: COLORS.border,
      lineWidth: 0.2,
      textColor: COLORS.charcoal,
      valign: 'top',
    },
    headStyles: {
      fillColor: COLORS.obsidian,
      textColor: COLORS.silver,
      fontStyle: 'bold',
      fontSize: 7.4,
    },
    alternateRowStyles: {
      fillColor: COLORS.surface,
    },
    columnStyles: {
      0: { cellWidth: 10, fontStyle: 'bold' },
      1: { cellWidth: 44 },
      2: { cellWidth: 19 },
      3: { cellWidth: 15, fontStyle: 'bold' },
      4: { cellWidth: 12, halign: 'right' },
      5: { cellWidth: 13, halign: 'right' },
      6: { cellWidth: 15, halign: 'right', fontStyle: 'bold' },
      7: { cellWidth: 'auto' },
    },
    didParseCell: (data) => {
      if (data.section === 'body' && data.column.index === 3) {
        data.cell.styles.textColor =
          String(data.cell.raw) === 'High' ? COLORS.amberDark : COLORS.slate;
      }
      if (data.section === 'body' && data.column.index === 6) {
        const raw = String(data.cell.raw);
        if (raw.startsWith('+')) data.cell.styles.textColor = COLORS.crimson;
        else if (raw.startsWith('-')) data.cell.styles.textColor = COLORS.emerald;
        else data.cell.styles.textColor = COLORS.muted;
      }
    },
  });

  cursorY = getLastTableY(doc, cursorY + 75) + 9;

  if (cursorY > pageHeight - 48) {
    doc.addPage();
    cursorY = 18;
  }

  cursorY = drawSectionHeading(
    doc,
    '4. Critical-Path Dependencies',
    'Non-negotiable external store, attestation, and enterprise partner gates.',
    cursorY
  );

  autoTable(doc, {
    startY: cursorY,
    margin: { left: margin, right: margin },
    head: [['Category', 'Required Timing', 'Blocking Items']],
    body: CRITICAL_DEPENDENCIES.map((dep) => [
      dep.category,
      dep.timing,
      dep.items.map((item) => `• ${item}`).join('\n'),
    ]),
    theme: 'grid',
    styles: {
      font: 'helvetica',
      fontSize: 7.4,
      cellPadding: 2.4,
      lineColor: COLORS.border,
      lineWidth: 0.2,
      textColor: COLORS.charcoal,
      valign: 'top',
    },
    headStyles: {
      fillColor: COLORS.obsidian,
      textColor: COLORS.silver,
      fontStyle: 'bold',
      fontSize: 7.5,
    },
    alternateRowStyles: {
      fillColor: COLORS.surface,
    },
    columnStyles: {
      0: { cellWidth: 32, fontStyle: 'bold' },
      1: { cellWidth: 36, fontStyle: 'bold', textColor: COLORS.amberDark },
      2: { cellWidth: 'auto' },
    },
  });

  // ── Page Footers on Every Page ──
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setDrawColor(...COLORS.border);
    doc.setLineWidth(0.25);
    doc.line(margin, pageHeight - 12, pageWidth - margin, pageHeight - 12);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    doc.setTextColor(...COLORS.muted);
    doc.text(
      `VulZero Launch Roadmap Status Report · Generated ${dateStamp}`,
      margin,
      pageHeight - 7.5
    );
    doc.text(`Page ${p} of ${totalPages}`, pageWidth - margin, pageHeight - 7.5, {
      align: 'right',
    });
  }

  const filename = `vulzero-roadmap-status-${dateStamp}.pdf`;
  doc.save(filename);
  return { filename, pageCount: totalPages };
}
