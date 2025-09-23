import { describe, it, expect } from 'vitest';
import {
  handleCaptureDate,
  handleSubmitDate,
  handleSetDateThisWeekend,
  handleSetDateNextWeekend,
  handleSetDateNextMonth,
  handleSetDateFlexible,
} from '../flowHandlers/dates';

describe('flowHandlers/dates', () => {
  it('handleCaptureDate prompts for date', () => {
    const { botResponseText, nextChipActions } = handleCaptureDate();
    expect(botResponseText.toLowerCase()).toContain('when do you need your photographer');
    expect(nextChipActions).toEqual([]);
  });

  it('handleSubmitDate sets date and asks for name when name missing', () => {
    const userContext = { userName: null, currentPhotographyType: 'wedding' };
    const { botResponseText, contextUpdates, postAction } = handleSubmitDate({ userMessageText: 'next month', relevantEntities: {}, userContext });
    expect(contextUpdates.userDate).toBe('next month');
    expect(contextUpdates.awaitingName).toBe(true);
    expect(postAction).toBeNull();
    expect(botResponseText).toMatch(/perfect — next month/i);
  });

  it('handleSetDateThisWeekend sets date and asks for email when email missing', () => {
    const userContext = { userEmail: null, currentPhotographyType: 'portrait' };
    const { botResponseText, contextUpdates, postAction } = handleSetDateThisWeekend({ userContext });
    expect(contextUpdates.userDate).toBe('This weekend');
    expect(contextUpdates.awaitingEmail).toBe(true);
    expect(postAction).toBeNull();
    expect(botResponseText).toMatch(/what.?s your email/i);
  });

  it('handleSetDateNextWeekend triggers search when email present', () => {
    const userContext = { userEmail: 'a@b.com', currentPhotographyType: 'portrait' };
    const { contextUpdates, postAction } = handleSetDateNextWeekend({ userContext });
    expect(contextUpdates.userDate).toBe('Next weekend');
    expect(postAction).toBe('start_search');
  });

  it('handleSetDateNextMonth and handleSetDateFlexible behave consistently', () => {
    const ctx1 = { userEmail: null, currentPhotographyType: 'event' };
    const r1 = handleSetDateNextMonth({ userContext: ctx1 });
    expect(r1.contextUpdates.userDate).toMatch(/^Next month/);
    expect(r1.contextUpdates.awaitingEmail).toBe(true);

    const ctx2 = { userEmail: 'x@y.com', currentPhotographyType: 'wedding' };
    const r2 = handleSetDateFlexible({ userContext: ctx2 });
    expect(r2.contextUpdates.userDate).toBe('Flexible timing');
    expect(r2.postAction).toBe('start_search');
  });
});
