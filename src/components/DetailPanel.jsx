import { formatDate } from '../lib/dataset.js';

/**
 * Details for the selected individual: species, the study it comes from, its
 * licence/DOI, and the real distance/duration recorded in the dataset. The
 * headline figures sit in a horizontal stat strip — the pattern route-planning
 * products use to make the numbers scannable at a glance — with the live head
 * date called out separately, since it moves as the replay advances. When
 * nothing is selected it invites the user to pick a track.
 */
export default function DetailPanel({ selected, headTs }) {
  if (!selected) {
    return (
      <div className="rounded-[10px] border border-dashed border-charcoal/25 bg-bone-card/60 px-5 py-6 text-center">
        <p className="font-rubik text-[15px] text-charcoal">
          Select any path or marker on the map to read its species, source study and recorded
          distance.
        </p>
      </div>
    );
  }

  const { study, track } = selected;
  const headDate = headTs ? formatDate(new Date(headTs).toISOString()) : null;

  return (
    <div className="rounded-[10px] border border-charcoal/15 bg-bone-card px-5 py-5">
      <div className="mb-1 flex items-center gap-2">
        <span
          className="h-3 w-3 rounded-full"
          style={{ backgroundColor: study.colorHex }}
          aria-hidden="true"
        />
        <span className="font-rubik text-[12px] font-medium uppercase tracking-[0.14em] text-charcoal">
          {study.species}
        </span>
      </div>
      <h3 className="font-display text-[30px] leading-tight text-ink-black">{track.id}</h3>
      <p className="font-rubik text-[13px] italic text-charcoal">{study.taxon}</p>

      {/* Headline figures, read left-to-right like a route summary. Units live
          in the labels so the values stay on one line at any magnitude. */}
      <dl className="mt-4 flex items-stretch rounded-[10px] border border-charcoal/15 bg-linen-canvas/50">
        <Stat label="km recorded" value={track.distanceKm.toLocaleString('en-US')} />
        <Stat label="days" value={track.durationDays.toLocaleString()} />
        <Stat label="fixes" value={track.fixCount.toLocaleString()} last />
      </dl>

      {/* The one figure that changes as the replay runs. */}
      <div className="mt-3 flex items-baseline justify-between gap-3 rounded-[10px] bg-sage-mint/45 px-3.5 py-2">
        <span className="font-rubik text-[11px] font-medium uppercase tracking-[0.12em] text-charcoal">
          Position date
        </span>
        <span className="font-rubik text-[14px] font-medium tabular-nums text-ink-black">
          {headDate || '—'}
        </span>
      </div>

      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1">
        <Row label="First fix" value={formatDate(track.startDate)} />
        <Row label="Last fix" value={formatDate(track.endDate)} />
      </dl>

      <div className="mt-4 border-t border-charcoal/15 pt-3">
        <p className="font-rubik text-[12px] uppercase tracking-[0.14em] text-charcoal">
          Source study
        </p>
        <p className="mt-1 font-rubik text-[14px] leading-snug text-ink-black">{study.name}</p>
        <p className="mt-0.5 font-rubik text-[12px] text-charcoal">{study.region}</p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span className="rounded-[46px] bg-sage-mint px-2.5 py-0.5 font-rubik text-[11px] font-semibold text-ink-black">
            {study.license}
          </span>
          <a
            href={study.doiUrl}
            target="_blank"
            rel="noreferrer"
            className="rounded-[46px] border border-ink-black/30 px-2.5 py-0.5 font-rubik text-[11px] font-medium text-charcoal underline-offset-2 hover:border-ink-black hover:text-ink-black"
          >
            DOI: {study.doi}
          </a>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, last }) {
  return (
    <div className={`min-w-0 flex-1 px-2.5 py-2.5 ${last ? '' : 'border-r border-charcoal/15'}`}>
      <dd className="truncate font-rubik text-[17px] font-medium leading-tight tabular-nums text-ink-black">
        {value}
      </dd>
      <dt className="mt-0.5 font-rubik text-[11px] uppercase tracking-[0.1em] text-charcoal">
        {label}
      </dt>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div>
      <dt className="font-rubik text-[11px] uppercase tracking-[0.1em] text-charcoal">{label}</dt>
      <dd className="font-rubik text-[14px] tabular-nums text-ink-black">{value}</dd>
    </div>
  );
}
