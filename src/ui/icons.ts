/* Icons come from the Tabler icon set (devDependency, bundled at build time): one grid (24 px), one stroke width. */
import alert from '@tabler/icons/outline/alert-circle.svg?raw';
import arrow from '@tabler/icons/outline/arrow-right.svg?raw';
import book from '@tabler/icons/outline/book.svg?raw';
import bulb from '@tabler/icons/outline/bulb.svg?raw';
import calc from '@tabler/icons/outline/calculator.svg?raw';
import check from '@tabler/icons/outline/check.svg?raw';
import clock from '@tabler/icons/outline/clock.svg?raw';
import copy from '@tabler/icons/outline/copy.svg?raw';
import dice from '@tabler/icons/outline/dice-3.svg?raw';
import down from '@tabler/icons/outline/chevron-down.svg?raw';
import download from '@tabler/icons/outline/download.svg?raw';
import flame from '@tabler/icons/outline/flame.svg?raw';
import github from '@tabler/icons/outline/brand-github.svg?raw';
import grid from '@tabler/icons/outline/layout-grid.svg?raw';
import home from '@tabler/icons/outline/layout-dashboard.svg?raw';
import keyboard from '@tabler/icons/outline/keyboard.svg?raw';
import link from '@tabler/icons/outline/link.svg?raw';
import mix from '@tabler/icons/outline/arrows-shuffle.svg?raw';
import monitor from '@tabler/icons/outline/device-desktop.svg?raw';
import moon from '@tabler/icons/outline/moon.svg?raw';
import play from '@tabler/icons/outline/player-play.svg?raw';
import printer from '@tabler/icons/outline/printer.svg?raw';
import repeat from '@tabler/icons/outline/repeat.svg?raw';
import search from '@tabler/icons/outline/search.svg?raw';
import sheet from '@tabler/icons/outline/file-text.svg?raw';
import sliders from '@tabler/icons/outline/adjustments-horizontal.svg?raw';
import spark from '@tabler/icons/outline/sparkles.svg?raw';
import sun from '@tabler/icons/outline/sun.svg?raw';
import target from '@tabler/icons/outline/target.svg?raw';
import trash from '@tabler/icons/outline/trash.svg?raw';
import up from '@tabler/icons/outline/chevron-up.svg?raw';
import upload from '@tabler/icons/outline/upload.svg?raw';
import x from '@tabler/icons/outline/x.svg?raw';
import caretDown from '@tabler/icons/filled/caret-down.svg?raw';
import caretUp from '@tabler/icons/filled/caret-up.svg?raw';

/** Inner markup of a Tabler SVG: without the outer <svg> and the invisible 24 px bounding path. */
const body = (svg: string): string =>
  /<svg[^>]*>([\s\S]*)<\/svg>/
    .exec(svg)![1]
    .replace(/<path stroke="none"[^>]*\/>/, '')
    .replace(/\s+/g, ' ')
    .trim();

export const ICON = {
  home,
  target,
  sheet,
  book,
  sliders,
  search,
  flame,
  check,
  clock,
  repeat,
  printer,
  link,
  dice,
  copy,
  sun,
  moon,
  monitor,
  mix,
  download,
  upload,
  trash,
  arrow,
  spark,
  bulb,
  grid,
  calc,
  keyboard,
  x,
  alert,
  up,
  down,
  play,
  github,
} satisfies Record<string, string>;
export type IconName = keyof typeof ICON;
export const ic = (n: IconName, cls = ''): string =>
  `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body(ICON[n])}</svg>`;
export const CK = `<svg class="ck" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="stimmt">${body(check)}</svg>`;
/** small triangle for changes (▲/▼) */
export const tri3 = (d: number): string =>
  `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${body(d > 0 ? caretUp : caretDown)}</svg>`;
