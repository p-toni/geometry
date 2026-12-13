import { Pair } from './Pair';
import { Perspective } from './Perspective';
import { useState } from 'react';

import { encounters } from './catalogue';
function Jupiter({ night, set }: { night: number; set: (n: number) => void }) {
  return (
    <>
      <div>
        {['8 Jan', '9 Jan', '10 Jan', 'Overlay'].map((d, i) => (
          <button key={d} aria-pressed={i === night} onClick={() => set(i)}>
            {d}
          </button>
        ))}
      </div>
      <p aria-live="polite">
        {
          [
            'Three lights to the west.',
            'Clouds. A missing observation tells us nothing about the number of lights.',
            'Two lights to the east.',
            'Three lights on 8 January, two on 10 January. Can you identify which light became which?',
          ][night]
        }
      </p>
      <small>Schematic spacing · East at left · January 1610</small>
      <p>These two views alone leave the paths undetermined. Galileo kept watching.</p>
      <a href="https://sidereusnuncius.org/">Observing record ↗</a>
    </>
  );
}
function Crab({ light, set }: { light: number; set: (n: number) => void }) {
  return (
    <>
      <label>
        Display brightness　{light}%
        <input type="range" min="20" max="250" value={light} onChange={(e) => set(+e.target.value)} />
      </label>
      <p>Raise the brightness. Which peaks flatten first as they reach the display limit?</p>
      <small>Optical plate · NASA / ESA / STScI · A. Loll et al.</small>
      <p>
        The relief maps image brightness to height. It conveys no physical distance. This changes the
        display of one processed image. A different wavelength requires another observation.
      </p>
      <a href="https://science.nasa.gov/asset/webb/crab-nebula-webb-and-hubble-comparison/">
        Compare Hubble and Webb at NASA ↗
      </a>
    </>
  );
}
function Diffraction({
  gap,
  set,
  shift,
  move,
}: {
  gap: number;
  set: (n: number) => void;
  shift: number;
  move: (n: number) => void;
}) {
  return (
    <>
      <label>
        Separation　{gap}
        <input type="range" min="8" max="88" value={gap} onChange={(e) => set(+e.target.value)} />
      </label>
      <label>
        Translation　{shift}
        <input type="range" min="-80" max="80" value={shift} onChange={(e) => move(+e.target.value)} />
      </label>
      <p>
        Translate both scatterers together. Watch the curve twist while its distance from the axis stays
        the same.
      </p>
      <small>Idealised model · arbitrary units</small>
      <p>
        The spatial plot shows complex amplitude. The squared magnitude of the complex amplitude gives
        the intensity. Two identical coherent point scatterers contribute equal amplitudes. At spatial
        frequency f, adding their phases gives normalised intensity cos²(π f d) for separation d.
        Translation adds a common phase that vanishes in the intensity.
      </p>
    </>
  );
}
export function Encounter({ id }: { id: string }) {
  const [value, set] = useState(id === 'crab' ? 100 : id === 'jupiter' ? 0 : 32);
  const [shift, move] = useState(0);
  if (id === 'diffraction' && new URLSearchParams(location.search).has('pair')) return <Pair />;
  return (
    <div className="opening scientific">
      <div>
        <a className="label" href="/encounters">
          ← Encounters
        </a>
        <h1>{encounters.find((r) => r[0]?.endsWith(id))?.[1]}</h1>
        <Perspective
          kind={id}
          value={value}
          shift={shift}
          caption={
            id === 'crab'
              ? 'Height　 /　 Display brightness'
              : id === 'jupiter'
                ? '8 · 9 · 10 January　 /　 Top to bottom'
                : 'Complex amplitude　 /　 Frequency →'
          }
        />
      </div>
      <div className="study">
        {id === 'crab' ? (
          <Crab light={value} set={set} />
        ) : id === 'jupiter' ? (
          <Jupiter night={value} set={set} />
        ) : (
          <>
            <Diffraction gap={value} set={set} shift={shift} move={move} />
            <a href="/encounters/diffraction?pair">II　 /　 Now change the object itself →</a>
          </>
        )}
        <p>
          <a href="/now?leaf=eyes">Across the map　 /　 What can this instrument distinguish? ↗</a>
        </p>
      </div>
    </div>
  );
}
