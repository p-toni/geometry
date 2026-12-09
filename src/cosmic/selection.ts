import { ENCOUNTERS, encounterPath, type Encounter } from '../site/encounters';

/**
 * The homepage's current selection: which encounters the sky shows, and at which point of
 * light. Changing the selection means editing this list; the catalogue in
 * `src/site/encounters.ts` and the encounters themselves stay as they are.
 */
export type SkyPlace = 'star' | 'moons' | 'diffraction';

const SELECTION: readonly { slug: string; place: SkyPlace }[] = [
  { slug: 'beyond-sight', place: 'star' },
  { slug: 'four-points-of-light', place: 'moons' },
  { slug: 'the-shadow-of-a-structure', place: 'diffraction' },
];

export type HomeEncounter = Encounter & { place: SkyPlace; href: string };

export const HOME_ENCOUNTERS: readonly HomeEncounter[] = SELECTION.map(({ slug, place }) => {
  const encounter = ENCOUNTERS.find((e) => e.slug === slug);
  if (!encounter) throw new Error(`Homepage selection names "${slug}", which is not in ENCOUNTERS`);
  return { ...encounter, place, href: encounterPath(slug) };
});
