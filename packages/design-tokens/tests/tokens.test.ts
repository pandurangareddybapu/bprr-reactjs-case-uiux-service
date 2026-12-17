import { describe, expect, it } from 'vitest';
import { contrastRatio, darkTheme, lightTheme, toCssVariables, TONES, viewportClass } from '../src';

const AA_TEXT = 4.5;
const AA_NON_TEXT = 3;

describe.each([lightTheme, darkTheme])('$name theme accessibility', (theme) => {
  const c = theme.colors;

  it('body and secondary text meet WCAG AA on every surface', () => {
    for (const surface of [c.background, c.surface, c.surfaceVariant, c.surfaceRaised]) {
      expect(contrastRatio(c.text, surface)).toBeGreaterThanOrEqual(AA_TEXT);
      expect(contrastRatio(c.textSecondary, surface)).toBeGreaterThanOrEqual(AA_TEXT);
    }
  });

  it('primary actions are legible', () => {
    expect(contrastRatio(c.onPrimary, c.primary)).toBeGreaterThanOrEqual(AA_TEXT);
    expect(contrastRatio(c.onPrimaryContainer, c.primaryContainer)).toBeGreaterThanOrEqual(AA_TEXT);
    expect(contrastRatio(c.link, c.surface)).toBeGreaterThanOrEqual(AA_TEXT);
  });

  it('status colours used as text pass AA on surface', () => {
    for (const fg of [c.success, c.warning, c.danger, c.info]) {
      expect(contrastRatio(fg, c.surface)).toBeGreaterThanOrEqual(AA_TEXT);
    }
  });

  it.each(TONES)('%s tone chips pass AA (text) and focus ring passes 3:1', (tone) => {
    const t = theme.tones[tone];
    expect(contrastRatio(t.fg, t.bg)).toBeGreaterThanOrEqual(AA_TEXT);
    expect(contrastRatio(t.onSolid, t.solid)).toBeGreaterThanOrEqual(AA_TEXT);
    expect(contrastRatio(c.focusRing, c.surface)).toBeGreaterThanOrEqual(AA_NON_TEXT);
  });
});

describe('helpers', () => {
  it('classifies viewports', () => {
    expect(viewportClass(375)).toBe('mobile');
    expect(viewportClass(800)).toBe('tablet');
    expect(viewportClass(1000)).toBe('laptop');
    expect(viewportClass(1600)).toBe('desktop');
  });
  it('emits CSS variables', () => {
    const vars = toCssVariables(lightTheme);
    expect(vars['--cm-color-primary']).toBe(lightTheme.colors.primary);
    expect(vars['--cm-tone-danger-fg']).toBe(lightTheme.tones.danger.fg);
    expect(vars['--cm-space-lg']).toBe('16px');
  });
});
