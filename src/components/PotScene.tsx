"use client";

import { useEffect, useRef, useState } from "react";
import Creature from "@/components/Creature";
import CreatureFace from "@/components/CreatureFace";
import ShareCreatureButton from "@/components/ShareCreatureButton";
import ShareCardModal from "@/components/ShareCardModal";
import PotSeasonDecor from "@/components/PotSeasonDecor";
import { resolveSeason, type Season } from "@/lib/season";
import {
  derivePositions,
  deriveLabelLevels,
  deriveName,
  elapsedDays,
  daysLeft,
  POT_LIFESPAN_DAYS,
  CREATURE_TOP_DIAMETER,
  CREATURE_LEFT_DIAMETER,
  COMFORTABLE_COUNT,
} from "@/lib/creature";
import { formatDate, formatDateTime } from "@/lib/date";
import type { PotCreature } from "@/lib/potCreatures";

// 経過日数(丸め)に応じて1日ごとに一段階ずつ縮んでいく。
// 寿命を迎える頃には半分のサイズになる。
function creatureScale(createdAt: string): number {
  const wholeDays = Math.floor(elapsedDays(createdAt));
  return Math.max(0.5, 1 - 0.5 * (wholeDays / POT_LIFESPAN_DAYS));
}

// .pot__opening(480x150)に固定位置で配置されている「キャラ以外の具材」
// (にんじん・キャベツ)。CSS側の top/left/width/height と同じ値。
const OPENING_WIDTH = 480;
const OPENING_HEIGHT = 150;
const VEG_ITEMS = [
  { key: "carrot-1", top: 30, left: 40, width: 30, height: 30 },
  { key: "carrot-2", top: 105, left: 70, width: 20, height: 20 },
  { key: "cabbage", top: 95, left: 340, width: 38, height: 26 },
] as const;

// キャラ本体のおおよその半径(px)。derivePositions側のCREATURE_TOP/LEFT_DIAMETERと揃えてある。
const CREATURE_HALF_WIDTH = (CREATURE_LEFT_DIAMETER / 100) * OPENING_WIDTH * 0.5;
const CREATURE_HALF_HEIGHT = (CREATURE_TOP_DIAMETER / 100) * OPENING_HEIGHT * 0.5;

// キャラがこの具材に重なっているかどうか(px同士の楕円近似での当たり判定)。
function isCreatureOverVeg(
  creature: { top: number; left: number },
  veg: (typeof VEG_ITEMS)[number],
): boolean {
  const creaturePx = {
    top: (creature.top / 100) * OPENING_HEIGHT,
    left: (creature.left / 100) * OPENING_WIDTH,
  };
  const vegCenter = {
    top: veg.top + veg.height / 2,
    left: veg.left + veg.width / 2,
  };
  const dx = creaturePx.left - vegCenter.left;
  const dy = creaturePx.top - vegCenter.top;
  const rx = CREATURE_HALF_WIDTH + veg.width / 2;
  const ry = CREATURE_HALF_HEIGHT + veg.height / 2;
  return (dx / rx) ** 2 + (dy / ry) ** 2 < 1;
}

export default function PotScene({
  creatures,
  tooltipLifespanTemplate,
}: {
  creatures: PotCreature[];
  tooltipLifespanTemplate: string;
}) {
  // SNS投稿用のスクショに時刻が写るよう、現状報告として見える位置に
  // 現在時刻を表示する(1分ごとに更新)。
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  // 季節の飾り付け。日付範囲で自動、?season=xmas でプレビュー。
  const [season, setSeason] = useState<Season | null>(null);
  useEffect(() => {
    setSeason(resolveSeason(window.location.search, new Date()));
  }, []);

  const [hoveredId, setHoveredId] = useState<number | null>(null);
  // ホバーが外れてツールチップ(hoveredId)自体は閉じても、プレビューは
  // 出したままにしたいので、鍋カード内容ごとここに保持しておく
  // (ツールチップのJSXは{hovered && ...}で丸ごと外れるため、その中に
  // 状態を置くとプレビューも一緒に消えてしまう)。
  const [previewCreature, setPreviewCreature] = useState<PotCreature | null>(null);
  const potRef = useRef<HTMLDivElement>(null);
  // キャラからツールチップ(「画像を保存」ボタン等)へポインタを移動する間、
  // キャラ本体からは一旦外れるため、即座に閉じるとボタンまで辿り着けない。
  // 少し待ってから閉じることで、その間にツールチップ側へポインタが入れば
  // cancelCloseでキャンセルされ、開いたままになる。
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cancelClose = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };
  const scheduleClose = (id: number) => {
    cancelClose();
    closeTimerRef.current = setTimeout(() => {
      setHoveredId((current) => (current === id ? null : current));
    }, 200);
  };
  useEffect(() => cancelClose, []);

  // 待機列は、鍋が横に並ぶ画面(PC)では奥行きのある斜めの列、
  // 鍋の下に落ちる画面(スマホ、はしごのCSSと同じ800px基準)では
  // はしごの下端から横一列に並べる見せ方に切り替える。
  const [isNarrowQueue, setIsNarrowQueue] = useState(false);
  useEffect(() => {
    const mql = window.matchMedia("(max-width: 800px)");
    const update = () => setIsNarrowQueue(mql.matches);
    update();
    mql.addEventListener("change", update);
    return () => mql.removeEventListener("change", update);
  }, []);

  // タップで開いている間、鍋の外側(ページのどこでも)をタップ/クリックしたら
  // 閉じる。.pot-sceneのonClickだけだと、鍋の外の別のセクションをタップ
  // した時に閉じられないため、documentレベルで見ている。
  useEffect(() => {
    if (hoveredId === null) return;
    function handleOutside(event: MouseEvent) {
      if (potRef.current && !potRef.current.contains(event.target as Node)) {
        setHoveredId(null);
      }
    }
    document.addEventListener("click", handleOutside);
    return () => document.removeEventListener("click", handleOutside);
  }, [hoveredId]);

  // creaturesは古い順(入った順)。鍋が手狭になりすぎないよう、
  // 実際に鍋の中に入れるのは最初のCOMFORTABLE_COUNT匹までとし、
  // それ以降は鍋の横の待機列に並ばせる(先に入った誰かが溶けて空きが
  // 出れば、次の描画で自動的に繰り上がって鍋に入る)。
  const inPot = creatures.slice(0, COMFORTABLE_COUNT);
  const waiting = creatures.slice(COMFORTABLE_COUNT);

  const positions = derivePositions(
    inPot.map((creature, i) => ({ poem: creature.poem, index: creature.id ?? i })),
  );
  const labelLevels = deriveLabelLevels(positions);
  const positioned = inPot.map((creature, i) => ({
    creature,
    labelLevel: labelLevels[i],
    ...positions[i],
  }));
  const hovered = positioned.find((p) => p.creature.id === hoveredId) ?? null;

  const visibleVeg = VEG_ITEMS.filter(
    (veg) => !positioned.some(({ top, left }) => isCreatureOverVeg({ top, left }, veg)),
  );

  return (
    <div className="pot-scene">
      {now && <p className="pot-scene__timestamp">{formatDateTime(now.toISOString())}</p>}
      <div className="pot" ref={potRef}>
        <span className="pot__steam pot__steam--1" aria-hidden="true" />
        <span className="pot__steam pot__steam--2" aria-hidden="true" />
        <span className="pot__steam pot__steam--3" aria-hidden="true" />

        <div className="pot__ground-shadow" aria-hidden="true" />
        <div className="pot__fire" aria-hidden="true">
          <svg className="pot__flame-svg" viewBox="0 0 100 100" preserveAspectRatio="none">
            <defs>
              <linearGradient id="pot-flame-outer" x1="0" y1="1" x2="0" y2="0">
                <stop offset="0" stopColor="#b81c1c" />
                <stop offset="0.65" stopColor="#f0791b" />
                <stop offset="1" stopColor="#ffce54" />
              </linearGradient>
              <linearGradient id="pot-flame-inner" x1="0" y1="1" x2="0" y2="0">
                <stop offset="0" stopColor="#f0791b" />
                <stop offset="0.55" stopColor="#ffce54" />
                <stop offset="1" stopColor="#fff6df" />
              </linearGradient>
            </defs>
            <polygon
              fill="url(#pot-flame-outer)"
              points="50,0 63,14 54,24 72,32 78,54 64,58 72,76 50,100 28,76 36,58 22,54 28,32 46,24 37,14"
            />
            <polygon
              fill="url(#pot-flame-inner)"
              points="50,26 56.76,36.36 52.08,43.76 61.44,49.68 64.56,65.96 57.28,68.92 61.44,82.24 50,100 38.56,82.24 42.72,68.92 35.44,65.96 38.56,49.68 47.92,43.76 43.24,36.36"
            />
          </svg>
        </div>
        <div className="pot__handle pot__handle--left" aria-hidden="true" />
        <div className="pot__handle pot__handle--right" aria-hidden="true" />
        <div className="pot__rim-shadow" aria-hidden="true" />
        <div className="pot__wall" aria-hidden="true" />
        {season && <PotSeasonDecor season={season} />}

        <div className="pot__opening">
          <span className="pot__ripple pot__ripple--1" aria-hidden="true" />
          <span className="pot__ripple pot__ripple--2" aria-hidden="true" />
          <span className="pot__ripple pot__ripple--3" aria-hidden="true" />
          <span className="pot__ripple pot__ripple--4" aria-hidden="true" />
          {visibleVeg.some((v) => v.key === "carrot-1") && (
            <span className="pot__veg pot__veg--carrot pot__veg--carrot-1" aria-hidden="true" />
          )}
          {visibleVeg.some((v) => v.key === "carrot-2") && (
            <span className="pot__veg pot__veg--carrot pot__veg--carrot-2" aria-hidden="true" />
          )}
          {visibleVeg.some((v) => v.key === "cabbage") && (
            <span className="pot__veg pot__veg--cabbage" aria-hidden="true" />
          )}

          {positioned.length === 0 ? (
            <p className="pot__empty">まだ誰も入っていません。最初の一匹を投稿してみませんか？</p>
          ) : (
            positioned.map(({ creature, top, left, labelLevel }) => (
              <Creature
                key={creature.id}
                poem={creature.poem}
                createdAt={creature.createdAt}
                honorific={creature.honorific}
                entryNumber={creature.entryNumber}
                top={top}
                left={left}
                scale={creatureScale(creature.createdAt)}
                labelLevel={labelLevel}
                onHoverStart={() => {
                  cancelClose();
                  setHoveredId(creature.id);
                }}
                onHoverEnd={() => scheduleClose(creature.id)}
                // タップ時、先にonHoverStart(onMouseEnter由来)がhoveredIdを
                // セットしてしまっていることがあるため、ここでは常に開く
                // (トグルにすると直後に閉じてしまうことがある)。
                // 閉じるのは外側タップ(.pot-sceneのonClick)に任せる。
                onTap={() => setHoveredId(creature.id)}
              />
            ))
          )}
        </div>

        {hovered && (
          <div
            className="pot__tooltip"
            style={{
              // pot__openingは鍋(480x380)の上部150px分なので、%表示を鍋全体の座標系に変換する。
              top: `${(hovered.top * 150) / 380}%`,
              left: `${hovered.left}%`,
            }}
            onMouseEnter={cancelClose}
            onMouseLeave={() => scheduleClose(hovered.creature.id)}
          >
            <div className="pot__tooltip-head">
              <span className="pot__tooltip-face" aria-hidden="true">
                <CreatureFace poem={hovered.creature.poem} createdAt={hovered.creature.createdAt} />
              </span>
              <p className="pot__tooltip-name">
                {deriveName(hovered.creature.poem, hovered.creature.createdAt, hovered.creature.honorific, hovered.creature.entryNumber)}
              </p>
            </div>
            <p className="pot__tooltip-poem">{hovered.creature.poem}</p>
            <p className="pot__tooltip-meta">
              {hovered.creature.poetName
                ? `作: ${hovered.creature.poetName}(投稿: ${hovered.creature.authorName || "なまえなし"})`
                : hovered.creature.authorName || "なまえなし"}{" "}
              ・ {formatDate(hovered.creature.createdAt)}
            </p>
            <p className="pot__tooltip-lifespan">
              {tooltipLifespanTemplate.replace("x日", `${daysLeft(hovered.creature.createdAt)}日`)}
            </p>
            <ShareCreatureButton
              poem={hovered.creature.poem}
              createdAt={hovered.creature.createdAt}
              honorific={hovered.creature.honorific}
              authorName={hovered.creature.authorName}
              poetName={hovered.creature.poetName}
              entryNumber={hovered.creature.entryNumber}
              note={hovered.creature.note}
              onRequestPreview={() => setPreviewCreature(hovered.creature)}
            />
          </div>
        )}
      </div>

      {previewCreature && previewCreature.note && (
        <ShareCardModal
          poem={previewCreature.poem}
          createdAt={previewCreature.createdAt}
          honorific={previewCreature.honorific}
          authorName={previewCreature.authorName}
          poetName={previewCreature.poetName}
          entryNumber={previewCreature.entryNumber}
          note={previewCreature.note}
          onClose={() => setPreviewCreature(null)}
        />
      )}

      <div
        className={`pot__queue${waiting.length === 0 ? " pot__queue--empty" : ""}`}
        aria-label="鍋に入るのを待っているキャラたち"
      >
        {/* 先頭(次に鍋に入る子)が手前(下)のはしごのそばに立ち、
            そこから右奥(上)へ斜めに小さくなりながら列が伸びていく、
            クオータービュー風の見せ方。待機列が0匹でも、はしご自体は
            常に表示しておく。待機0匹の間は列の幅ぶんの余白が無駄に
            広く見えるため、.pot__queue--empty で幅を切り詰める
            (はしご自体はoverflow:visibleなので、幅を切り詰めても
            はみ出し表示が壊れることはない)。
            「順番待ち中」の見出しと「次は○○」のラベルは、いったん
            非表示にしてある(表示するにはJSXを戻すだけでよい)。 */}
        <div className="pot__queue-stage">
          <span className="pot__ladder" aria-hidden="true">
            <span className="pot__ladder-rungs" />
          </span>
          {waiting.length > 0 && (
            <ul className="pot__queue-line">
              {waiting.map((creature, i) => {
                // PCは奥行き表現として徐々に縮小、スマホは横一列なので
                // 全員同じ大きさにする。
                const scale = isNarrowQueue ? 1 : Math.max(0.42, 1 - i * 0.11);
                // PC: 手前(下)→奥(右上)へ斜めに小さくなる列。
                // スマホ: はしごの下端のあたりに先頭を置き、そこから
                // 右→左へ横一列に並べる(鍋が上に積まれるレイアウトでは
                // 斜めの奥行きがうまく読めないため)。
                const left = isNarrowQueue ? 242 - i * 26 : 30 + i * 10;
                const bottom = isNarrowQueue ? 118 : 16 + i * 14;
                return (
                  <li
                    key={creature.id}
                    className="pot__queue-line-item"
                    style={{
                      left: `${left}px`,
                      bottom: `${bottom}px`,
                      transform: `scale(${scale})`,
                      zIndex: waiting.length - i,
                    }}
                    aria-label={deriveName(creature.poem, creature.createdAt, creature.honorific, creature.entryNumber)}
                  >
                    <span className="pot__queue-face" aria-hidden="true">
                      <CreatureFace poem={creature.poem} createdAt={creature.createdAt} />
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
