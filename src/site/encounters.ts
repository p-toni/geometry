/**
 * The encounters: standalone studies, each served as its own page under /encounters/<slug>/.
 * This list is the permanent catalogue. Which of them the homepage shows, and where, is a
 * separate editorial choice made in `src/cosmic/`.
 */
export type Encounter = {
  slug: string;
  numeral: string;
  title: string;
  /** The study's own one-line account of itself, from its first index page. */
  summary: string;
  length: string;
};

export const ENCOUNTERS: readonly Encounter[] = [
  {
    slug: 'beyond-sight',
    numeral: 'I',
    title: 'Beyond sight',
    summary:
      'The Crab Nebula, from the guest star of 1054 across the spectrum. Real observations; colour assigned.',
    length: '2 min 20 s · sound optional',
  },
  {
    slug: 'four-points-of-light',
    numeral: 'II',
    title: 'Four points of light',
    summary:
      "Galileo's telescope and the nights of January 1610, from the eyepiece to the orbits. Moon positions computed for each night.",
    length: '2 min 42 s',
  },
  {
    slug: 'the-shadow-of-a-structure',
    numeral: 'III',
    title: 'The shadow of a structure',
    summary:
      'Photograph 51, and how a coil of atoms scatters X-rays into a cross. The diffraction is calculated live.',
    length: '2 min 22 s',
  },
];

/** A study is a static page, not a route of this app: links to it load the page itself. */
export function encounterPath(slug: string): string {
  return `/encounters/${slug}/`;
}
