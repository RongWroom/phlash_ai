import { describe, it, expect, vi, beforeEach } from 'vitest';
import { handleCaptureLocation, handleSubmitLocation } from '../flowHandlers/location';

const mockGenerateCityChips = vi.fn(() => [
  { id: 'city_london', label: 'London', action: 'action:select_city_london', type: 'send_action', priority: 'primary' },
]);

const mockGenerateDateChips = vi.fn(() => [
  { id: 'date_this_weekend', label: 'This Weekend', action: 'action:set_date_this_weekend', type: 'send_action', priority: 'primary' },
]);

describe('flowHandlers/location', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('handleCaptureLocation returns prompt and city chips', () => {
    const { botResponseText, nextChipActions } = handleCaptureLocation({ generateCityChips: mockGenerateCityChips });
    expect(botResponseText).toMatch(/which city or area should i focus on/i);
    expect(nextChipActions.length).toBeGreaterThan(0);
    expect(mockGenerateCityChips).toHaveBeenCalled();
  });

  it('handleSubmitLocation uses entity location and shows date chips when date missing', () => {
    const userContext = { userDate: null, userEmail: null, currentPhotographyType: 'wedding' };
    const { botResponseText, nextChipActions, contextUpdates, postAction } = handleSubmitLocation({
      userMessageText: 'unused',
      relevantEntities: { location: { value: 'Leeds' } },
      userContext,
      generateDateChips: mockGenerateDateChips,
    });
    expect(contextUpdates.userLocation).toBe('Leeds');
    expect(nextChipActions.length).toBeGreaterThan(0);
    expect(postAction).toBeNull();
    expect(botResponseText).toMatch(/Leeds/);
  });

  it('handleSubmitLocation asks for email when date present but email missing', () => {
    const userContext = { userDate: 'This weekend', userEmail: null, currentPhotographyType: 'wedding' };
    const res = handleSubmitLocation({ userMessageText: 'in Bristol', relevantEntities: {}, userContext, generateDateChips: mockGenerateDateChips });
    expect(res.contextUpdates.awaitingEmail).toBe(true);
    expect((res.nextChipActions || []).length).toBe(0);
    expect(res.postAction).toBeNull();
  });

  it('handleSubmitLocation triggers start_search when date and email present', () => {
    const userContext = { userDate: 'This weekend', userEmail: 'a@b.com', currentPhotographyType: 'wedding' };
    const res = handleSubmitLocation({ userMessageText: 'in York', relevantEntities: {}, userContext, generateDateChips: mockGenerateDateChips });
    expect(res.postAction).toBe('start_search');
  });
});
