export interface ElementPreset {
  id: string;
  label: string;
  category: 'basic' | 'sticker';
  kind: 'rect' | 'circle' | 'line' | 'triangle' | 'star' | 'sticker';
  defaultFill: string;
  defaultStroke: string;
  defaultStrokeWidth: number;
  svgPath?: string;
}

export const ELEMENT_PRESETS: ElementPreset[] = [
  {
    id: 'rect',
    label: 'Rectangle',
    category: 'basic',
    kind: 'rect',
    defaultFill: '#191919',
    defaultStroke: 'transparent',
    defaultStrokeWidth: 0,
  },
  {
    id: 'circle',
    label: 'Circle',
    category: 'basic',
    kind: 'circle',
    defaultFill: '#191919',
    defaultStroke: 'transparent',
    defaultStrokeWidth: 0,
  },
  {
    id: 'line',
    label: 'Line',
    category: 'basic',
    kind: 'line',
    defaultFill: 'transparent',
    defaultStroke: '#191919',
    defaultStrokeWidth: 4,
  },
  {
    id: 'triangle',
    label: 'Triangle',
    category: 'basic',
    kind: 'triangle',
    defaultFill: '#191919',
    defaultStroke: 'transparent',
    defaultStrokeWidth: 0,
  },
  {
    id: 'star',
    label: 'Star',
    category: 'basic',
    kind: 'star',
    defaultFill: '#D7F36B',
    defaultStroke: '#191919',
    defaultStrokeWidth: 2,
  },
  {
    id: 'sticker-bolt',
    label: 'Bolt',
    category: 'sticker',
    kind: 'sticker',
    defaultFill: '#D7F36B',
    defaultStroke: '#191919',
    defaultStrokeWidth: 2,
    svgPath: 'M13 2L3 14h9l-1 8 10-12h-9l1-8z',
  },
  {
    id: 'sticker-spark',
    label: 'Spark',
    category: 'sticker',
    kind: 'sticker',
    defaultFill: '#191919',
    defaultStroke: 'transparent',
    defaultStrokeWidth: 0,
    svgPath: 'M12 1L14.5 9.5L23 12L14.5 14.5L12 23L9.5 14.5L1 12L9.5 9.5L12 1Z',
  },
  {
    id: 'sticker-heart',
    label: 'Heart',
    category: 'sticker',
    kind: 'sticker',
    defaultFill: '#BA1A1A',
    defaultStroke: 'transparent',
    defaultStrokeWidth: 0,
    svgPath:
      'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z',
  },
  {
    id: 'sticker-badge',
    label: 'Crown',
    category: 'sticker',
    kind: 'sticker',
    defaultFill: '#D7F36B',
    defaultStroke: '#191919',
    defaultStrokeWidth: 2,
    svgPath: 'M2 19h20v2H2v-2zM2 7l5 5 5-7 5 7 5-5-2 10H4L2 7z',
  },
];

export const TEXT_PRESETS = [
  {
    id: 'heading',
    label: 'Add a heading',
    subtitle: 'Bold Manrope display',
    text: 'WEAR YOUR IDEAS',
    fontFamily: 'Manrope',
    fontSize: 42,
    fontWeight: 700,
    charSpacing: 40,
    lineHeight: 1.1,
  },
  {
    id: 'subheading',
    label: 'Add a subheading',
    subtitle: 'Clean geometric sans',
    text: 'TiriAdda Studio Edition',
    fontFamily: 'Space Grotesk',
    fontSize: 28,
    fontWeight: 600,
    charSpacing: 10,
    lineHeight: 1.2,
  },
  {
    id: 'body',
    label: 'Add body text',
    subtitle: 'Crisp Inter editorial',
    text: 'Custom heavyweight tee · Est. 2026',
    fontFamily: 'Inter',
    fontSize: 18,
    fontWeight: 500,
    charSpacing: 0,
    lineHeight: 1.35,
  },
];

export const AVAILABLE_FONTS = [
  { label: 'Manrope', value: 'Manrope' },
  { label: 'Inter', value: 'Inter' },
  { label: 'Space Grotesk', value: 'Space Grotesk' },
  { label: 'Playfair Display', value: 'Playfair Display' },
  { label: 'JetBrains Mono', value: 'JetBrains Mono' },
];
