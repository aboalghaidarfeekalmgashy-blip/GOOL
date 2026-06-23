import React from 'react';
import { Player } from '../types';

interface PlayerRadarChartProps {
  player: Player;
  lang: 'ar' | 'en';
}

export const PlayerRadarChart: React.FC<PlayerRadarChartProps> = ({ player, lang }) => {
  // Stats normalize caps
  const maxGoals = 30;
  const maxAssists = 20;
  const maxRating = 10;
  const maxCaps = 100;
  const maxAge = 40;

  // Values capped to maximums
  const vGoals = Math.min(player.goals, maxGoals);
  const vAssists = Math.min(player.assists, maxAssists);
  const vRating = Math.min(player.rating, maxRating);
  const vCaps = Math.min(player.caps || 0, maxCaps);
  const vAge = Math.min(player.age, maxAge);

  // Normalize to percentage 0 - 1
  const stats = [
    { labelAr: 'الأهداف', labelEn: 'Goals', pct: vGoals / maxGoals, value: player.goals },
    { labelAr: 'التمريرات', labelEn: 'Assists', pct: vAssists / maxAssists, value: player.assists },
    { labelAr: 'التقييم', labelEn: 'Rating', pct: vRating / maxRating, value: player.rating },
    { labelAr: 'المشاركة الدولية', labelEn: 'Caps', pct: vCaps / maxCaps, value: player.caps || 0 },
    { labelAr: 'العمر الرياضي', labelEn: 'Age/Exp', pct: vAge / maxAge, value: player.age },
  ];

  // SVG parameters
  const size = 200;
  const center = size / 2;
  const radius = size * 0.35; // 70px

  // Generate radar points
  // 5 vertices: angle = index * (2 * Math.PI / 5)
  const getCoordinates = (index: number, pct: number) => {
    const angle = index * (2 * Math.PI / 5) - Math.PI / 2; // offset by 90deg to start at top
    const r = radius * pct;
    const x = center + r * Math.cos(angle);
    const y = center + r * Math.sin(angle);
    return { x, y };
  };

  // Build grid concentric polygons (at levels 0.25, 0.5, 0.75, 1.0)
  const gridLevels = [0.25, 0.5, 0.75, 1.0];
  const gridPolygons = gridLevels.map((level) => {
    const p = [];
    for (let i = 0; i < 5; i++) {
      const coords = getCoordinates(i, level);
      p.push(`${coords.x},${coords.y}`);
    }
    return p.join(' ');
  });

  // Build player stat polygon
  const playerPolypoints = stats
    .map((stat, i) => {
      const coords = getCoordinates(i, Math.max(0.15, stat.pct)); // min 15% visual footprint so it remains visible
      return `${coords.x},${coords.y}`;
    })
    .join(' ');

  // Get labels coordinates
  const getLabelCoords = (index: number) => {
    const angle = index * (2 * Math.PI / 5) - Math.PI / 2;
    // push label slightly outside the border
    const r = radius * 1.35;
    const x = center + r * Math.cos(angle);
    const y = center + r * Math.sin(angle);
    return { x, y };
  };

  return (
    <div className="bg-[#030704] border border-emerald-950 p-4.5 rounded-2xl flex flex-col items-center space-y-4 shadow-inner" id="player-radar-card">
      <div className="flex items-center justify-between w-full">
        <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-400">
          🕸️ {lang === 'ar' ? 'التحليل التكتيكي العنكبوتي' : 'Tactical Spider Radar Analysis'}
        </span>
        <span className="text-[9px] bg-emerald-950 px-2 py-0.5 rounded text-slate-300 font-mono">
          {player.position}
        </span>
      </div>

      <div className="relative w-full flex justify-center">
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="overflow-visible">
          {/* Outer circular web guides */}
          {gridLevels.map((lvl, idx) => (
            <polygon
              key={idx}
              points={gridPolygons[idx]}
              fill="none"
              stroke="#0f5132"
              strokeWidth="0.5"
              strokeDasharray="2,2"
              className="opacity-40 animate-pulse"
            />
          ))}

          {/* Spoke lines */}
          {stats.map((_, i) => {
            const edge = getCoordinates(i, 1.0);
            return (
              <line
                key={i}
                x1={center}
                y1={center}
                x2={edge.x}
                y2={edge.y}
                stroke="#10b981"
                strokeWidth="0.75"
                className="opacity-30"
              />
            );
          })}

          {/* Player stats actual fill area */}
          <polygon
            points={playerPolypoints}
            fill="url(#radarGradient)"
            stroke="#10b981"
            strokeWidth="2"
            className="filter drop-shadow-[0_0_8px_rgba(16,185,129,0.35)]"
          />

          {/* Interactive Stat Point Dots */}
          {stats.map((stat, i) => {
            const coords = getCoordinates(i, Math.max(0.15, stat.pct));
            return (
              <g key={i}>
                <circle
                  cx={coords.x}
                  cy={coords.y}
                  r="3.5"
                  className="fill-amber-500 stroke-[#111822] stroke-2 cursor-help"
                  title={`${stat.labelEn}: ${stat.value}`}
                />
                {/* Micro numerical value badge */}
                <text
                  x={coords.x}
                  y={coords.y - 7}
                  textAnchor="middle"
                  className="fill-white font-mono font-bold text-[8.5px] select-none"
                >
                  {stat.value}
                </text>
              </g>
            );
          })}

          {/* Axes labels */}
          {stats.map((stat, i) => {
            const { x, y } = getLabelCoords(i);
            const isRightSide = x > center;
            const isTopOrBottom = Math.abs(x - center) < 15;
            const textAnchorStyle = isTopOrBottom ? 'middle' : isRightSide ? 'start' : 'end';
            return (
              <text
                key={i}
                x={x}
                y={y}
                textAnchor={textAnchorStyle}
                dy="3"
                className="fill-slate-350 text-[9.5px] font-sans font-bold"
              >
                {lang === 'ar' ? stat.labelAr : stat.labelEn}
              </text>
            );
          })}

          {/* Radar Gradient Definitions */}
          <defs>
            <radialGradient id="radarGradient" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#052e16" stopOpacity="0.4" />
              <stop offset="70%" stopColor="#10b981" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#34d399" stopOpacity="0.65" />
            </radialGradient>
          </defs>
        </svg>
      </div>

      {/* Stats explanation subtitle box */}
      <div className="grid grid-cols-5 gap-1 w-full text-center text-[9px] font-mono mt-2 pt-2 border-t border-emerald-950/40 divide-x divide-emerald-950/20">
        {stats.map((st, i) => (
          <div key={i} className="px-0.5">
            <span className="text-slate-500 block leading-tight">{lang === 'ar' ? st.labelAr : st.labelEn}</span>
            <span className="text-white font-bold block mt-0.5">{st.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
