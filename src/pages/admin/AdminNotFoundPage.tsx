import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, ArrowLeft } from 'lucide-react';

export const AdminNotFoundPage: React.FC = () => {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="max-w-md rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#cf1b1b]/30 bg-[#cf1b1b]/10 text-rose-400">
          <Compass className="h-7 w-7" aria-hidden="true" />
        </div>
        <h1 className="mt-4 text-xl font-extrabold text-white">Sección no encontrada</h1>
        <p className="mt-2 text-sm text-neutral-400">
          La sección administrativa solicitada no existe o todavía no forma parte del panel.
        </p>
        <Link
          to="/admin/dashboard"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#cf1b1b] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#900d0d]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Volver al dashboard
        </Link>
      </div>
    </div>
  );
};
