import type { CardType, LandscapeType, MechanicTag } from '../types/dominion';

export interface CardVisualTheme {
  isDark: boolean;
  bodyBg: string;
  bodyText: string;
  mutedText: string;
  headerBg: string;
  borderColor: string;
  badgeBg: string;
  badgeText: string;
}

const PRIMARY_TYPE_COLORS: Record<string, { bg: string; band: string; border: string }> = {
  Action: { bg: '#f6f2e8', band: '#d6cfc0', border: '#b8ae99' },
  Treasure: { bg: '#fdf5d6', band: '#e8c456', border: '#c49824' },
  Victory: { bg: '#e3f3e4', band: '#73b87e', border: '#448a50' },
  Reaction: { bg: '#e2effc', band: '#6fa4df', border: '#3c77b8' },
  Duration: { bg: '#fdecd8', band: '#e69447', border: '#c26c1d' },
  Reserve: { bg: '#f3e7cf', band: '#c8a675', border: '#9c7847' },
  Night: { bg: '#202736', band: '#3a4661', border: '#596889' },
};

const PRIORITY_ORDER: CardType[] = [
  'Night',
  'Duration',
  'Reaction',
  'Victory',
  'Treasure',
  'Reserve',
  'Action',
];

export function getCardVisualTheme(types: readonly CardType[]): CardVisualTheme {
  const matched = PRIORITY_ORDER.filter((t) => types.includes(t));
  const primary = matched[0] ?? 'Action';
  const secondary = matched[1];

  const isDark = primary === 'Night';
  const p = PRIMARY_TYPE_COLORS[primary] ?? PRIMARY_TYPE_COLORS.Action;
  const s = secondary ? PRIMARY_TYPE_COLORS[secondary] : undefined;

  const headerBg = s
    ? `linear-gradient(105deg, ${p.band} 0%, ${p.band} 52%, ${s.band} 100%)`
    : p.band;

  const bodyBg =
    s && !isDark
      ? `linear-gradient(145deg, ${p.bg} 0%, ${p.bg} 62%, ${s.bg} 100%)`
      : p.bg;

  return {
    isDark,
    bodyBg,
    bodyText: isDark ? '#f1f5fb' : '#1b2430',
    mutedText: isDark ? '#b4c2d8' : '#4e5b6c',
    headerBg,
    borderColor: p.border,
    badgeBg: isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(18, 34, 56, 0.08)',
    badgeText: isDark ? '#dce6f5' : '#2c3a4c',
  };
}

export const LANDSCAPE_COLORS: Record<
  LandscapeType,
  { bg: string; band: string; border: string; pillBg: string; pillText: string }
> = {
  Event: { bg: '#eceae4', band: '#9b8d7a', border: '#7a6c59', pillBg: '#6d5e4b', pillText: '#fff8ec' },
  Landmark: { bg: '#e2f1e8', band: '#4f996f', border: '#357350', pillBg: '#2e6a48', pillText: '#effcf4' },
  Project: { bg: '#f8e6e4', band: '#c96f68', border: '#9c4b44', pillBg: '#913d36', pillText: '#fff2f0' },
  Way: { bg: '#dff2f5', band: '#4c9eb0', border: '#317686', pillBg: '#266371', pillText: '#eefcff' },
  Trait: { bg: '#efe7fa', band: '#8d6bc2', border: '#6a499e', pillBg: '#5e3d91', pillText: '#f7f2ff' },
  Ally: { bg: '#f9efd8', band: '#c79744', border: '#9c7127', pillBg: '#8c6119', pillText: '#fff9eb' },
  Prophecy: { bg: '#f6e7ef', band: '#ad537b', border: '#87365a', pillBg: '#7a2b4e', pillText: '#fff0f6' },
};

export const TAG_LABELS: Record<MechanicTag, { label: string; tone: string }> = {
  village: { label: '+2 Actions', tone: 'bg-sky-700/15 text-sky-900 border-sky-700/25' },
  trashing: { label: 'Trashing', tone: 'bg-rose-700/15 text-rose-900 border-rose-700/25' },
  plusBuy: { label: '+Buy', tone: 'bg-amber-700/15 text-amber-950 border-amber-700/30' },
  draw: { label: 'Draw', tone: 'bg-emerald-700/15 text-emerald-900 border-emerald-700/25' },
  attack: { label: 'Attack', tone: 'bg-red-700/20 text-red-950 border-red-700/35' },
  reaction: { label: 'Reaction', tone: 'bg-blue-700/20 text-blue-950 border-blue-700/35' },
  curser: { label: 'Curser', tone: 'bg-purple-700/18 text-purple-950 border-purple-700/30' },
  altVP: { label: 'Alt-VP', tone: 'bg-green-700/15 text-green-950 border-green-700/30' },
  gainer: { label: 'Gainer', tone: 'bg-teal-700/15 text-teal-950 border-teal-700/25' },
  sifter: { label: 'Sifter', tone: 'bg-slate-700/15 text-slate-900 border-slate-700/25' },
};

export const TAG_LABELS_DARK: Record<MechanicTag, { label: string; tone: string }> = {
  village: { label: '+2 Actions', tone: 'bg-sky-400/20 text-sky-100 border-sky-300/30' },
  trashing: { label: 'Trashing', tone: 'bg-rose-400/20 text-rose-100 border-rose-300/30' },
  plusBuy: { label: '+Buy', tone: 'bg-amber-400/20 text-amber-100 border-amber-300/30' },
  draw: { label: 'Draw', tone: 'bg-emerald-400/20 text-emerald-100 border-emerald-300/30' },
  attack: { label: 'Attack', tone: 'bg-red-400/25 text-red-100 border-red-300/35' },
  reaction: { label: 'Reaction', tone: 'bg-blue-400/25 text-blue-100 border-blue-300/35' },
  curser: { label: 'Curser', tone: 'bg-purple-400/25 text-purple-100 border-purple-300/35' },
  altVP: { label: 'Alt-VP', tone: 'bg-green-400/20 text-green-100 border-green-300/30' },
  gainer: { label: 'Gainer', tone: 'bg-teal-400/20 text-teal-100 border-teal-300/30' },
  sifter: { label: 'Sifter', tone: 'bg-slate-400/20 text-slate-100 border-slate-300/30' },
};
