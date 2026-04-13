import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useCountUp } from '../hooks/useCountUp';

interface DonutSegment {
  label: string;
  value: number;
  color: string;
  percentage: number;
}

interface DonutChartProps {
  data: DonutSegment[];
  size?: number;
  strokeWidth?: number;
}

const CenterTotal: React.FC<{ total: number }> = ({ total }) => {
  const { display } = useCountUp({
    end: total,
    duration: 2000,
    decimals: 0,
    prefix: '$',
    delay: 600,
  });

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
      <span className="text-text-muted text-xs font-inter font-medium uppercase tracking-wider mb-1">
        Total Spent
      </span>
      <span className="font-manrope text-3xl font-extrabold text-text-primary">
        {display}
      </span>
    </div>
  );
};

export const DonutChart: React.FC<DonutChartProps> = ({
  data,
  size = 260,
  strokeWidth = 32,
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 100);
    return () => clearTimeout(t);
  }, []);

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;
  const total = data.reduce((sum, d) => sum + d.value, 0);

  // Calculate stroke offsets
  let cumulativePercentage = 0;
  const segments = data.map((segment, i) => {
    const pct = (segment.value / total) * 100;
    const strokeDasharray = `${(pct / 100) * circumference} ${circumference}`;
    const strokeDashoffset = -((cumulativePercentage / 100) * circumference);
    cumulativePercentage += pct;
    return { ...segment, strokeDasharray, strokeDashoffset, pct, index: i };
  });

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Chart */}
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="transform -rotate-90">
          {/* Background ring */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="rgba(28, 28, 53, 0.8)"
            strokeWidth={strokeWidth}
          />

          {/* Data segments */}
          {segments.map((seg) => (
            <motion.circle
              key={seg.label}
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              stroke={seg.color}
              strokeWidth={hoveredIdx === seg.index ? strokeWidth + 6 : strokeWidth}
              strokeDasharray={mounted ? seg.strokeDasharray : `0 ${circumference}`}
              strokeDashoffset={seg.strokeDashoffset}
              strokeLinecap="butt"
              className="cursor-pointer transition-all duration-300"
              style={{
                filter: hoveredIdx === seg.index
                  ? `drop-shadow(0 0 12px ${seg.color})`
                  : 'none',
                opacity: hoveredIdx !== null && hoveredIdx !== seg.index ? 0.4 : 1,
                transition: 'stroke-dasharray 1.2s cubic-bezier(0.4, 0, 0.2, 1), stroke-width 0.3s ease, opacity 0.3s ease, filter 0.3s ease',
              }}
              onMouseEnter={() => setHoveredIdx(seg.index)}
              onMouseLeave={() => setHoveredIdx(null)}
            />
          ))}
        </svg>

        {/* Center label */}
        <CenterTotal total={total} />

        {/* Hover tooltip */}
        {hoveredIdx !== null && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute -top-2 left-1/2 -translate-x-1/2 -translate-y-full bg-bg-elevated border border-border rounded-xl px-4 py-2.5 shadow-elevated pointer-events-none z-10"
          >
            <div className="flex items-center gap-2 mb-1">
              <div
                className="w-2.5 h-2.5 rounded-full"
                style={{ background: data[hoveredIdx].color }}
              />
              <span className="text-text-primary text-sm font-inter font-semibold">
                {data[hoveredIdx].label}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-text-secondary text-xs font-inter">
                ${data[hoveredIdx].value.toLocaleString()}
              </span>
              <span className="text-accent-glow text-xs font-inter font-bold">
                {data[hoveredIdx].percentage}%
              </span>
            </div>
            {/* Arrow */}
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-full w-0 h-0 border-l-[6px] border-r-[6px] border-t-[6px] border-l-transparent border-r-transparent border-t-border" />
          </motion.div>
        )}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap justify-center gap-x-5 gap-y-2">
        {data.map((seg, i) => (
          <button
            key={seg.label}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all duration-200 ${
              hoveredIdx === i
                ? 'bg-bg-elevated border border-border'
                : 'border border-transparent hover:bg-bg-hover'
            }`}
            onMouseEnter={() => setHoveredIdx(i)}
            onMouseLeave={() => setHoveredIdx(null)}
          >
            <div
              className="w-2.5 h-2.5 rounded-full ring-2 ring-offset-1 ring-offset-bg-card"
              style={{ background: seg.color, boxShadow: hoveredIdx === i ? `0 0 8px ${seg.color}` : 'none' }}
            />
            <span className="text-xs font-inter font-medium text-text-secondary">
              {seg.label}
            </span>
            <span className="text-xs font-inter font-bold text-text-muted">
              {seg.percentage}%
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};
