import type { Season } from "@/lib/season";

// 鍋まわりの季節飾り。装飾のみ(aria-hidden / pointer-events:none)で、動きはない。
export default function PotSeasonDecor({ season }: { season: Season }) {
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
