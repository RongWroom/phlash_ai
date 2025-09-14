import { describe, it, expect } from 'vitest';
import { generateCityChips, generateDateChips, getBudgetChipsForType, getDefaultBudgetRangeForType } from '../chipGenerators';

describe('chipGenerators', () => {
  it('generateCityChips includes user location and action-prefixed city selections', () => {
    const chips = generateCityChips('London');
    // Should include London
    const londonChip = chips.find(c => c.label === 'London');
    expect(londonChip).toBeTruthy();
    expect(londonChip.action).toBe('action:select_city_london');
    // All chips should be actionable
    chips.forEach(c => {
      expect(c.type).toBe('send_action');
      expect(c.action.startsWith('action:select_city_')).toBe(true);
    });
  });

  it('generateDateChips returns the 4 expected date options', () => {
    const chips = generateDateChips();
    const ids = chips.map(c => c.id).sort();
    expect(ids).toEqual(['date_flexible', 'date_next_month', 'date_next_weekend', 'date_this_weekend'].sort());
    chips.forEach(c => expect(c.type).toBe('send_action'));
    const actions = chips.map(c => c.action);
    expect(actions).toContain('action:set_date_this_weekend');
    expect(actions).toContain('action:set_date_next_weekend');
    expect(actions).toContain('action:set_date_next_month');
    expect(actions).toContain('action:set_date_flexible');
  });

  it('getDefaultBudgetRangeForType returns sensible defaults', () => {
    expect(getDefaultBudgetRangeForType('wedding')).toEqual({ min: 1000, max: 2000 });
    expect(getDefaultBudgetRangeForType('portrait')).toEqual({ min: 100, max: 500 });
    expect(getDefaultBudgetRangeForType('event')).toEqual({ min: 0, max: 500 });
  });

  it('getBudgetChipsForType returns type-aware chips', () => {
    const portraitChips = getBudgetChipsForType('portrait');
    expect(portraitChips.find(c => c.label.includes('Under £100'))).toBeTruthy();

    const weddingChips = getBudgetChipsForType('wedding');
    expect(weddingChips.find(c => c.action === 'set_budget_5000_plus')).toBeTruthy();
  });
});
