import React, { useState, useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { TrendingUp, Sparkles, HelpCircle } from 'lucide-react';

interface DataPoint {
  week: string;
  score: number;
}

interface D3ScoreGrowthChartProps {
  completedLessonsCount: number;
  savedReportsCount: number;
  currentScore: number;
}

export function D3ScoreGrowthChart({
  completedLessonsCount,
  savedReportsCount,
  currentScore
}: D3ScoreGrowthChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 500, height: 220 });
  const [hoveredPoint, setHoveredPoint] = useState<DataPoint | null>(null);
  const [hoverCoords, setHoverCoords] = useState<{ x: number; y: number } | null>(null);

  // Monitor element dimension changes to sustain responsiveness
  useEffect(() => {
    if (!containerRef.current) return;
    const resizeObserver = new ResizeObserver((entries) => {
      if (!entries || entries.length === 0) return;
      const { width } = entries[0].contentRect;
      setDimensions({
        width: Math.max(width, 260),
        height: 220
      });
    });
    resizeObserver.observe(containerRef.current);
    return () => resizeObserver.disconnect();
  }, []);

  // Generate simulated history curve matching the user's active compliance milestones
  const lessonBoost = completedLessonsCount * 10;
  const reportBoost = savedReportsCount * 2;
  const totalBoost = lessonBoost + reportBoost;

  const data: DataPoint[] = [
    { week: 'Wk 1', score: 65 },
    { week: 'Wk 2', score: Math.min(100, Math.round(65 + totalBoost * 0.15)) },
    { week: 'Wk 3', score: Math.min(100, Math.round(65 + totalBoost * 0.42)) },
    { week: 'Wk 4', score: Math.min(100, Math.round(65 + totalBoost * 0.68)) },
    { week: 'Wk 5', score: Math.min(100, Math.round(65 + totalBoost * 0.88)) },
    { week: 'Wk 6', score: currentScore }
  ];

  // Margins
  const margin = { top: 30, right: 24, bottom: 35, left: 40 };
  const { width, height } = dimensions;

  // D3 Scales
  const xScale = d3.scalePoint<string>()
    .domain(data.map(d => d.week))
    .range([margin.left, width - margin.right]);

  const yScale = d3.scaleLinear()
    .domain([50, 100])
    .range([height - margin.bottom, margin.top]);

  // Generators
  const linePathGenerator = d3.line<DataPoint>()
    .x(d => xScale(d.week) || 0)
    .y(d => yScale(d.score))
    .curve(d3.curveMonotoneX);

  const areaPathGenerator = d3.area<DataPoint>()
    .x(d => xScale(d.week) || 0)
    .y0(height - margin.bottom)
    .y1(d => yScale(d.score))
    .curve(d3.curveMonotoneX);

  const linePath = linePathGenerator(data) || '';
  const areaPath = areaPathGenerator(data) || '';

  // Get professional insight messages for the current hovered weeks
  const getWeeklyInsight = (point: DataPoint, idx: number) => {
    if (point.score <= 65) {
      return "Initial medical dashboard configuration. Core translation modules activated.";
    }
    if (point.score < 75) {
      return "Understanding basic bio-analogies. Replaced clinical terms with humbler guidelines.";
    }
    if (point.score < 85) {
      return "Acquired multiple specialties. Daily symptom compliance and risk matrices applied.";
    }
    if (point.score < 95) {
      return "High comprehensive ability. Able to explain complex illnesses in native dialetic guides.";
    }
    return "Advanced health specialist status achieved! Maximized clinic compliance.";
  };

  const xTicks = data.map(d => ({
    value: d.week,
    x: xScale(d.week) || 0
  }));

  const yTicks = yScale.ticks(5).map(value => ({
    value,
    y: yScale(value)
  }));

  return (
    <div className="bg-gradient-to-b from-brand-500/5 to-black/25 border border-white/5 rounded-2xl p-4.5 space-y-3 relative overflow-hidden">
      
      {/* Decorative subtle header info */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <TrendingUp className="w-4 h-4 text-emerald-400 animate-pulse" />
          <span className="text-[10.5px] uppercase font-black text-rose-350 tracking-wider">
            D3 Real-time Growth Curve
          </span>
        </div>
        <div className="text-[9.5px] font-mono text-gray-400 flex items-center gap-1 bg-black/40 px-2 py-0.5 rounded border border-white/5">
          <Sparkles className="w-3 h-3 text-brand-400" />
          Interactive Telemetry
        </div>
      </div>

      <p className="text-[10px] text-gray-350 leading-relaxed max-w-xl">
        This interactive graph traces your health awareness velocity across active learning periods. Hover on data nodes to decode weekly analytics.
      </p>

      {/* SVG Canvas Container */}
      <div ref={containerRef} className="w-full relative mt-2 select-none h-[220px]">
        <svg 
          width={width} 
          height={height} 
          className="overflow-visible"
        >
          {/* Gradients */}
          <defs>
            <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#d946ef" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#d946ef" stopOpacity="0.0" />
            </linearGradient>
            
            <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#ec4899" />
              <stop offset="50%" stopColor="#d946ef" />
              <stop offset="100%" stopColor="#a855f7" />
            </linearGradient>

            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Guidelines / Grids */}
          {yTicks.map((tick, i) => (
            <g key={`y-grid-${i}`} className="opacity-25">
              <line 
                x1={margin.left} 
                y1={tick.y} 
                x2={width - margin.right} 
                y2={tick.y} 
                stroke="#475569" 
                strokeWidth={1}
                strokeDasharray="3,3"
              />
              <text
                x={margin.left - 8}
                y={tick.y + 4}
                className="fill-gray-400 text-[8.5px] font-mono font-extrabold text-right"
                textAnchor="end"
              >
                {tick.value}%
              </text>
            </g>
          ))}

          {/* X Axis Labels */}
          {xTicks.map((tick, i) => (
            <g key={`x-tick-${i}`}>
              <line
                x1={tick.x}
                y1={height - margin.bottom}
                x2={tick.x}
                y2={height - margin.bottom + 4}
                stroke="#475569"
                strokeWidth={1}
                className="opacity-40"
              />
              <text
                x={tick.x}
                y={height - margin.bottom + 16}
                className="fill-gray-400 text-[8.5px] font-mono font-black"
                textAnchor="middle"
              >
                {tick.value}
              </text>
            </g>
          ))}

          {/* Area under curve */}
          <path 
            d={areaPath} 
            fill="url(#areaGrad)" 
            className="transition-all duration-300"
          />

          {/* The Stroke Line */}
          <path 
            d={linePath} 
            fill="none" 
            stroke="url(#lineGrad)" 
            strokeWidth={2.5}
            className="transition-all duration-300"
            filter="url(#glow)"
          />

          {/* Interactive Circle Nodes */}
          {data.map((point, i) => {
            const cx = xScale(point.week) || 0;
            const cy = yScale(point.score);
            const isLatest = i === data.length - 1;
            const isHovered = hoveredPoint?.week === point.week;

            return (
              <g key={`point-${i}`}>
                {/* Outer concentric pulsing indicator for the latest/current node */}
                {isLatest && !isHovered && (
                  <circle 
                    cx={cx}
                    cy={cy}
                    r={8}
                    fill="none"
                    stroke="#fb7185"
                    strokeWidth={1.5}
                    className="animate-ping opacity-60"
                  />
                )}

                {/* Larger invisible touch targets for supreme usability */}
                <circle
                  cx={cx}
                  cy={cy}
                  r={16}
                  fill="transparent"
                  className="cursor-pointer"
                  onMouseEnter={(e) => {
                    setHoveredPoint(point);
                    setHoverCoords({ x: cx, y: cy });
                  }}
                  onMouseLeave={() => {
                    setHoveredPoint(null);
                    setHoverCoords(null);
                  }}
                />

                {/* Visible indicator circle */}
                <circle
                  cx={cx}
                  cy={cy}
                  r={isHovered ? 6 : 4}
                  fill={isHovered ? '#fb7185' : '#e879f9'}
                  stroke="#1e1b4b"
                  strokeWidth={1.5}
                  className="transition-all duration-200 cursor-pointer pointer-events-none"
                  filter={isHovered ? "url(#glow)" : undefined}
                />
              </g>
            );
          })}
        </svg>

        {/* Floating Tooltip Box */}
        {hoveredPoint && hoverCoords && (
          <div 
            className="absolute z-10 bg-slate-900/95 border border-brand-500/35 p-3 rounded-xl shadow-2xl backdrop-blur-md text-left transition-all duration-150 pointer-events-none max-w-[210px] space-y-1"
            style={{
              left: `${Math.min(width - 225, Math.max(10, hoverCoords.x - 105))}px`,
              top: `${Math.min(height - 110, Math.max(5, hoverCoords.y - 115))}px`
            }}
          >
            <div className="flex items-center justify-between">
              <span className="text-[8.5px] font-black uppercase text-gray-400">
                {hoveredPoint.week} Status
              </span>
              <span className="text-[9px] font-black uppercase text-emerald-400">
                {hoveredPoint.score}% Score
              </span>
            </div>
            
            <div className="text-[10px] font-black text-white leading-tight">
              {hoveredPoint.score === 65 ? "Baseline Participant" : `Level ${hoveredPoint.score >= 85 ? 'Expert' : 'Practitioner'}`}
            </div>
            
            <p className="text-[9px] text-gray-300 leading-normal font-medium">
              {getWeeklyInsight(hoveredPoint, data.indexOf(hoveredPoint))}
            </p>
          </div>
        )}
      </div>

      {/* Mini Legend */}
      <div className="flex justify-center gap-6 pt-1 text-[9px] font-bold text-gray-400 uppercase tracking-widest leading-none">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-brand-500 inline-block border border-black/35" />
          Awareness Progression
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-0.5 border-t-2 border-dashed border-gray-600 inline-block" />
          Clinical Milestones
        </div>
      </div>

    </div>
  );
}
