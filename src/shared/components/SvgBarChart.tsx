import React from 'react';

export interface SvgBarItem {
  label: string;
  value: number | null;
}

interface SvgBarChartProps {
  title: string;
  description: string;
  items: SvgBarItem[];
  emptyLabel: string;
  unitLabel?: string;
}

const WIDTH = 100;
const HEIGHT = 64;
const BASELINE = 46;
const TOP = 8;

export const SvgBarChart: React.FC<SvgBarChartProps> = ({
  title,
  description,
  items,
  emptyLabel,
  unitLabel = 'registros',
}) => {
  const known = items.filter(
    (item): item is { label: string; value: number } =>
      item.value !== null && item.value !== undefined && !Number.isNaN(item.value)
  );
  const max = Math.max(1, ...known.map((item) => item.value));
  const hasData = known.length > 0 && known.some((item) => item.value > 0);
  const slot = known.length > 0 ? WIDTH / known.length : WIDTH;
  const barWidth = Math.min(14, slot * 0.55);

  return (
    <section aria-label={title} className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
      <h2 className="text-sm font-bold text-white">{title}</h2>
      <p className="mt-0.5 text-xs text-neutral-400">{description}</p>
      {hasData ? (
        <figure className="mt-3">
          <svg
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            role="img"
            aria-label={`${title}. ${known
              .map((item) => `${item.label}: ${item.value}`)
              .join(', ')}`}
            className="h-44 w-full"
          >
            <line
              x1="0"
              y1={BASELINE}
              x2={WIDTH}
              y2={BASELINE}
              stroke="rgba(255,255,255,0.12)"
              strokeWidth="0.4"
            />
            {known.map((item, index) => {
              const height = Math.max(
                item.value > 0 ? 1.5 : 0,
                ((BASELINE - TOP) * item.value) / max
              );
              const x = slot * index + (slot - barWidth) / 2;
              const y = BASELINE - height;
              return (
                <g key={item.label}>
                  <rect
                    x={x}
                    y={y}
                    width={barWidth}
                    height={height}
                    rx="0.8"
                    fill="url(#bustrack-bar-gradient)"
                  >
                    <title>{`${item.label}: ${item.value}`}</title>
                  </rect>
                  <text
                    x={x + barWidth / 2}
                    y={Math.max(TOP - 1, y - 1.5)}
                    textAnchor="middle"
                    fontSize="3.2"
                    fill="#d4d4d4"
                  >
                    {item.value}
                  </text>
                  <text
                    x={x + barWidth / 2}
                    y={BASELINE + 6}
                    textAnchor="end"
                    fontSize="3.1"
                    fill="#a3a3a3"
                    transform={`rotate(-28 ${x + barWidth / 2} ${BASELINE + 6})`}
                  >
                    {item.label.length > 16 ? `${item.label.slice(0, 15)}…` : item.label}
                  </text>
                </g>
              );
            })}
            <defs>
              <linearGradient id="bustrack-bar-gradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f87171" />
                <stop offset="100%" stopColor="#cf1b1b" />
              </linearGradient>
            </defs>
          </svg>
          <figcaption className="sr-only">
            Gráfica de barras de {title.toLowerCase()} en {unitLabel}.
          </figcaption>
          <ul className="sr-only">
            {known.map((item) => (
              <li key={item.label}>
                {item.label}: {item.value}
              </li>
            ))}
          </ul>
        </figure>
      ) : (
        <p className="mt-4 rounded-xl border border-white/10 bg-white/[0.02] px-3 py-4 text-xs text-neutral-400">
          {emptyLabel}
        </p>
      )}
    </section>
  );
};
