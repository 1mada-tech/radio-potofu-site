import type { Season } from "@/lib/season";

// 鍋まわりの季節飾り。装飾のみ(aria-hidden / pointer-events:none)で、動きはない。
export default function PotSeasonDecor({ season }: { season: Season }) {
  if (season === "newyear") return <NewYearDecor />;
  if (season !== "xmas") return null;
  return (
    <>
      {/* 胴体に掛けたガーランド */}
      <svg className="pot-decor pot-decor--garland" viewBox="0 0 440 90" aria-hidden="true">
        <path d="M6 8 Q110 78 220 30" fill="none" stroke="#2f6b3a" strokeWidth="9" strokeLinecap="round" />
        <path d="M434 8 Q330 78 220 30" fill="none" stroke="#2f6b3a" strokeWidth="9" strokeLinecap="round" />
        <path d="M6 8 Q110 78 220 30" fill="none" stroke="#4f9a57" strokeWidth="3" strokeDasharray="2 7" strokeLinecap="round" />
        <path d="M434 8 Q330 78 220 30" fill="none" stroke="#4f9a57" strokeWidth="3" strokeDasharray="2 7" strokeLinecap="round" />
        {[
          [50, 38, "#d8362f"],
          [100, 52, "#f2c14e"],
          [150, 50, "#d8362f"],
          [290, 50, "#f2c14e"],
          [340, 52, "#d8362f"],
          [390, 38, "#f2c14e"],
        ].map(([x, y, c]) => (
          <g key={`${x}-${y}`}>
            <circle cx={x as number} cy={y as number} r="7" fill={c as string} />
            <circle cx={(x as number) - 2} cy={(y as number) - 2} r="2" fill="#fff" opacity="0.65" />
          </g>
        ))}
        {/* 中央のリボン */}
        <path d="M220 32 L194 18 L196 44 Z" fill="#d8362f" />
        <path d="M220 32 L246 18 L244 44 Z" fill="#d8362f" />
        <circle cx="220" cy="32" r="8" fill="#b02620" />
      </svg>
      {/* 左の取っ手にサンタ帽 */}
      <svg className="pot-decor pot-decor--hat" viewBox="0 0 70 62" aria-hidden="true">
        <path d="M8 52 Q10 14 44 8 Q56 8 60 22 Q50 20 46 34 L52 52 Z" fill="#d8362f" />
        <rect x="4" y="46" width="52" height="14" rx="7" fill="#fff" />
        <circle cx="58" cy="20" r="7" fill="#fff" />
      </svg>
      {/* 足もとのツリー */}
      <svg className="pot-decor pot-decor--tree" viewBox="0 0 64 100" aria-hidden="true">
        <rect x="27" y="82" width="10" height="16" fill="#7a4a22" />
        <polygon points="32,4 52,36 12,36" fill="#2f6b3a" />
        <polygon points="32,22 58,58 6,58" fill="#3b8048" />
        <polygon points="32,42 62,84 2,84" fill="#2f6b3a" />
        <polygon points="32,0 35,8 44,8 37,13 40,21 32,16 24,21 27,13 20,8 29,8" fill="#f2c14e" />
        <circle cx="26" cy="44" r="3.5" fill="#d8362f" />
        <circle cx="40" cy="64" r="3.5" fill="#f2c14e" />
        <circle cx="22" cy="72" r="3.5" fill="#d8362f" />
        <circle cx="46" cy="76" r="3.5" fill="#d8362f" />
        <circle cx="34" cy="30" r="3" fill="#f2c14e" />
      </svg>
    </>
  );
}

function Kadomatsu({ className }: { className: string }) {
  return (
    <svg className={`pot-decor ${className}`} viewBox="0 0 80 124" aria-hidden="true">
      {/* 松 */}
      <g stroke="#2a5a34" strokeWidth="3" strokeLinecap="round">
        <path d="M40 60 L8 34 M40 60 L12 52 M40 60 L6 66 M40 60 L72 34 M40 60 L68 52 M40 60 L74 66 M40 60 L40 20 M40 60 L24 24 M40 60 L56 24" />
      </g>
      {/* 竹(3本)。上端は斜めに切って、断面(中の空洞)が見えるようにする */}
      <g>
        <polygon points="14,108 14,60 26,50 26,108" fill="#5da45f" />
        <g transform="rotate(-40 20 55)">
          <ellipse cx="20" cy="55" rx="8.5" ry="4.6" fill="#f1dda0" stroke="#4f8a50" strokeWidth="1.2" />
          <ellipse cx="20" cy="55" rx="5" ry="2.3" fill="#7a5a2c" />
        </g>
        <polygon points="30,108 30,30 42,20 42,108" fill="#6bb36c" />
        <g transform="rotate(-40 36 25)">
          <ellipse cx="36" cy="25" rx="8.5" ry="4.6" fill="#f1dda0" stroke="#4f8a50" strokeWidth="1.2" />
          <ellipse cx="36" cy="25" rx="5" ry="2.3" fill="#7a5a2c" />
        </g>
        <polygon points="46,108 46,52 58,42 58,108" fill="#5da45f" />
        <g transform="rotate(-40 52 47)">
          <ellipse cx="52" cy="47" rx="8.5" ry="4.6" fill="#f1dda0" stroke="#4f8a50" strokeWidth="1.2" />
          <ellipse cx="52" cy="47" rx="5" ry="2.3" fill="#7a5a2c" />
        </g>
        <rect x="14" y="84" width="12" height="2" fill="#3f7a42" />
        <rect x="30" y="68" width="12" height="2" fill="#3f7a42" />
        <rect x="46" y="86" width="12" height="2" fill="#3f7a42" />
      </g>
      {/* 南天の実 */}
      <circle cx="60" cy="66" r="3" fill="#d8362f" />
      <circle cx="66" cy="72" r="3" fill="#d8362f" />
      <circle cx="12" cy="70" r="3" fill="#d8362f" />
      {/* 藁の巻き */}
      <rect x="8" y="96" width="56" height="22" rx="4" fill="#c9a45c" />
      <path d="M8 102 H64 M8 108 H64 M8 114 H64" stroke="#a37f3b" strokeWidth="2" />
      <rect x="8" y="104" width="56" height="3" fill="#d8362f" />
    </svg>
  );
}

function NewYearDecor() {
  return (
    <>
      {/* 胴体に渡したしめ縄と紙垂 */}
      <svg className="pot-decor pot-decor--garland" viewBox="0 0 440 90" aria-hidden="true">
        <path d="M6 8 Q220 84 434 8" fill="none" stroke="#c9a45c" strokeWidth="13" strokeLinecap="round" />
        <path d="M6 8 Q220 84 434 8" fill="none" stroke="#8d6b2a" strokeWidth="3" strokeDasharray="5 8" strokeLinecap="round" />
        {[
          [90, 50],
          [155, 62],
          [285, 62],
          [350, 50],
        ].map(([x, y]) => (
          <g key={x} fill="#fff" stroke="#d9d1bf" strokeWidth="1">
            <rect x={x} y={y} width="13" height="9" />
            <rect x={x + 6} y={y + 9} width="13" height="9" />
            <rect x={x} y={y + 18} width="13" height="9" />
            <rect x={x + 6} y={y + 27} width="13" height="9" />
          </g>
        ))}
        {/* 中央の橙と飾り */}
        <circle cx="220" cy="50" r="10" fill="#f08a24" />
        <path d="M220 38 q6 -8 12 -4 q-4 6 -12 4 z" fill="#3f8a46" />
        <path d="M208 66 Q220 62 232 66 L228 84 L212 84 Z" fill="#d8362f" />
      </svg>
      {/* 左の取っ手に鏡餅 */}
      <svg className="pot-decor pot-decor--mochi" viewBox="0 0 64 64" aria-hidden="true">
        <ellipse cx="32" cy="54" rx="26" ry="8" fill="#d8362f" />
        <ellipse cx="32" cy="46" rx="22" ry="11" fill="#fff" />
        <ellipse cx="32" cy="34" rx="15" ry="8" fill="#fff" />
        <ellipse cx="32" cy="46" rx="22" ry="11" fill="none" stroke="#e8e1d2" strokeWidth="1.5" />
        <circle cx="32" cy="22" r="8" fill="#f08a24" />
        <path d="M32 15 q5 -7 10 -3 q-3 5 -10 3 z" fill="#3f8a46" />
      </svg>
      {/* 両脇の門松 */}
      <Kadomatsu className="pot-decor--kado-left" />
      <Kadomatsu className="pot-decor--kado-right" />
    </>
  );
}
