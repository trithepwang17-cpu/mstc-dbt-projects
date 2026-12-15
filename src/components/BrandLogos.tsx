import React from 'react';

/**
 * โลโก้วิทยาลัยเทคนิคแม่สอด (Mae Sot Technical College Emblem)
 */
export const MstcLogo: React.FC<{ className?: string }> = ({ className = 'h-10 w-10' }) => (
  <span
    className={`inline-flex items-center justify-center rounded-full overflow-hidden bg-white ring-1 ring-amber-400/60 shrink-0 ${className}`}
  >
    <img
      src="/mstc-logo.webp"
      alt="โลโก้วิทยาลัยเทคนิคแม่สอด"
      className="h-full w-full object-cover scale-[1.03]"
    />
  </span>
);

/**
 * โลโก้สาขาเทคโนโลยีธุรกิจดิจิทัล (Digital Business Technology Emblem)
 */
export const DbtLogo: React.FC<{ className?: string }> = ({ className = 'h-10 w-10' }) => (
  <svg viewBox="0 0 64 64" className={className} aria-label="โลโก้สาขาเทคโนโลยีธุรกิจดิจิทัล">
    <defs>
      <linearGradient id="dbtGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#0d9488" />
        <stop offset="100%" stopColor="#0284c7" />
      </linearGradient>
    </defs>
    <rect x="3" y="3" width="58" height="58" rx="16" fill="url(#dbtGrad)" stroke="#99f6e4" strokeWidth="2" />
    <rect x="15" y="18" width="34" height="22" rx="4" fill="rgba(255,255,255,0.15)" stroke="#ffffff" strokeWidth="2" />
    <path d="M22 33 L28 27 L33 31 L42 22" fill="none" stroke="#fef08a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="42" cy="22" r="2.5" fill="#fef08a" />
    <path d="M25 46 L39 46" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M32 40 L32 46" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
  </svg>
);
