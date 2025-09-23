import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import AIChat from '../AIChat';

// Mocks
// Use vi.hoisted so the factory sees an initialized reference
const { useHookMock, trackEventMock } = vi.hoisted(() => ({
  useHookMock: vi.fn(),
  trackEventMock: vi.fn(),
}));

vi.mock('../../../hooks/useOpenAIChatConcierge', () => ({
  default: useHookMock,
}));

vi.mock('../../../services/analyticsService', () => ({
  analyticsService: { trackEvent: trackEventMock },
}));

describe('AIChat ChipBar', () => {
  beforeEach(() => {
    useHookMock.mockReset();
    useHookMock.mockClear();
    trackEventMock.mockReset();
    trackEventMock.mockClear();
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('renders structured chipActions and dispatches correct actions', async () => {
    const handleUserMessageMock = vi.fn();
    useHookMock.mockImplementationOnce(() => ({
      messages: [{ id: 'm1', role: 'assistant', content: 'Pick one' }],
      isLoading: false,
      error: null,
      handleUserMessage: handleUserMessageMock,
      initializeConversationIfNeeded: vi.fn(() => undefined),
      initializationError: null,
      suggestionBubbles: [],
      chipActions: [
        { id: 'a1', label: 'Next week', action: 'next_week', type: 'send_text', priority: 'primary' },
        { id: 'a2', label: 'View more photographers', action: 'view_more', type: 'send_action', priority: 'secondary' },
      ],
      handleSuggestionClick: vi.fn(),
      isThinking: false,
      workflowState: 'discovery',
      userContext: { sessionId: 's1', lastBotMessageId: 'm1' },
    }));

    render(<AIChat isOpen={true} onClose={() => {}} onPhotographyRequest={() => {}} />);

    const nextWeekBtn = await screen.findByRole('button', { name: /Next week/i });
    const viewMoreBtn = await screen.findByRole('button', { name: /View more photographers/i });

    fireEvent.click(nextWeekBtn);
    expect(handleUserMessageMock).toHaveBeenCalledWith('Next week');

    fireEvent.click(viewMoreBtn);
    expect(handleUserMessageMock).toHaveBeenCalledWith('action:view_more');

    // Impression + click analytics
    expect(trackEventMock).toHaveBeenCalledWith('chip_impression', expect.any(Object));
    expect(trackEventMock).toHaveBeenCalledWith('chip_click', expect.objectContaining({ actionLabel: 'Next week' }));
    expect(trackEventMock).toHaveBeenCalledWith('chip_click', expect.objectContaining({ actionLabel: 'View more photographers' }));
  });

  it('falls back to suggestionBubbles when no chipActions', () => {
    const handleSuggestionClickMock = vi.fn();
    useHookMock.mockImplementationOnce(() => ({
      messages: [{ id: 'm1', role: 'assistant', content: 'Pick one' }],
      isLoading: false,
      error: null,
      handleUserMessage: vi.fn(),
      initializeConversationIfNeeded: vi.fn(() => undefined),
      initializationError: null,
      suggestionBubbles: ['Next week'],
      chipActions: [],
      handleSuggestionClick: handleSuggestionClickMock,
      isThinking: false,
      workflowState: 'discovery',
      userContext: { sessionId: 's1', lastBotMessageId: 'm1' },
    }));

    render(<AIChat isOpen={true} onClose={() => {}} onPhotographyRequest={() => {}} />);

    const nextWeekBtn = screen.getByRole('button', { name: /Next week/i });
    fireEvent.click(nextWeekBtn);
    expect(handleSuggestionClickMock).toHaveBeenCalledWith('Next week');
    expect(trackEventMock).toHaveBeenCalledWith('chip_click', expect.objectContaining({ actionLabel: 'Next week' }));
  });

  it('hides ChipBar when there are no actions nor suggestions', () => {
    useHookMock.mockImplementation(() => ({
      messages: [{ id: 'm2', role: 'assistant', content: 'No actions here' }],
      isLoading: false,
      error: null,
      handleUserMessage: vi.fn(),
      initializeConversationIfNeeded: vi.fn(() => undefined),
      initializationError: null,
      suggestionBubbles: [],
      chipActions: [],
      handleSuggestionClick: vi.fn(),
      isThinking: false,
      workflowState: 'negotiation',
      userContext: { sessionId: 's1', lastBotMessageId: 'm2' },
    }));

    render(<AIChat isOpen={true} onClose={() => {}} onPhotographyRequest={() => {}} />);
    
    // When both chipActions and suggestionBubbles are empty, no chip buttons should render
    expect(screen.queryByRole('button', { name: /Next week/i })).toBeNull();
    expect(screen.queryByRole('button', { name: /View more photographers/i })).toBeNull();
    expect(screen.queryByRole('group', { name: /quick actions/i })).toBeNull();
  });

  it('maps escalation suggestions to send_text actions', () => {
    const handleUserMessageMock = vi.fn();
    useHookMock.mockImplementationOnce(() => ({
      messages: [{ id: 'm3', role: 'assistant', content: 'No matches found' }],
      isLoading: false,
      error: null,
      handleUserMessage: handleUserMessageMock,
      initializeConversationIfNeeded: vi.fn().mockResolvedValue(undefined),
      initializationError: null,
      suggestionBubbles: [],
      chipActions: [
        { id: 's1', label: 'Reach out for me', action: 'reach_out_for_me', type: 'send_text', priority: 'primary' },
        { id: 's2', label: 'Increase budget', action: 'increase_budget', type: 'send_text', priority: 'secondary' },
        { id: 's3', label: 'Try different date', action: 'try_different_date', type: 'send_text', priority: 'secondary' },
      ],
      handleSuggestionClick: vi.fn(),
      isThinking: false,
      workflowState: 'escalation',
      userContext: { sessionId: 's1', lastBotMessageId: 'm3' },
    }));

    render(<AIChat isOpen={true} onClose={() => {}} onPhotographyRequest={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: /Reach out for me/i }));
    expect(handleUserMessageMock).toHaveBeenCalledWith('Reach out for me');
  });

  it('maps negotiation options to send_action actions', () => {
    const handleUserMessageMock = vi.fn();
    useHookMock.mockImplementationOnce(() => ({
      messages: [{ id: 'm4', role: 'assistant', content: 'We have an offer' }],
      isLoading: false,
      error: null,
      handleUserMessage: handleUserMessageMock,
      initializeConversationIfNeeded: vi.fn().mockResolvedValue(undefined),
      initializationError: null,
      suggestionBubbles: [],
      chipActions: [
        { id: 'o1', label: 'Accept offer', action: 'accept_offer', type: 'send_action', priority: 'primary' },
        { id: 'o2', label: 'Counter offer', action: 'counter_offer', type: 'send_action', priority: 'secondary' },
      ],
      handleSuggestionClick: vi.fn(),
      isThinking: false,
      workflowState: 'negotiation',
      userContext: { sessionId: 's1', lastBotMessageId: 'm4' },
    }));

    render(<AIChat isOpen={true} onClose={() => {}} onPhotographyRequest={() => {}} />);

    fireEvent.click(screen.getByRole('button', { name: /Accept offer/i }));
    expect(handleUserMessageMock).toHaveBeenCalledWith('action:accept_offer');
  });

  it('handles searching interim action (e.g., Cancel search) as send_action', () => {
    const handleUserMessageMock = vi.fn();
    useHookMock.mockImplementationOnce(() => ({
      messages: [{ id: 'm5', role: 'assistant', content: 'Searching…' }],
      isLoading: false,
      error: null,
      handleUserMessage: handleUserMessageMock,
      initializeConversationIfNeeded: vi.fn().mockResolvedValue(undefined),
      initializationError: null,
      suggestionBubbles: [],
      chipActions: [
        { id: 'c1', label: 'Cancel search', action: 'cancel_search', type: 'send_action', priority: 'secondary' }
      ],
      handleSuggestionClick: vi.fn(),
      isThinking: false,
      workflowState: 'matching',
      userContext: { sessionId: 's1', lastBotMessageId: 'm5' },
    }));

    render(<AIChat isOpen={true} onClose={() => {}} onPhotographyRequest={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: /Cancel search/i }));
    expect(handleUserMessageMock).toHaveBeenCalledWith('action:cancel_search');
  });
});
