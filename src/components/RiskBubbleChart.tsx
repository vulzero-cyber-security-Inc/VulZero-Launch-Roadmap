import { useCallback, useEffect, useId, useRef, useState } from 'react';
import * as d3 from 'd3';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowDown, ArrowRight, ArrowUp, ChevronDown, Pin, X } from 'lucide-react';
import type { RiskItem, RiskTrend } from '../data/roadmapData';

interface RiskBubbleChartProps {
  allRisks: RiskItem[];
  matchedIds: Set<string>;
  selectedId: string | null;
  onSelectRisk: (id: string | null) => void;
}

interface PositionedRisk extends RiskItem {
  exposure: number;
  delta: number;
  cx: number;
  cy: number;
  r: number;
  marginLeft: number;
  marginTop: number;
  innerW: number;
}

const TREND_META: Record<
  RiskTrend,
  {
    label: string;
    shortLabel: string;
    bgVar: string;
    fgVar: string;
    textVar: string;
    arrowPath: string;
  }
> = {
  increased: {
    label: 'Impact increased vs last audit',
    shortLabel: 'Increased',
    bgVar: 'var(--vz-trend-up-bg, #dc2626)',
    fgVar: 'var(--vz-trend-up-fg, #ffffff)',
    textVar: 'var(--vz-trend-up-text, #b91c1c)',
    arrowPath: 'M 0 3.6 L 0 -3.6 M -3.1 -0.6 L 0 -3.6 L 3.1 -0.6',
  },
  decreased: {
    label: 'Impact decreased vs last audit',
    shortLabel: 'Decreased',
    bgVar: 'var(--vz-trend-down-bg, #059669)',
    fgVar: 'var(--vz-trend-down-fg, #ffffff)',
    textVar: 'var(--vz-trend-down-text, #047857)',
    arrowPath: 'M 0 -3.6 L 0 3.6 M -3.1 0.6 L 0 3.6 L 3.1 0.6',
  },
  stable: {
    label: 'Impact stable vs last audit',
    shortLabel: 'Stable',
    bgVar: 'var(--vz-trend-stable-bg, #334155)',
    fgVar: 'var(--vz-trend-stable-fg, #f8fafc)',
    textVar: 'var(--vz-trend-stable-text, #475569)',
    arrowPath: 'M -3.6 0 L 3.6 0 M 0.6 -3.1 L 3.6 0 L 0.6 3.1',
  },
};

function TrendGlyph({ trend, size = 12 }: { trend: RiskTrend; size?: number }) {
  if (trend === 'increased') return <ArrowUp size={size} strokeWidth={2.5} aria-hidden="true" />;
  if (trend === 'decreased') return <ArrowDown size={size} strokeWidth={2.5} aria-hidden="true" />;
  return <ArrowRight size={size} strokeWidth={2.5} aria-hidden="true" />;
}

function formatSignedDelta(delta: number): string {
  if (delta > 0) return `+${delta}`;
  if (delta < 0) return `${delta}`;
  return '0';
}

function formatDeltaPercent(delta: number, previous: number): string {
  if (previous <= 0) return '0.0%';
  const pct = (delta / previous) * 100;
  const sign = pct > 0 ? '+' : '';
  return `${sign}${pct.toFixed(1)}%`;
}

export function RiskBubbleChart({
  allRisks,
  matchedIds,
  selectedId,
  onSelectRisk,
}: RiskBubbleChartProps) {
  const reduceMotion = useReducedMotion();
  const glowFilterId = useId().replace(/:/g, '');
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  const [width, setWidth] = useState<number>(760);
  const [hoveredRisk, setHoveredRisk] = useState<PositionedRisk | null>(null);
  const [showTooltipMitigation, setShowTooltipMitigation] = useState<boolean>(false);
  const selectedIdRef = useRef<string | null>(selectedId);
  const hasAnimatedEntranceRef = useRef<boolean>(false);

  useEffect(() => {
    selectedIdRef.current = selectedId;
  }, [selectedId]);

  const cancelCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const openTooltipFor = useCallback(
    (risk: PositionedRisk) => {
      cancelCloseTimer();
      setHoveredRisk((prev) => {
        if (prev?.id !== risk.id) {
          setShowTooltipMitigation(false);
        }
        return risk;
      });
    },
    [cancelCloseTimer]
  );

  const scheduleTooltipClose = useCallback(
    (riskId?: string) => {
      cancelCloseTimer();
      closeTimerRef.current = window.setTimeout(() => {
        setHoveredRisk((prev) => (!riskId || prev?.id === riskId ? null : prev));
        closeTimerRef.current = null;
      }, 190);
    },
    [cancelCloseTimer]
  );

  useEffect(() => {
    return () => cancelCloseTimer();
  }, [cancelCloseTimer]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      if (entry && entry.contentRect.width > 0) {
        setWidth(Math.round(entry.contentRect.width));
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const height = width < 520 ? 350 : 410;

  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl || width <= 0) return;

    const badgeR = width < 520 ? 9 : 10.5;
    const margin = {
      top: 30,
      right: width < 520 ? 28 : 42,
      bottom: 50,
      left: width < 520 ? 48 : 62,
    };
    const innerW = Math.max(200, width - margin.left - margin.right);
    const innerH = Math.max(190, height - margin.top - margin.bottom);

    const xScale = d3.scaleLinear().domain([10, 95]).range([0, innerW]);
    const yScale = d3.scaleLinear().domain([25, 105]).range([innerH, 0]);
    const rScale = d3
      .scaleSqrt()
      .domain([15, 70])
      .range(width < 520 ? [16, 29] : [19, 36]);

    const nodes: PositionedRisk[] = allRisks.map((item) => {
      const exposure = Math.round((item.probability * item.impactScore) / 100);
      return {
        ...item,
        exposure,
        delta: item.impactScore - item.previousImpactScore,
        cx: xScale(item.probability),
        cy: yScale(item.impactScore),
        r: rScale(exposure),
        marginLeft: margin.left,
        marginTop: margin.top,
        innerW,
      };
    });

    // Collision resolution accounting for edge-mounted trend arrow badges
    const sim = d3
      .forceSimulation(nodes as unknown as d3.SimulationNodeDatum[])
      .force(
        'x',
        d3.forceX<d3.SimulationNodeDatum>((d) => xScale((d as unknown as PositionedRisk).probability)).strength(0.94)
      )
      .force(
        'y',
        d3.forceY<d3.SimulationNodeDatum>((d) => yScale((d as unknown as PositionedRisk).impactScore)).strength(0.94)
      )
      .force(
        'collide',
        d3
          .forceCollide<d3.SimulationNodeDatum>((d) => (d as unknown as PositionedRisk).r + badgeR + 3)
          .iterations(4)
      )
      .stop();

    for (let i = 0; i < 65; i++) {
      sim.tick();
    }

    nodes.forEach((n) => {
      const rawX = (n as unknown as { x?: number }).x ?? n.cx;
      const rawY = (n as unknown as { y?: number }).y ?? n.cy;
      const rightPad = n.r + badgeR + 4;
      const topPad = n.r + badgeR + 4;
      n.cx = Math.max(n.r + 6, Math.min(innerW - rightPad, rawX));
      n.cy = Math.max(topPad, Math.min(innerH - n.r - 6, rawY));
    });

    const svg = d3.select(svgEl);
    svg.selectAll('*').remove();

    // Subtle luminous amber glow filter inspired by VulZero radar logo
    const defs = svg.append('defs');
    const glow = defs
      .append('filter')
      .attr('id', `vz-glow-${glowFilterId}`)
      .attr('x', '-35%')
      .attr('y', '-35%')
      .attr('width', '170%')
      .attr('height', '170%');
    glow.append('feGaussianBlur').attr('stdDeviation', '3.5').attr('result', 'blur');
    const merge = glow.append('feMerge');
    merge.append('feMergeNode').attr('in', 'blur');
    merge.append('feMergeNode').attr('in', 'SourceGraphic');

    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    // Critical Priority quadrant highlight (top-right: >=50% probability & >=65 impact)
    const midX = xScale(50);
    const midY = yScale(65);

    g.append('rect')
      .attr('x', midX)
      .attr('y', 0)
      .attr('width', Math.max(0, innerW - midX))
      .attr('height', Math.max(0, midY))
      .attr('rx', 12)
      .attr('fill', 'var(--vz-quad-fill, rgba(245, 158, 11, 0.1))')
      .attr('stroke', 'var(--vz-quad-stroke, rgba(234, 88, 12, 0.28))')
      .attr('stroke-width', 1)
      .attr('stroke-dasharray', '4 4');

    // Horizontal & vertical gridlines
    const xTicks = [20, 40, 50, 60, 80];
    const yTicks = [40, 65, 80, 100];

    g.append('g')
      .attr('class', 'grid-x')
      .selectAll('line')
      .data(xTicks)
      .join('line')
      .attr('x1', (d) => xScale(d))
      .attr('x2', (d) => xScale(d))
      .attr('y1', 0)
      .attr('y2', innerH)
      .attr('stroke', (d) =>
        d === 50 ? 'var(--cb-line-2, rgba(148,163,184,0.45))' : 'var(--cb-line, rgba(148,163,184,0.22))'
      )
      .attr('stroke-dasharray', (d) => (d === 50 ? '5 4' : '2 4'))
      .attr('stroke-width', (d) => (d === 50 ? 1.25 : 1));

    g.append('g')
      .attr('class', 'grid-y')
      .selectAll('line')
      .data(yTicks)
      .join('line')
      .attr('x1', 0)
      .attr('x2', innerW)
      .attr('y1', (d) => yScale(d))
      .attr('y2', (d) => yScale(d))
      .attr('stroke', (d) =>
        d === 65 ? 'var(--cb-line-2, rgba(148,163,184,0.45))' : 'var(--cb-line, rgba(148,163,184,0.22))'
      )
      .attr('stroke-dasharray', (d) => (d === 65 ? '5 4' : '2 4'))
      .attr('stroke-width', (d) => (d === 65 ? 1.25 : 1));

    // Quadrant captions
    const quadrantLabels = [
      {
        x: innerW - 10,
        y: 17,
        anchor: 'end',
        text: 'Critical Priority',
        fill: 'var(--cb-primary-ink, #b45309)',
      },
      {
        x: 8,
        y: 17,
        anchor: 'start',
        text: 'High Impact · Lower Likelihood',
        fill: 'var(--cb-faint, #64748b)',
      },
      {
        x: innerW - 10,
        y: innerH - 8,
        anchor: 'end',
        text: 'Watch & Mitigate',
        fill: 'var(--cb-faint, #64748b)',
      },
      {
        x: 8,
        y: innerH - 8,
        anchor: 'start',
        text: 'Controlled Exposure',
        fill: 'var(--cb-faint, #64748b)',
      },
    ];

    g.selectAll('.quadrant-label')
      .data(quadrantLabels)
      .join('text')
      .attr('x', (d) => d.x)
      .attr('y', (d) => d.y)
      .attr('text-anchor', (d) => d.anchor)
      .attr('fill', (d) => d.fill)
      .attr('font-size', width < 520 ? '10px' : '11px')
      .attr('font-weight', 700)
      .text((d) => d.text);

    // D3 Axes
    const xAxis = d3
      .axisBottom(xScale)
      .tickValues([20, 40, 60, 80])
      .tickFormat((d) => `${d}%`)
      .tickSizeOuter(0);

    const yAxis = d3
      .axisLeft(yScale)
      .tickValues([40, 60, 80, 100])
      .tickSizeOuter(0);

    const xAxisG = g
      .append('g')
      .attr('transform', `translate(0,${innerH})`)
      .call(xAxis);

    xAxisG.selectAll('path, line').attr('stroke', 'var(--cb-line-2, rgba(148,163,184,0.35))');
    xAxisG
      .selectAll('text')
      .attr('fill', 'var(--cb-muted, #64748b)')
      .attr('font-size', '11px')
      .attr('font-family', 'var(--font-mono)');

    const yAxisG = g.append('g').call(yAxis);
    yAxisG.selectAll('path, line').attr('stroke', 'var(--cb-line-2, rgba(148,163,184,0.35))');
    yAxisG
      .selectAll('text')
      .attr('fill', 'var(--cb-muted, #64748b)')
      .attr('font-size', '11px')
      .attr('font-family', 'var(--font-mono)');

    // Axis titles
    g.append('text')
      .attr('x', innerW / 2)
      .attr('y', innerH + 39)
      .attr('text-anchor', 'middle')
      .attr('fill', 'var(--cb-muted, #475569)')
      .attr('font-size', '12px')
      .attr('font-weight', 600)
      .text('Estimated Probability (%)');

    g.append('text')
      .attr('transform', 'rotate(-90)')
      .attr('x', -innerH / 2)
      .attr('y', -(margin.left - 16))
      .attr('text-anchor', 'middle')
      .attr('fill', 'var(--cb-muted, #475569)')
      .attr('font-size', '12px')
      .attr('font-weight', 600)
      .text('Impact Severity (0–100)');

    // Risk Bubbles
    const bubbleG = g
      .selectAll<SVGGElement, PositionedRisk>('.risk-bubble')
      .data(nodes, (d) => d.id)
      .join('g')
      .attr('class', 'risk-bubble')
      .attr('transform', (d) => `translate(${d.cx},${d.cy})`)
      .style('cursor', 'pointer')
      .attr('role', 'button')
      .attr('tabindex', 0)
      .attr(
        'aria-label',
        (d) =>
          `${d.risk}: probability ${d.probability}%, impact ${d.impactScore} out of 100 (${formatSignedDelta(
            d.delta
          )} vs last audit, ${TREND_META[d.trend].shortLabel}), exposure ${d.exposure}, owner ${d.owner}`
      );

    // Outer radar focus ring when selected (VulZero amber dashed ring)
    bubbleG
      .append('circle')
      .attr('class', 'vz-focus-ring')
      .attr('r', (d) => d.r + 6)
      .attr('fill', 'none')
      .attr('stroke', 'var(--vz-brand, #f59e0b)')
      .attr('stroke-width', 2)
      .attr('stroke-dasharray', '5 3')
      .attr('opacity', 0);

    // Main bubble circle (VulZero amber-orange for High, brushed metallic silver for Medium)
    const mainCircles = bubbleG
      .append('circle')
      .attr('class', 'vz-main-circle')
      .attr('fill', (d) =>
        d.severity === 'High'
          ? 'var(--vz-high-fill, #ea580c)'
          : 'var(--vz-med-fill, #475569)'
      )
      .attr('stroke', (d) =>
        d.severity === 'High'
          ? 'var(--vz-high-stroke, #9a3412)'
          : 'var(--vz-med-stroke, #1e293b)'
      )
      .attr('stroke-width', 1.75);

    if (!hasAnimatedEntranceRef.current) {
      hasAnimatedEntranceRef.current = true;
      mainCircles
        .attr('r', 0)
        .transition()
        .duration(440)
        .ease(d3.easeCubicOut)
        .attr('r', (d) => d.r);
    } else {
      mainCircles.attr('r', (d) => d.r);
    }

    // Short risk ID inside bubble
    bubbleG
      .append('text')
      .attr('class', 'vz-id-label')
      .attr('text-anchor', 'middle')
      .attr('dy', '0.35em')
      .attr('fill', (d) =>
        d.severity === 'High'
          ? 'var(--vz-bubble-ink, #ffffff)'
          : 'var(--vz-med-ink, #ffffff)'
      )
      .attr('font-family', 'var(--font-mono)')
      .attr('font-size', width < 520 ? '10.5px' : '11.5px')
      .attr('font-weight', 700)
      .attr('pointer-events', 'none')
      .text((d) => d.id.toUpperCase());

    // Edge-anchored Trend Arrow Badge perched at upper-right perimeter (-42 deg)
    const badgeAngle = -Math.PI / 4.2;
    const cosA = Math.cos(badgeAngle);
    const sinA = Math.sin(badgeAngle);

    const badgeG = bubbleG
      .append('g')
      .attr('class', 'vz-trend-badge')
      .attr('transform', (d) => {
        const dist = d.r + 1;
        return `translate(${(cosA * dist).toFixed(2)},${(sinA * dist).toFixed(2)})`;
      })
      .attr('pointer-events', 'none');

    badgeG
      .append('circle')
      .attr('r', badgeR)
      .attr('fill', (d) => TREND_META[d.trend].bgVar)
      .attr('stroke', 'var(--vz-badge-ring, #ffffff)')
      .attr('stroke-width', 2);

    badgeG
      .append('path')
      .attr('d', (d) => TREND_META[d.trend].arrowPath)
      .attr('fill', 'none')
      .attr('stroke', (d) => TREND_META[d.trend].fgVar)
      .attr('stroke-width', 2)
      .attr('stroke-linecap', 'round')
      .attr('stroke-linejoin', 'round');

    // Compact label beside bubble on wider screens (offset cleanly away from upper-right trend badge)
    if (width >= 540) {
      bubbleG
        .append('text')
        .attr('class', 'vz-side-label')
        .attr('x', (d) => (d.cx > innerW * 0.66 ? -(d.r + 10) : d.r + badgeR + 6))
        .attr('y', 6)
        .attr('text-anchor', (d) => (d.cx > innerW * 0.66 ? 'end' : 'start'))
        .attr('fill', 'var(--cb-text, #0c0d0f)')
        .attr('font-size', '11px')
        .attr('font-weight', 600)
        .attr('pointer-events', 'none')
        .text((d) => (d.risk.length > 26 ? `${d.risk.slice(0, 24)}…` : d.risk));
    }

    // Pointer & keyboard interactions (with hover-intent grace period for interactive tooltip)
    bubbleG
      .on('pointerenter', function (_event, d) {
        openTooltipFor(d);
        d3.select(this)
          .select<SVGCircleElement>('.vz-main-circle')
          .transition()
          .duration(160)
          .attr('r', d.r + 3);
        d3.select(this)
          .select<SVGGElement>('.vz-trend-badge')
          .transition()
          .duration(160)
          .attr(
            'transform',
            `translate(${(cosA * (d.r + 4)).toFixed(2)},${(sinA * (d.r + 4)).toFixed(2)}) scale(1.1)`
          );
      })
      .on('pointerleave', function (_event, d) {
        scheduleTooltipClose(d.id);
        d3.select(this)
          .select<SVGCircleElement>('.vz-main-circle')
          .transition()
          .duration(180)
          .attr('r', d.r);
        d3.select(this)
          .select<SVGGElement>('.vz-trend-badge')
          .transition()
          .duration(180)
          .attr(
            'transform',
            `translate(${(cosA * (d.r + 1)).toFixed(2)},${(sinA * (d.r + 1)).toFixed(2)}) scale(1)`
          );
      })
      .on('focus', function (_event, d) {
        openTooltipFor(d);
      })
      .on('blur', function (_event, d) {
        scheduleTooltipClose(d.id);
      })
      .on('click', (_event, d) => {
        openTooltipFor(d);
        onSelectRisk(selectedIdRef.current === d.id ? null : d.id);
      })
      .on('keydown', (event: KeyboardEvent, d) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onSelectRisk(selectedIdRef.current === d.id ? null : d.id);
        } else if (event.key === 'Escape') {
          cancelCloseTimer();
          setHoveredRisk(null);
        }
      });
  }, [
    allRisks,
    width,
    height,
    onSelectRisk,
    glowFilterId,
    openTooltipFor,
    scheduleTooltipClose,
    cancelCloseTimer,
  ]);

  // Reactive visual state update for filters & pinned selection without rebuilding the SVG
  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl) return;
    const svg = d3.select(svgEl);
    const bubbles = svg.selectAll<SVGGElement, PositionedRisk>('.risk-bubble');

    bubbles
      .select<SVGCircleElement>('.vz-focus-ring')
      .transition()
      .duration(200)
      .attr('opacity', (d) => (selectedId === d.id ? 0.95 : 0));

    bubbles
      .select<SVGCircleElement>('.vz-main-circle')
      .attr('filter', (d) =>
        matchedIds.has(d.id) && (d.severity === 'High' || selectedId === d.id)
          ? `url(#vz-glow-${glowFilterId})`
          : null
      )
      .transition()
      .duration(220)
      .attr('fill-opacity', (d) => {
        if (!matchedIds.has(d.id)) return 0.14;
        return selectedId === d.id ? 0.96 : 0.86;
      })
      .attr('stroke', (d) =>
        selectedId === d.id
          ? 'var(--cb-text, #0c0d0f)'
          : d.severity === 'High'
            ? 'var(--vz-high-stroke, #9a3412)'
            : 'var(--vz-med-stroke, #1e293b)'
      )
      .attr('stroke-width', (d) => (selectedId === d.id ? 2.5 : 1.75))
      .attr('stroke-opacity', (d) => (matchedIds.has(d.id) ? 1 : 0.24));

    bubbles
      .select<SVGTextElement>('.vz-id-label')
      .transition()
      .duration(200)
      .attr('opacity', (d) => (matchedIds.has(d.id) ? 1 : 0.3));

    bubbles
      .select<SVGGElement>('.vz-trend-badge')
      .transition()
      .duration(200)
      .attr('opacity', (d) => (matchedIds.has(d.id) ? 1 : 0.22));

    bubbles
      .select<SVGTextElement>('.vz-side-label')
      .transition()
      .duration(200)
      .attr('opacity', (d) => (matchedIds.has(d.id) ? 0.92 : 0.2));
  }, [matchedIds, selectedId, glowFilterId, width, height, allRisks]);

  const activeInspect =
    hoveredRisk ??
    (selectedId
      ? (() => {
          const found = allRisks.find((r) => r.id === selectedId);
          return found
            ? {
                ...found,
                exposure: Math.round((found.probability * found.impactScore) / 100),
                delta: found.impactScore - found.previousImpactScore,
                cx: 0,
                cy: 0,
                r: 0,
                marginLeft: 0,
                marginTop: 0,
                innerW: 0,
              }
            : null;
        })()
      : null);

  // Interactive floating tooltip position (clamped inside chart bounds so it never clips)
  const tooltipW = Math.min(312, Math.max(248, width - 16));
  const tooltipPos = hoveredRisk
    ? (() => {
        const absX = hoveredRisk.marginLeft + hoveredRisk.cx;
        const absY = hoveredRisk.marginTop + hoveredRisk.cy;
        const preferLeft = absX + hoveredRisk.r + 16 + tooltipW > width - 8;
        const rawLeft = preferLeft
          ? absX - hoveredRisk.r - 14 - tooltipW
          : absX + hoveredRisk.r + 14;
        const clampedLeft = Math.max(8, Math.min(width - tooltipW - 8, rawLeft));
        const estimatedH = showTooltipMitigation ? 290 : 230;
        const rawTop = absY - Math.round(estimatedH * 0.45);
        const clampedTop = Math.max(6, Math.min(Math.max(6, height - estimatedH + 24), rawTop));
        return {
          left: clampedLeft,
          top: clampedTop,
        };
      })()
    : null;

  return (
    <section
      aria-label="Risk Impact versus Probability Bubble Chart"
      className="cb-pane p-5 sm:p-6 space-y-4"
    >
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold">Impact vs. Probability Risk Map</h2>
          <p className="cb-muted text-xs mt-0.5">
            Bubble area scales with composite exposure (probability × impact). Hover any bubble to inspect interactive Audit Delta metrics and impact summary.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
          {/* VulZero Brand Severity Key */}
          <span className="inline-flex items-center gap-1.5 font-medium">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ background: 'var(--vz-high-fill, #ea580c)' }}
              aria-hidden="true"
            />
            High priority
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ background: 'var(--vz-med-fill, #475569)' }}
              aria-hidden="true"
            />
            Medium priority
          </span>

          <span className="cb-faint hidden sm:inline" aria-hidden="true">
            ·
          </span>

          {/* Audit Trend Key (Icon + Label — never hue-only) */}
          {(['increased', 'decreased', 'stable'] as const).map((t) => (
            <span key={t} className="inline-flex items-center gap-1.5 font-medium">
              <span
                className="inline-grid h-4 w-4 place-items-center rounded-full"
                style={{
                  background: TREND_META[t].bgVar,
                  color: TREND_META[t].fgVar,
                }}
                aria-hidden="true"
              >
                <TrendGlyph trend={t} size={10} />
              </span>
              {TREND_META[t].shortLabel}
            </span>
          ))}
        </div>
      </div>

      {/* Responsive D3 SVG Canvas + Interactive Hover Audit Delta Tooltip */}
      <div ref={containerRef} className="relative w-full">
        <svg
          ref={svgRef}
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          className="block w-full overflow-visible select-none"
          role="img"
          aria-label="D3 bubble chart plotting project risk probability on the horizontal axis against impact severity on the vertical axis, with edge trend arrow badges showing audit impact movement"
        />

        <AnimatePresence>
          {hoveredRisk && tooltipPos && (
            <motion.div
              key={hoveredRisk.id}
              role="dialog"
              aria-label={`${hoveredRisk.risk} audit delta and impact details`}
              onPointerEnter={cancelCloseTimer}
              onPointerLeave={() => scheduleTooltipClose(hoveredRisk.id)}
              onFocus={cancelCloseTimer}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                  scheduleTooltipClose(hoveredRisk.id);
                }
              }}
              initial={reduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96, y: 4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: 2 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="cb-float pointer-events-auto absolute z-30 rounded-[18px] p-4 text-xs"
              style={{
                width: `${tooltipW}px`,
                left: `${tooltipPos.left}px`,
                top: `${tooltipPos.top}px`,
              }}
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-1.5 font-mono text-[11px] font-bold uppercase">
                    <span className="text-[var(--cb-primary-ink)]">{hoveredRisk.id}</span>
                    <span className="cb-faint">·</span>
                    <span className="cb-muted">{hoveredRisk.severity}</span>
                    <span className="cb-faint">·</span>
                    <span className="cb-faint normal-case font-medium">{hoveredRisk.owner}</span>
                  </div>
                  <p className="text-[13.5px] font-semibold leading-snug mt-0.5">
                    {hoveredRisk.risk}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    cancelCloseTimer();
                    setHoveredRisk(null);
                  }}
                  aria-label="Dismiss risk tooltip"
                  className="cb-faint hover:text-[var(--cb-text)] hover:bg-[var(--cb-well)] grid h-6 w-6 shrink-0 place-items-center rounded-full transition-colors cursor-pointer"
                >
                  <X size={13} aria-hidden="true" />
                </button>
              </div>

              {/* Detailed Audit Delta Metrics Panel */}
              <div className="cb-well mt-3 rounded-[13px] p-3 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10.5px] font-bold uppercase tracking-wide cb-faint">
                    Audit Delta
                  </span>
                  <span
                    className="inline-flex items-center gap-1 font-mono text-[11px] font-bold tabular-nums"
                    style={{ color: TREND_META[hoveredRisk.trend].textVar }}
                  >
                    <TrendGlyph trend={hoveredRisk.trend} size={12} />
                    <span>{TREND_META[hoveredRisk.trend].shortLabel}</span>
                    <span>
                      ({formatSignedDelta(hoveredRisk.delta)} pts ·{' '}
                      {formatDeltaPercent(hoveredRisk.delta, hoveredRisk.previousImpactScore)})
                    </span>
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 border-t border-[var(--cb-line)] pt-2 font-mono tabular-nums">
                  <div>
                    <span className="cb-faint block text-[10px] uppercase">Prior</span>
                    <span className="text-[13px] font-semibold cb-muted">
                      {hoveredRisk.previousImpactScore}/100
                    </span>
                  </div>
                  <div>
                    <span className="cb-faint block text-[10px] uppercase">Current</span>
                    <span className="text-[13px] font-bold">
                      {hoveredRisk.impactScore}/100
                    </span>
                  </div>
                  <div>
                    <span className="cb-faint block text-[10px] uppercase">Prob / Exp</span>
                    <span className="text-[13px] font-bold text-[var(--cb-primary-ink)]">
                      {hoveredRisk.probability}% · {hoveredRisk.exposure}
                    </span>
                  </div>
                </div>

                <p className="cb-muted text-[11px] leading-relaxed border-t border-[var(--cb-line)] pt-2">
                  {hoveredRisk.auditDeltaNote}
                </p>
              </div>

              {/* Impact Summary */}
              <div className="mt-3 space-y-1">
                <span className="block text-[10.5px] font-bold uppercase tracking-wide cb-faint">
                  Impact Summary
                </span>
                <p className="text-xs leading-relaxed font-medium">
                  {hoveredRisk.impact}
                </p>
              </div>

              {/* Optional Expandable Mitigation Preview inside Tooltip */}
              <AnimatePresence initial={false}>
                {showTooltipMitigation && (
                  <motion.div
                    initial={reduceMotion ? { opacity: 1 } : { height: 0, opacity: 0 }}
                    animate={reduceMotion ? { opacity: 1 } : { height: 'auto', opacity: 1 }}
                    exit={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                    transition={{ duration: 0.18 }}
                    className="overflow-hidden"
                  >
                    <div className="mt-2.5 border-t border-[var(--cb-line)] pt-2 space-y-1">
                      <span className="block text-[10.5px] font-bold uppercase tracking-wide cb-faint">
                        Mitigation Plan
                      </span>
                      <p className="cb-muted text-[11px] leading-relaxed">
                        {hoveredRisk.mitigation}
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Interactive Tooltip Footer Controls */}
              <div className="mt-3 flex items-center justify-between gap-2 border-t border-[var(--cb-line)] pt-2.5">
                <button
                  type="button"
                  onClick={() => setShowTooltipMitigation((v) => !v)}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold cb-muted hover:text-[var(--cb-text)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>{showTooltipMitigation ? 'Hide mitigation' : 'Mitigation'}</span>
                  <ChevronDown
                    size={12}
                    aria-hidden="true"
                    className={`transition-transform ${showTooltipMitigation ? 'rotate-180' : ''}`}
                  />
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onSelectRisk(selectedId === hoveredRisk.id ? null : hoveredRisk.id)
                  }
                  className={`inline-flex items-center gap-1 rounded-[9px] px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedId === hoveredRisk.id
                      ? 'bg-[var(--cb-pill)] text-[var(--cb-on-pill)]'
                      : 'bg-[var(--cb-well)] text-[var(--cb-primary-ink)] hover:bg-[var(--cb-primary-soft)]'
                  }`}
                >
                  <Pin size={11} aria-hidden="true" />
                  <span>{selectedId === hoveredRisk.id ? 'Pinned' : 'Pin in register'}</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Live Inspection Readout Bar */}
      <div className="cb-well rounded-[16px] px-4 py-3 text-xs">
        {activeInspect ? (
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="font-mono font-bold uppercase text-[var(--cb-primary-ink)]">
                  {activeInspect.id}
                </span>
                <span className="font-semibold text-sm">{activeInspect.risk}</span>
                <span className="cb-faint font-mono">· Owner: {activeInspect.owner}</span>
                <span
                  className="inline-flex items-center gap-1 font-mono font-semibold tabular-nums"
                  style={{ color: TREND_META[activeInspect.trend].textVar }}
                >
                  · <TrendGlyph trend={activeInspect.trend} size={12} />
                  {TREND_META[activeInspect.trend].shortLabel} ({formatSignedDelta(activeInspect.delta)} vs prior audit)
                </span>
              </div>
              <p className="cb-muted mt-1 leading-relaxed">
                <strong className="font-semibold text-[var(--cb-text)]">Impact:</strong> {activeInspect.impact} —{' '}
                <strong className="font-semibold text-[var(--cb-text)]">Mitigation:</strong> {activeInspect.mitigation}
              </p>
              <p className="cb-faint mt-1 leading-relaxed">
                <strong className="font-semibold text-[var(--cb-muted)]">Audit note:</strong>{' '}
                {activeInspect.auditDeltaNote}
              </p>
            </div>
            <div className="flex items-center gap-4 shrink-0 font-mono tabular-nums">
              <div>
                <span className="cb-faint block text-[10px] uppercase">Probability</span>
                <span className="text-sm font-bold">{activeInspect.probability}%</span>
              </div>
              <div>
                <span className="cb-faint block text-[10px] uppercase">Impact (Prev→Now)</span>
                <span className="text-sm font-bold">
                  <span className="cb-faint font-medium">{activeInspect.previousImpactScore}→</span>
                  {activeInspect.impactScore}
                </span>
              </div>
              <div>
                <span className="cb-faint block text-[10px] uppercase">Exposure</span>
                <span className="text-sm font-bold text-[var(--cb-primary-ink)]">{activeInspect.exposure}</span>
              </div>
            </div>
          </div>
        ) : (
          <p className="cb-muted">
            Hover or click any risk bubble (<span className="font-mono">R1–R8</span>) to inspect its probability, prior-vs-current audit impact delta, exposure index, and mitigation plan.
          </p>
        )}
      </div>
    </section>
  );
}
