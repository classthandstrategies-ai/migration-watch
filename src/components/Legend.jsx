import { GROUPS, formatKm, maxKm } from '../lib/dataset.js';

/**
 * Species legend, filter and browser. At 22 species a flat list is too long to
 * scan, so this follows the map/list pattern common to mapping products
 * (komoot, Tripadvisor): a search field and taxonomic filter chips above a
 * result count, then an independently scrolling list. Search and chips narrow
 * the map as well as the list — the two always show the same set. Each row
 * additionally toggles that study's visibility, and offers a "focus" action
 * that flies the map to its region.
 *
 * Filter state lives in App so the map can honour it; this component renders
 * whatever `shown` it is handed.
 */
const SORTS = [
  // "Distance recorded" is cumulative path length over the whole tracking
  // period, not migration length — the label avoids calling it a journey.
  { id: 'distance', label: 'Distance recorded' },
  { id: 'name', label: 'A–Z' },
  { id: 'tracked', label: 'Most tracked' },
];

export default function Legend({
  shown,
  counts,
  query,
  onQuery,
  group,
  onGroup,
  sort,
  onSort,
  visible,
  onToggle,
  focusTarget,
  onFocus,
}) {
  const hiddenCount = shown.filter((s) => !visible.has(s.id)).length;

  return (
    <div className="flex flex-col gap-3">
      <input
        type="search"
        value={query}
        onChange={(e) => onQuery(e.target.value)}
        placeholder="Search species, genus or region"
        aria-label="Search species"
        className="w-full rounded-[46px] border border-charcoal/20 bg-bone-card px-4 py-2 font-rubik text-[14px] text-ink-black outline-none placeholder:text-charcoal/60 focus:border-ink-black"
      />

      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by taxonomic group">
        {['All', ...GROUPS].map((g) => {
          const on = group === g;
          return (
            <button
              key={g}
              type="button"
              onClick={() => onGroup(g)}
              aria-pressed={on}
              className={`rounded-[46px] border px-3 py-1 font-rubik text-[12px] font-medium transition-colors ${
                on
                  ? 'border-ink-black bg-ink-black text-pure-white'
                  : 'border-charcoal/25 text-charcoal hover:border-ink-black hover:text-ink-black'
              }`}
            >
              {g}
              <span className={on ? 'ml-1.5 text-pure-white/60' : 'ml-1.5 text-charcoal/50'}>
                {counts[g]}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-2 border-b border-charcoal/15 pb-2">
        <span className="font-rubik text-[12px] text-charcoal">
          {shown.length} species{hiddenCount > 0 && ` · ${hiddenCount} hidden`}
        </span>
        <label className="flex items-center gap-1.5">
          <span className="sr-only">Sort species by</span>
          <select
            value={sort}
            onChange={(e) => onSort(e.target.value)}
            className="cursor-pointer rounded-[46px] border border-charcoal/25 bg-bone-card px-2.5 py-1 font-rubik text-[12px] font-medium text-charcoal outline-none hover:border-ink-black focus:border-ink-black"
          >
            {SORTS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex max-h-[520px] flex-col gap-2 overflow-y-auto pr-1">
        {shown.map((s) => {
          const on = visible.has(s.id);
          const focused = focusTarget === s.id;
          return (
            <div
              key={s.id}
              className={`flex items-center gap-3 rounded-[10px] border px-3 py-2.5 transition-colors ${
                on
                  ? 'border-charcoal/15 bg-bone-card'
                  : 'border-charcoal/10 bg-transparent opacity-55'
              }`}
              style={focused ? { boxShadow: `inset 3px 0 0 ${s.colorHex}` } : undefined}
            >
              <button
                type="button"
                onClick={() => onToggle(s.id)}
                aria-pressed={on}
                className="flex flex-1 items-center gap-3 text-left"
              >
                <span
                  className="h-3 w-3 shrink-0 rounded-full"
                  style={{
                    backgroundColor: on ? s.colorHex : 'transparent',
                    boxShadow: `inset 0 0 0 1.5px ${s.colorHex}`,
                  }}
                  aria-hidden="true"
                />
                <span className="min-w-0">
                  <span className="block truncate font-rubik text-[15px] font-medium leading-tight text-ink-black">
                    {s.species}
                  </span>
                  <span className="block truncate font-rubik text-[12px] italic leading-tight text-charcoal">
                    {s.taxon}
                  </span>
                  <span className="mt-0.5 block truncate font-rubik text-[11px] tabular-nums leading-tight text-charcoal/80">
                    {s.tracks.length} tracked · {formatKm(maxKm(s))} recorded
                  </span>
                </span>
              </button>
              <button
                type="button"
                onClick={() => onFocus(focused ? null : s.id)}
                className={`shrink-0 rounded-full border px-3 py-1 font-rubik text-[12px] font-medium transition-colors ${
                  focused
                    ? 'border-ink-black bg-ink-black text-pure-white'
                    : 'border-ink-black/30 text-charcoal hover:border-ink-black hover:text-ink-black'
                }`}
              >
                {focused ? 'Focused' : 'Focus'}
              </button>
            </div>
          );
        })}

        {!shown.length && (
          <p className="rounded-[10px] border border-dashed border-charcoal/25 px-4 py-5 text-center font-rubik text-[13px] text-charcoal">
            No species match “{query}”.
          </p>
        )}
      </div>
    </div>
  );
}
