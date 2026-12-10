// Phosphor icons (fill weight), inlined as SVG strings via Vite's ?raw import.
import car from '@phosphor-icons/core/assets/fill/car-profile-fill.svg?raw';
import heart from '@phosphor-icons/core/assets/fill/heart-fill.svg?raw';
import diamond from '@phosphor-icons/core/assets/fill/diamond-fill.svg?raw';
import club from '@phosphor-icons/core/assets/fill/club-fill.svg?raw';
import spade from '@phosphor-icons/core/assets/fill/spade-fill.svg?raw';
import gear from '@phosphor-icons/core/assets/fill/gear-fill.svg?raw';
import fullscreen from '@phosphor-icons/core/assets/fill/corners-out-fill.svg?raw';
import question from '@phosphor-icons/core/assets/fill/question-fill.svg?raw';
import stop from '@phosphor-icons/core/assets/fill/stop-fill.svg?raw';
import star from '@phosphor-icons/core/assets/fill/star-fill.svg?raw';
import blocks from '@phosphor-icons/core/assets/fill/caret-double-up-fill.svg?raw';
import bit from '@phosphor-icons/core/assets/fill/caret-up-fill.svg?raw';
import left from '@phosphor-icons/core/assets/fill/arrow-bend-up-left-fill.svg?raw';
import right from '@phosphor-icons/core/assets/fill/arrow-bend-up-right-fill.svg?raw';
import home from '@phosphor-icons/core/assets/fill/arrow-u-up-left-fill.svg?raw';
import check from '@phosphor-icons/core/assets/bold/check-bold.svg?raw';
import arrow from '@phosphor-icons/core/assets/fill/arrow-fat-up-fill.svg?raw';
import play from '@phosphor-icons/core/assets/fill/play-fill.svg?raw';

export const I = { car, heart, diamond, club, spade, gear, fullscreen, question, stop, star, blocks, bit, left, right, home, check, play, arrow };

/** Wrap an icon in a sized span (size in px). */
export const ico = (svg, size = 24) => `<span class="ico" style="--s:${size}px">${svg}</span>`;

/** The four secret symbols. Colors use the 700 shade so they stay distinct from team colors. */
export const SYMBOLS = [
  { id: 'heart',   svg: heart,   color: 'var(--bubblegum-700)' },
  { id: 'diamond', svg: diamond, color: 'var(--sky-700)' },
  { id: 'club',    svg: club,    color: 'var(--leaf-700)' },
  { id: 'spade',   svg: spade,   color: 'var(--grape-700)' },
];
