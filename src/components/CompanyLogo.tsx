import { useState } from 'react';

interface CompanyLogoProps {
  size?: 'sm' | 'md' | 'lg';
}

export function CompanyLogo({ size = 'md' }: CompanyLogoProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const sizeClasses =
    size === 'sm'
      ? 'h-8 px-2 py-1'
      : size === 'lg'
        ? 'h-16 px-3.5 py-2'
        : 'h-10 px-2.5 py-1';

  return (
    <div
      className={`inline-flex items-center justify-center rounded-lg bg-white/95 shadow-sm ring-1 ring-slate-200/80 shrink-0 ${sizeClasses}`}
      title="PT. Samudera Berlian Intan"
    >
      {!imgFailed ? (
        <img
          src="./assets/aistudio/image_5c2cd1d2.png"
          alt="PT. Samudera Berlian Intan"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-auto object-contain"
        />
      ) : (
        <span className="font-display text-xs font-bold tracking-tight text-sky-700 whitespace-nowrap">
          PT. SAMUDERA BERLIAN INTAN
        </span>
      )}
    </div>
  );
}
