import React from 'react';

/**
 * Top-Right GPS Minimap
 * Maps world coordinates (x: -14..14, z: -56..18) onto a 140x160 SVG radar.
 */
export default function MinimapHUD({ playerPos, targetPos, playerYaw = 0, distanceMeters = 0 }) {
  const toMapX = (wx) => 70 + wx * 3.8;
  const toMapY = (wz) => 128 + wz * 2.1; // z=16 -> 161, z=-52 -> 18

  const px = Math.max(8, Math.min(132, toMapX(playerPos.x)));
  const py = Math.max(8, Math.min(152, toMapY(playerPos.z)));
  const tx = Math.max(8, Math.min(132, toMapX(targetPos[0])));
  const ty = Math.max(8, Math.min(152, toMapY(targetPos[2])));
  const deg = (-playerYaw * 180) / Math.PI;

  return (
    <div className="rounded-xl border border-cyan-400/50 bg-slate-950/85 p-2 shadow-xl shadow-cyan-950/40 backdrop-blur-md">
      <div className="mb-1 flex items-center justify-between px-1 font-mono text-[10px] text-cyan-300">
        <span>GPS RADAR</span>
        <span className="text-amber-300">{distanceMeters.toFixed(1)} m</span>
      </div>
      <svg width="140" height="160" viewBox="0 0 140 160" className="rounded-lg bg-[#0b152c]">
        {/* Grid lines */}
        <defs>
          <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(56,189,248,0.12)" strokeWidth="0.8" />
          </pattern>
        </defs>
        <rect width="140" height="160" fill="url(#grid)" />

        {/* Sky-Bridge (z: 6..18) */}
        <rect x={toMapX(-3.5)} y={toMapY(6)} width={26.6} height={25} fill="#1e3a8a" fillOpacity="0.45" stroke="#38bdf8" strokeWidth="0.8" />
        {/* Office (x: -10..10, z: -10..6) */}
        <rect x={toMapX(-10)} y={toMapY(-10)} width={76} height={33.6} fill="#1d4ed8" fillOpacity="0.35" stroke="#38bdf8" strokeWidth="1" />
        {/* Server Corridor (x: -3.5..3.5, z: -34..-10) */}
        <rect x={toMapX(-3.5)} y={toMapY(-34)} width={26.6} height={50.4} fill="#4c1d95" fillOpacity="0.4" stroke="#a855f7" strokeWidth="0.9" />
        {/* Anomaly Chamber (x: -8..8, z: -54..-34) */}
        <rect x={toMapX(-8)} y={toMapY(-54)} width={60.8} height={42} fill="#7f1d1d" fillOpacity="0.35" stroke="#f87171" strokeWidth="0.9" />

        {/* Route line */}
        <line x1={px} y1={py} x2={tx} y2={ty} stroke="#facc15" strokeWidth="1.2" strokeDasharray="3 3" opacity="0.75" />

        {/* Destination Marker */}
        <circle cx={tx} cy={ty} r="6" fill="rgba(250,204,21,0.28)" className="animate-ping" />
        <circle cx={tx} cy={ty} r="3.5" fill="#facc15" stroke="#ffffff" strokeWidth="1" />

        {/* Player Marker + Facing Triangle */}
        <g transform={`translate(${px}, ${py}) rotate(${deg})`}>
          <polygon points="0,-7 4.5,5 0,2.5 -4.5,5" fill="#00f0ff" stroke="#ffffff" strokeWidth="0.9" />
        </g>
      </svg>
    </div>
  );
}
