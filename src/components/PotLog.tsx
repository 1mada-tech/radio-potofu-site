import { buildPotEvents, potAgeHours, type PotEventType } from "@/lib/potLog";
import { formatDateTime } from "@/lib/date";
import type { PotCreature } from "@/lib/potCreatures";
import PotLogFaceTooltip from "@/components/PotLogFaceTooltip";

const EVENT_LABEL: Record<PotEventType, string> = {
  enter: "投入",
  queue: "待機",
  milestone: "節目",
  melt: "溶け",
  flavor: "経過",
};

export default function PotLog({
  creatures,
  heading,
  captionTemplate,
  tooltipLifespanTemplate,
}: {
  creatures: PotCreature[];
  heading: string;
  captionTemplate: string;
  tooltipLifespanTemplate: string;
}) {
  const events = buildPotEvents(creatures);
  const ageHoursTotal = potAgeHours(creatures);
  const ageDaysPart = Math.floor(ageHoursTotal / 24);
  const ageHoursPart = ageHoursTotal % 24;
  const creatureById = new Map(creatures.map((c) => [String(c.id), c]));

  // event.id は "enter-123" "milestone-123" "melt-123" "flavor-3" の形。
  // キャラ本体に紐づくイベント(enter/milestone/melt)だけ、末尾のIDから
  // 元のキャラを逆引きしてミニ顔アイコンを出す。flavorは特定のキャラに
  // 紐づかないイベントなので対象外。
  function creatureForEvent(event: { id: string; type: PotEventType }): PotCreature | null {
    if (event.type === "flavor") return null;
    const creatureId = event.id.slice(event.id.indexOf("-") + 1);
    return creatureById.get(creatureId) ?? null;
  }

  return (
    <section className="pot-log" id="pot-log">
      <h2 className="pot-log__heading">{heading}</h2>
      <p className="pot-log__caption">
        {creatures.length > 0
          ? captionTemplate.replace(/\d+日/, `${ageDaysPart}日と${ageHoursPart}時間`)
          : "まだ鍋は動いていません。最初の一匹を投稿してみませんか？"}
      </p>
      {events.length > 0 ? (
        <ul className="pot-log-list">
          {events.map((event) => {
            const creature = creatureForEvent(event);
            return (
              <li key={event.id} className={`pot-log-item pot-log-item--${event.type}`}>
                <span className="pot-log-item__date">{formatDateTime(event.at)}</span>
                <span className="pot-log-item__label">{EVENT_LABEL[event.type]}</span>
                <span className="pot-log-item__message">{event.message}</span>
                {creature && (
                  <PotLogFaceTooltip
                    poem={creature.poem}
                    authorName={creature.authorName}
                    poetName={creature.poetName}
                    createdAt={creature.createdAt}
                    honorific={creature.honorific}
                    entryNumber={creature.entryNumber}
                    note={creature.note}
                    tooltipLifespanTemplate={tooltipLifespanTemplate}
                  />
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="empty-message">まだ記録がありません。</p>
      )}
    </section>
  );
}
