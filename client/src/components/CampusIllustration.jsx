import React from 'react';

const COLUMN_CENTERS = [156, 197, 238, 279, 320, 361, 402, 443, 484];
const LEFT_WING_SLITS = [50, 72, 94, 116];
const RIGHT_WING_SLITS = [524, 546, 568, 590];
const FRIEZE_TICKS = [156, 197, 238, 279, 320, 361, 402, 443, 484];

export default function CampusIllustration({ className = '' }) {
  return (
    <svg
      viewBox="0 0 640 380"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Classical college campus building line illustration"
      className={`h-auto w-full max-w-2xl ${className}`}
    >
      <style>{`
        .campus-stroke {
          stroke-dasharray: 1000;
          stroke-dashoffset: 1000;
          animation: campusDrawIn 1.5s ease-out forwards;
        }
        @keyframes campusDrawIn {
          to {
            stroke-dashoffset: 0;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .campus-stroke {
            animation: none;
            stroke-dashoffset: 0;
          }
        }
      `}</style>

      <g
        stroke="#1F5135"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      >
        {/* Central clock tower / cupola above pediment */}
        <line pathLength="1000" className="campus-stroke" x1="320" y1="22" x2="320" y2="38" />
        <path pathLength="1000" className="campus-stroke" d="M 296 52 L 320 38 L 344 52" />
        <line pathLength="1000" className="campus-stroke" x1="294" y1="52" x2="346" y2="52" />
        <line pathLength="1000" className="campus-stroke" x1="300" y1="52" x2="300" y2="86" />
        <line pathLength="1000" className="campus-stroke" x1="340" y1="52" x2="340" y2="86" />
        <line pathLength="1000" className="campus-stroke" x1="308" y1="60" x2="308" y2="80" />
        <line pathLength="1000" className="campus-stroke" x1="332" y1="60" x2="332" y2="80" />
        <circle pathLength="1000" className="campus-stroke" cx="320" cy="68" r="6" />

        {/* Wide triangular pediment roof */}
        <path pathLength="1000" className="campus-stroke" d="M 126 140 L 320 86 L 514 140 Z" />
        <path pathLength="1000" className="campus-stroke" d="M 164 134 L 320 94 L 476 134 Z" />
        <line pathLength="1000" className="campus-stroke" x1="252" y1="114" x2="252" y2="134" />
        <line pathLength="1000" className="campus-stroke" x1="286" y1="104" x2="286" y2="134" />
        <line pathLength="1000" className="campus-stroke" x1="320" y1="94" x2="320" y2="134" />
        <line pathLength="1000" className="campus-stroke" x1="354" y1="104" x2="354" y2="134" />
        <line pathLength="1000" className="campus-stroke" x1="388" y1="114" x2="388" y2="134" />

        {/* Entablature (thin horizontal band under pediment) */}
        <line pathLength="1000" className="campus-stroke" x1="134" y1="146" x2="506" y2="146" />
        <line pathLength="1000" className="campus-stroke" x1="138" y1="154" x2="502" y2="154" />
        {FRIEZE_TICKS.map((x) => (
          <line
            key={`tick-${x}`}
            pathLength="1000"
            className="campus-stroke"
            x1={x}
            y1="146"
            x2={x}
            y2="154"
          />
        ))}

        {/* 9 tall columns as pairs of thin vertical lines */}
        {COLUMN_CENTERS.map((x) => (
          <g key={`col-${x}`}>
            <line pathLength="1000" className="campus-stroke" x1={x - 7} y1="158" x2={x + 7} y2="158" />
            <line pathLength="1000" className="campus-stroke" x1={x - 4} y1="158" x2={x - 4} y2="316" />
            <line pathLength="1000" className="campus-stroke" x1={x + 4} y1="158" x2={x + 4} y2="316" />
            <line pathLength="1000" className="campus-stroke" x1={x - 7} y1="316" x2={x + 7} y2="316" />
          </g>
        ))}

        {/* Central entrance frame behind columns */}
        <path pathLength="1000" className="campus-stroke" d="M 298 320 L 298 250 L 342 250 L 342 320" />
        <line pathLength="1000" className="campus-stroke" x1="320" y1="250" x2="320" y2="320" />

        {/* Left side wing */}
        <line pathLength="1000" className="campus-stroke" x1="28" y1="188" x2="142" y2="188" />
        <line pathLength="1000" className="campus-stroke" x1="32" y1="196" x2="142" y2="196" />
        <line pathLength="1000" className="campus-stroke" x1="32" y1="188" x2="32" y2="320" />
        <line pathLength="1000" className="campus-stroke" x1="142" y1="154" x2="142" y2="320" />
        {LEFT_WING_SLITS.map((x) => (
          <g key={`lw-${x}`}>
            <rect pathLength="1000" className="campus-stroke" x={x - 3} y="212" width="6" height="36" />
            <rect pathLength="1000" className="campus-stroke" x={x - 3} y="264" width="6" height="36" />
          </g>
        ))}

        {/* Right side wing */}
        <line pathLength="1000" className="campus-stroke" x1="498" y1="188" x2="612" y2="188" />
        <line pathLength="1000" className="campus-stroke" x1="498" y1="196" x2="608" y2="196" />
        <line pathLength="1000" className="campus-stroke" x1="608" y1="188" x2="608" y2="320" />
        <line pathLength="1000" className="campus-stroke" x1="498" y1="154" x2="498" y2="320" />
        {RIGHT_WING_SLITS.map((x) => (
          <g key={`rw-${x}`}>
            <rect pathLength="1000" className="campus-stroke" x={x - 3} y="212" width="6" height="36" />
            <rect pathLength="1000" className="campus-stroke" x={x - 3} y="264" width="6" height="36" />
          </g>
        ))}

        {/* Wide base with 3 thin horizontal steps */}
        <line pathLength="1000" className="campus-stroke" x1="24" y1="320" x2="616" y2="320" />
        <line pathLength="1000" className="campus-stroke" x1="18" y1="332" x2="622" y2="332" />
        <line pathLength="1000" className="campus-stroke" x1="12" y1="344" x2="628" y2="344" />
        <line pathLength="1000" className="campus-stroke" x1="6" y1="356" x2="634" y2="356" />

        <line pathLength="1000" className="campus-stroke" x1="24" y1="320" x2="24" y2="332" />
        <line pathLength="1000" className="campus-stroke" x1="616" y1="320" x2="616" y2="332" />
        <line pathLength="1000" className="campus-stroke" x1="18" y1="332" x2="18" y2="344" />
        <line pathLength="1000" className="campus-stroke" x1="622" y1="332" x2="622" y2="344" />
        <line pathLength="1000" className="campus-stroke" x1="12" y1="344" x2="12" y2="356" />
        <line pathLength="1000" className="campus-stroke" x1="628" y1="344" x2="628" y2="356" />
      </g>
    </svg>
  );
}
