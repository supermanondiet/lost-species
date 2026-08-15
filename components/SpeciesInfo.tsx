import { Species, STATUS, dateLabel } from '@/lib/species';

// The content blocks the chaptered panel is built from, plus buildChapters() which turns
// a species into the list of chapters it actually has data for.
//
// None of these render their own heading; the chapter frame in SpeciesDetail supplies
// it, so a block placed in a chapter can't print the label twice. They each return null
// on empty input, which is what lets buildChapters drop a chapter cleanly.

const LABEL = 'font-mono text-[10px] uppercase tracking-[0.28em] text-ink/45';
const BODY = 'font-sans text-sm leading-relaxed text-ink/75 md:text-[15px]';

export function StatusBadge({ status }: { status?: Species['status'] }) {
  if (!status) return null;
  const s = STATUS[status];
  return (
    <span
      className="inline-flex w-fit items-center gap-2 rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em]"
      // Tinted from the status colour rather than a flat fill: the panel is warm cream
      // and a saturated block would fight the illustration behind it.
      style={{ backgroundColor: `${s.tone}1f`, color: s.tone }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: s.tone }} />
      {s.vi}
    </span>
  );
}

export function Prose({ text }: { text?: string }) {
  if (!text) return null;
  return <p className={BODY}>{text}</p>;
}

export function FactGrid({ facts }: { facts?: Species['facts'] }) {
  if (!facts?.length) return null;
  return (
    // One fact per row on a phone (label left, value right; it cannot misalign at any
    // label length), three across once there is room for ~250px cells.
    <dl className="flex flex-col gap-px bg-ink/10 sm:grid sm:grid-cols-3">
      {facts.map((f) => (
        // Each cell paints the panel colour over the 1px gap, which draws the hairline
        // rules without per-cell border logic for the edges.
        <div
          key={f.label}
          className="flex items-baseline justify-between gap-3 bg-[#f7f2e2] px-4 py-3 sm:flex-col sm:items-stretch sm:justify-end sm:gap-2"
        >
          <dt className={LABEL}>{f.label}</dt>
          {/* sm:justify-end above bottom-aligns the values, so a label that wraps to two
              lines can't knock its neighbours' numbers out of line. */}
          <dd className="whitespace-nowrap font-serif text-lg leading-none text-ink/85">
            {f.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function ThreatTags({ threats }: { threats?: string[] }) {
  if (!threats?.length) return null;
  return (
    <ul className="flex flex-wrap gap-2">
      {threats.map((t) => (
        <li
          key={t}
          className="rounded-full border border-ink/15 px-3 py-1.5 font-sans text-xs text-ink/65"
        >
          {t}
        </li>
      ))}
    </ul>
  );
}

export function Timeline({ events }: { events?: Species['timeline'] }) {
  if (!events?.length) return null;
  return (
    <ol className="flex flex-col gap-3 border-l border-ink/15 pl-4">
      {events.map((e) => (
        <li key={e.year} className="relative flex flex-col gap-1">
          {/* -left-[21px] puts the dot on the 1px rule: 16px of pl-4 + 4px half-dot + 1px border */}
          <span className="absolute -left-[21px] top-1.5 h-1.5 w-1.5 rounded-full bg-ink/30" />
          <span className={LABEL}>{e.year}</span>
          <span className={BODY}>{e.text}</span>
        </li>
      ))}
    </ol>
  );
}

// The title beat; name, latin, status, and the one-paragraph blurb. It carries no label
// because it IS the heading; every beat after it gets a small mono label instead.
function Title({ species }: { species: Species }) {
  const date = dateLabel(species);
  return (
    <div className="flex flex-col gap-4">
      <StatusBadge status={species.status} />
      <h2 className="font-serif text-4xl leading-[1.05] text-ink sm:text-5xl md:text-6xl">
        {species.name}
      </h2>
      <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-ink/50">
        {species.binomial}
        {date && ` · ${date}`}
      </span>
      {species.vnStatus && (
        <p className="font-sans text-base leading-relaxed text-ink/60">{species.vnStatus}</p>
      )}
      <Prose text={species.blurb} />
    </div>
  );
}

export interface Beat {
  id: string;
  label?: string;   // absent on the title beat, which is its own heading
  content: React.ReactNode;
}

// The beats a species actually has, in reading order. Each one is a separate stop in the
// scroll, and anything with no data is simply absent; an entry with nothing but a blurb
// scrolls to a single beat rather than to a run of empty headings.
export function buildBeats(species: Species): Beat[] {
  const beats: Beat[] = [{ id: 'title', content: <Title species={species} /> }];

  if (species.facts?.length)
    beats.push({ id: 'facts', label: 'Số liệu', content: <FactGrid facts={species.facts} /> });

  if (species.habitat)
    beats.push({ id: 'habitat', label: 'Phân bố & sinh cảnh', content: <Prose text={species.habitat} /> });

  if (species.traits)
    beats.push({ id: 'traits', label: 'Đặc điểm & tập tính', content: <Prose text={species.traits} /> });

  if (species.threats?.length)
    beats.push({ id: 'threats', label: 'Mối đe dọa', content: <ThreatTags threats={species.threats} /> });

  if (species.timeline?.length)
    beats.push({ id: 'timeline', label: 'Dòng thời gian', content: <Timeline events={species.timeline} /> });

  return beats;
}
