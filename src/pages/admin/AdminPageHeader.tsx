import React from 'react';
import type { LucideIcon } from 'lucide-react';

export const DemoDataBadge: React.FC<{ label?: string }> = ({ label = 'Datos de ejemplo' }) => (
  <span
    className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-300"
    title="Contenido ficticio de demostración"
  >
    <span className="h-1.5 w-1.5 rounded-full bg-amber-400" aria-hidden="true" />
    {label}
  </span>
);

export const LiveDataBadge: React.FC<{ label?: string }> = ({ label = 'Datos reales · API' }) => (
  <span
    className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-300"
    title="Datos obtenidos de la API central de BusTrack"
  >
    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
    {label}
  </span>
);

interface AdminPageHeaderProps {
  title: string;
  description: string;
  icon: LucideIcon;
  badge?: React.ReactNode;
}

export const AdminPageHeader: React.FC<AdminPageHeaderProps> = ({
  title,
  description,
  icon: Icon,
  badge,
}) => (
  <div className="flex flex-col gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-start sm:justify-between">
    <div className="flex items-start gap-4">
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#cf1b1b]/30 bg-[#cf1b1b]/10 text-rose-400">
        <Icon className="h-6 w-6" aria-hidden="true" />
      </div>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl">{title}</h1>
          {badge ?? <DemoDataBadge />}
        </div>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-neutral-400">{description}</p>
      </div>
    </div>
  </div>
);
