import type { SystemId } from '../../data/types';
import { systemById } from '../../engine/bodyRules';

interface Props {
  activeSystem: SystemId | null;
  onSelect: (id: SystemId) => void;
  intensity: number;
}

const REGIONS: { id: SystemId; cx: number; cy: number; rx: number; ry: number; label: string }[] = [
  { id: 'nervous', cx: 100, cy: 26, rx: 17, ry: 19, label: 'Brain' },
  { id: 'respiratory', cx: 100, cy: 72, rx: 21, ry: 17, label: 'Lungs' },
  { id: 'cardiovascular', cx: 100, cy: 70, rx: 10, ry: 11, label: 'Heart' },
  { id: 'digestive', cx: 100, cy: 106, rx: 17, ry: 15, label: 'Digestive' },
  { id: 'muscular', cx: 71, cy: 85, rx: 12, ry: 26, label: 'Muscles' },
  { id: 'skeletal', cx: 129, cy: 85, rx: 12, ry: 26, label: 'Skeleton' },
];

/** Interactive illustrated anatomy — selectable system overlays. */
export default function AnatomyIllustration({ activeSystem, onSelect, intensity }: Props) {
  return (
    <div className="flex h-full flex-col items-center justify-center p-4">
      <svg viewBox="0 0 200 300" className="h-full max-h-[480px] w-auto" role="img" aria-label="Illustrated human anatomy with selectable body systems">
        {/* Body silhouette */}
        <g fill="#0b1f38" stroke="#1e3a5f" strokeWidth="1.5">
          <circle cx="100" cy="26" r="19" />
          <rect x="82" y="50" width="36" height="70" rx="16" />
          <rect x="56" y="55" width="14" height="62" rx="7" transform="rotate(8 63 86)" />
          <rect x="130" y="55" width="14" height="62" rx="7" transform="rotate(-8 137 86)" />
          <rect x="85" y="124" width="13" height="90" rx="7" />
          <rect x="102" y="124" width="13" height="90" rx="7" />
        </g>

        {REGIONS.map((r) => {
          const meta = systemById(r.id);
          const active = activeSystem === r.id;
          const color = active ? (intensity < 0.55 ? '#f43f5e' : meta.color) : '#16304f';
          return (
            <g key={r.id} onClick={() => onSelect(r.id)} className="cursor-pointer">
              <ellipse
                cx={r.cx}
                cy={r.cy}
                rx={r.rx}
                ry={r.ry}
                fill={color}
                fillOpacity={active ? 0.9 : 0.6}
                stroke={active ? meta.color : '#2563eb'}
                strokeWidth={active ? 2 : 1}
              >
                <animate
                  attributeName="fillOpacity"
                  values={active ? '0.9;0.65;0.9' : '0.6;0.45;0.6'}
                  dur={active ? '2s' : '3.4s'}
                  repeatCount="indefinite"
                />
              </ellipse>
              {(active || r.id === 'nervous') && (
                <text
                  x={r.cx}
                  y={r.cy - r.ry - 5}
                  textAnchor="middle"
                  fontSize="8"
                  fill={active ? meta.color : '#475569'}
                  fontWeight="600"
                >
                  {r.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <p className="mt-2 text-xs text-slate-500">Tap a region to select a body system</p>
    </div>
  );
}
