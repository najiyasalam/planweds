import React from 'react';

export function PlanWedsLogo({ className = '' }) {
  return (
    <div className={`inline-flex items-center gap-2 ${className}`.trim()}>
      <svg
        width="36"
        height="36"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect
          x="1"
          y="1"
          width="34"
          height="34"
          rx="10"
          fill="#FAF7F2"
          stroke="#D4BC8B"
          strokeWidth="1.5"
        />
        <circle
          cx="15"
          cy="18"
          r="8"
          stroke="#9C7B3E"
          strokeWidth="1.8"
        />
        <circle
          cx="21"
          cy="18"
          r="8"
          stroke="#C8A96B"
          strokeWidth="1.8"
        />
      </svg>
      <span className="font-serif text-2xl font-semibold tracking-tight text-stone-800">
        Plan<span className="text-[#9C7B3E]">Weds</span>
      </span>
    </div>
  );
}
