/**
 * Loads the bundled, real Movebank dataset and decorates each study with the
 * accent colour used on the map and in the legend. Track records are kept as
 * shipped; only presentation metadata is added here.
 */
import data from '../data/tracks.json';

// A restrained, earthy "documentary" palette — one hue per species so the map
// can distinguish them. These are deliberately muted and desaturated to sit
// quietly on the linen canvas; the pale sage mint stays reserved for washes and
// halos, never as a track colour.
const PALETTE = [
  '#5a8f63', // sage green
  '#2f5d6e', // ocean teal
  '#a6643c', // terracotta
  '#6b7a3a', // olive
  '#7d5a8c', // muted plum
  '#c08a2d', // ochre
  '#4a6b8a', // slate blue
  '#8a4b4b', // brick
  '#3f7d6e', // pine
  '#9c7b3f', // bronze
  '#566246', // moss
  '#7a6f9b', // lavender slate
  '#b07a55', // clay tan
  '#456b5a', // deep teal-green
  '#8f6f8a', // dusty mauve
  '#705a3a', // umber
  '#3d6b4a', // forest green
  '#6a8ea3', // powder slate
  '#94566b', // rosewood
  '#8a7b2d', // dark mustard
  '#5b5a7d', // indigo slate
  '#a8713d', // amber brown
  '#5f7d84', // stormy teal
  '#7d5a4a', // cocoa
];

// Taxonomic group per genus, used for the filter chips above the species list.
// Keyed on genus (the first word of the canonical name) so it stays correct if
// a study's species-level name changes; unknown genera fall back to "Other".
const GROUP_BY_GENUS = {
  // Birds
  Phoebastria: 'Birds',
  Ciconia: 'Birds',
  Pandion: 'Birds',
  Larus: 'Birds',
  Limosa: 'Birds',
  Cuculus: 'Birds',
  Anser: 'Birds',
  Haliaeetus: 'Birds',
  Grus: 'Birds',
  Circus: 'Birds',
  Pernis: 'Birds',
  Calidris: 'Birds',
  Gelochelidon: 'Birds',
  Cygnus: 'Birds',
  // Mammals
  Rangifer: 'Mammals',
  Eidolon: 'Mammals',
  Balaenoptera: 'Mammals',
  Zalophus: 'Mammals',
  Equus: 'Mammals',
  Antilocapra: 'Mammals',
  // Reptiles
  Chelonia: 'Reptiles',
  Caretta: 'Reptiles',
};

export const GROUPS = ['Birds', 'Mammals', 'Reptiles'];

const groupFor = (taxon) => GROUP_BY_GENUS[(taxon || '').split(' ')[0]] || 'Other';

export const dataset = {
  ...data,
  studies: data.studies.map((s, i) => {
    const colorHex = PALETTE[i % PALETTE.length];
    return { ...s, color: colorHex, colorHex, group: groupFor(s.taxon) };
  }),
};

// Flat list of every individual track, each carrying a back-reference to its
// study, plus a stable composite key for selection.
export const allTracks = dataset.studies.flatMap((study) =>
  study.tracks.map((track) => ({
    key: `${study.id}:${track.id}`,
    study,
    track,
  }))
);

// Longest cumulative path recorded for any individual in a study. This is total
// distance travelled across the whole tracking period — every fix-to-fix hop,
// including local foraging — not the length of a single migration.
export const maxKm = (s) => Math.max(...s.tracks.map((t) => t.distanceKm));

const SORTERS = {
  distance: (a, b) => maxKm(b) - maxKm(a),
  name: (a, b) => a.species.localeCompare(b.species),
  tracked: (a, b) => b.tracks.length - a.tracks.length,
};

/**
 * The search/filter/sort applied to the species list. Shared so the map and the
 * list always agree on which species are in play — filtering the list narrows
 * the map to match.
 */
export function filterStudies(studies, { query = '', group = 'All', sort = 'distance' } = {}) {
  const q = query.trim().toLowerCase();
  const rows = studies.filter((s) => {
    if (group !== 'All' && s.group !== group) return false;
    if (!q) return true;
    return `${s.species} ${s.taxon} ${s.region}`.toLowerCase().includes(q);
  });
  return [...rows].sort(SORTERS[sort] || SORTERS.distance);
}

export function formatKm(km) {
  return `${km.toLocaleString('en-US')} km`;
}

export function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}
