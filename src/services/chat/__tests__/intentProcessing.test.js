import { describe, it, expect } from 'vitest';
import { processNaturalLanguage } from '../intentProcessing';

describe('intentProcessing.processNaturalLanguage', () => {
  it('maps action:select_city_* to submit_location with location entity', async () => {
    const res = await processNaturalLanguage('action:select_city_london', []);
    expect(res.intent).toBe('submit_location');
    expect(res.entities.location.value).toBe('london');
  });

  it('maps select_city_* without action prefix to submit_location', async () => {
    const res = await processNaturalLanguage('select_city_bristol', []);
    expect(res.intent).toBe('submit_location');
    expect(res.entities.location.value).toBe('bristol');
  });

  it('maps direct action names like style_* to ask_about_*', async () => {
    const res = await processNaturalLanguage('style_portraits', []);
    expect(res.intent).toBe('ask_about_portraits');
    expect(res.entities).toEqual({});
  });
});
