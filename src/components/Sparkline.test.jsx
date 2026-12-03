import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import Sparkline from './Sparkline';

const linePath = (container) => container.querySelectorAll('path')[1]?.getAttribute('d') || '';

describe('Sparkline', () => {
  it('draws nothing for fewer than two points', () => {
    const { container } = render(<Sparkline data={[4]} />);
    expect(container.querySelector('svg')).toBeNull();
  });

  it('draws one segment per point and stays inside its box', () => {
    const { container } = render(<Sparkline data={[1, 5, 3, 9]} width={90} height={30} />);
    const d = linePath(container);
    expect(d.match(/[ML]/g)).toHaveLength(4);
    const numbers = d.match(/-?\d+(\.\d+)?/g).map(Number);
    numbers.forEach((value) => {
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThanOrEqual(90);
    });
  });

  it('centres a flat series instead of dividing by zero', () => {
    const { container } = render(<Sparkline data={[5, 5, 5]} height={30} />);
    expect(linePath(container)).not.toMatch(/NaN|Infinity/);
    expect(linePath(container)).toContain(' 15');
  });

  it('is hidden from assistive technology', () => {
    const { container } = render(<Sparkline data={[1, 2]} />);
    expect(container.querySelector('svg').getAttribute('aria-hidden')).toBe('true');
  });
});
