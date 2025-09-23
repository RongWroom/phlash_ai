import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { handleStartSearch, handleContactPhotographers } from '../flowHandlers/search';

describe('flowHandlers/search', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  it('handleStartSearch returns immediate searching message and then renders results/chips', async () => {
    const addMessage = vi.fn();
    const setChipActions = vi.fn();
    const setLastSearchResults = vi.fn();
    const handleUserMessage = vi.fn();
    const searchPhotographers = vi.fn().mockResolvedValue([
      { name: 'A', snippet: 'Great', link: 'https://a.example' },
      { name: 'B', snippet: 'Good', link: 'https://b.example' },
      { name: 'C', snippet: 'Solid', link: 'https://c.example' },
      { name: 'D', snippet: 'Nice', link: 'https://d.example' },
    ]);

    const userContext = {
      currentPhotographyType: 'wedding',
      currentLocation: 'London',
      currentBudgetRange: { min: 1000, max: 2000 },
    };

    const { botResponseText } = handleStartSearch({
      userContext,
      getDefaultBudgetRangeForType: () => ({ min: 1000, max: 2000 }),
      searchPhotographers,
      addMessage,
      setChipActions,
      setLastSearchResults,
      handleUserMessage,
    });

    expect(botResponseText).toMatch(/sourcing wedding matches around london/i);

    await vi.advanceTimersByTimeAsync(1000);
    await vi.advanceTimersByTimeAsync(500);

    expect(searchPhotographers).toHaveBeenCalledTimes(1);
    expect(addMessage).toHaveBeenCalled();
    
    // Check that multiple messages were added for the search results
    expect(addMessage.mock.calls.length).toBeGreaterThan(3);
    
    // Check the intro message
    const introCall = addMessage.mock.calls[0];
    expect(introCall[0]).toBe('assistant');
    expect(introCall[1]).toMatch(/good fit for london/i);
    
    // Check the follow-up message
    const finalCall = addMessage.mock.calls.at(-1);
    expect(finalCall[1]).toMatch(/introduce you directly/i);
    
    expect(setChipActions).toHaveBeenCalled();
    expect(setLastSearchResults).toHaveBeenCalled();
    const arg = setLastSearchResults.mock.calls[0][0];
    expect(Array.isArray(arg)).toBe(true);
    expect(arg.length).toBe(3); // sliced to top 3
  });

  it("handleStartSearch triggers expand_search when no results and informs the user", async () => {
    const addMessage = vi.fn();
    const setChipActions = vi.fn();
    const setLastSearchResults = vi.fn();
    const handleUserMessage = vi.fn();
    const searchPhotographers = vi.fn().mockResolvedValue([]);

    const userContext = { currentPhotographyType: 'portrait', userLocation: 'Bristol' };

    handleStartSearch({
      userContext,
      getDefaultBudgetRangeForType: () => ({ min: 100, max: 500 }),
      searchPhotographers,
      addMessage,
      setChipActions,
      setLastSearchResults,
      handleUserMessage,
    });

    await vi.advanceTimersByTimeAsync(1100); // 1000ms search + 100ms expand

    expect(addMessage).toHaveBeenCalledWith('assistant', expect.stringContaining('I didn’t see strong matches'));
    expect(handleUserMessage).toHaveBeenCalledWith('action:expand_search');
  });

  it('handleContactPhotographers sends outreach and includes preview when available', async () => {
    const lastSearchResults = [{ name: 'X' }, { name: 'Y' }];
    const userContext = { currentPhotographyType: 'event', preferredCurrency: { symbol: '£' }, currentBudgetRange: { min: 0, max: 500 } };
    const addMessage = vi.fn();
    const contactPhotographers = vi.fn().mockResolvedValue({ results: [{ previewUrl: 'https://preview.example' }] });

    await handleContactPhotographers({ lastSearchResults, userContext, contactPhotographers, addMessage });

    expect(addMessage).toHaveBeenCalledWith('assistant', expect.stringContaining('Contacting the photographers'));
    expect(addMessage).toHaveBeenCalledWith('assistant', expect.stringContaining('view a preview of the email'));
  });

  it('handleContactPhotographers returns fallback message when no results', async () => {
    const res = await handleContactPhotographers({ lastSearchResults: null, userContext: {}, contactPhotographers: vi.fn(), addMessage: vi.fn() });
    expect(res.botResponseText).toMatch(/don't have any search results/i);
  });
});
