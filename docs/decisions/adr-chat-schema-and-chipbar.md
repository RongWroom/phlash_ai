# ADR: Conversational Response Contract and ChipBar Behavior

- Status: Accepted
- Date: 2025-09-10
- Related tasks: tasks 1–7 (UI refactor), task 8 (this ADR), task 9 (contract tests)
- Components: `src/services/vipConciergeOrchestrator.js`, `src/hooks/useOpenAIChatConcierge.js`, `src/components/ui/AIChat.jsx`, `src/services/analyticsService.js`

## Context

We are refactoring the chat UI to:

- Safely render assistant Markdown (bold, lists, links) without exposing the app to XSS.
- Standardize the orchestrator’s response into a single contract that the UI can consume predictably.
- Drive suggestion chips (ChipBar) from that unified contract, replacing older ad-hoc fields.
- Keep inline `action:` links within Markdown in sync with ChipBar actions.
- Prepare the UI for analytics instrumentation around chip impressions and clicks.

This ADR documents the chosen contract, rendering rules, behavior, and migration plan.

## Decision

1. Unified response contract from orchestrator

   The orchestrator normalizes every response into the following shape using `normalizeResponse()`:

   ```json
   {
     "text": "string",
     "actions": [
       {
         "id": "string",
         "label": "Readable label",
         "action": "action_name_or_url",
         "type": "send_action|send_text|open_url",
         "priority": "primary|secondary|tertiary",
         "payload": { "optional": true }
       }
     ],
     "uiHint": { "optional": true },
     "state": "workflow_state",
     "responseType": "handler_specific_type",
     "success": true
   }
   ```

   - Legacy fields (`suggestions`, `options`, `alternatives`, `nextSteps`, `securePaymentUrl`) are mapped into `actions` by `normalizeResponse()` inside `vipConciergeOrchestrator.js`.
   - When a secure payment URL exists it is emitted as an `open_url` action with id `complete_payment`.

2. Action semantics

   - `send_text`: the chip injects the literal label as the next user message (e.g., “Next week”).
   - `send_action`: the chip sends a command to the orchestrator formatted as `action:<action>`.
   - `open_url`: the chip opens an external link via `window.open` (no navigation within the chat frame).

3. ChipBar rendering and source of truth

   - Chips are derived solely from the most recent assistant message.
   - If `actions` is empty, ChipBar is cleared (no stale chips).
   - If `actions` is missing but message text contains inline `action:` anchors like `[Label](action:foo)`, the hook extracts them as a fallback so the UI remains coherent.

4. Safe Markdown rendering with `action:` links

   - Markdown is rendered using `react-markdown` + `rehype-sanitize` with a custom schema that whitelists the `action:` URL scheme.
   - Inline anchors with `action:` are rendered as buttons and intercepted by the chat to prevent navigation.
   - Allowed elements include paragraphs, emphasis, strong, lists, and links. HTML injection is sanitized.

5. Async behavior and chip replacement

   - For multi-step flows (e.g., searching), the assistant may emit an interim message (e.g., “Searching...”) with temporary actions (e.g., `Cancel search`).
   - When results arrive, the latest assistant message replaces the interim chips, and the ChipBar updates accordingly.

6. Analytics instrumentation

   - Impressions: fire once per assistant message when chips appear.
     - Event: `chip_impression`
     - Payload: `{ sessionId, lastBotMessageId, state, actions: [{id,label,type,action}], source }`
   - Clicks: fire on every chip click.
     - Event: `chip_click`
     - Payload: `{ sessionId, lastBotMessageId, state, actionId, actionLabel, actionType, source }`
   - `source` indicates whether chips came from `chipActions` or legacy `suggestionBubbles` fallback.
   - Deduplication: Impressions use `lastBotMessageId` to avoid repeated events on minor re-renders.

7. Accessibility and UX

   - ChipBar buttons are native `<button>` elements for keyboard and screen reader support.
   - Buttons are disabled while the assistant is thinking to avoid duplicate sends.
   - Framer Motion is used for subtle enter/exit animations that respect reduced-motion preferences.

8. Copy rules

   - Budget ranges that begin at 0 are displayed as “Up to £X” (instead of “£0–£X”). See `formatBudgetDisplay()` in `vipConciergeOrchestrator.js`.

## Consequences

- The UI & orchestrator integration is simpler and more predictable: one `actions` array for every assistant message.
- Chips and inline action links are always in sync, reducing user confusion and edge cases.
- Analytics can now be consistently attached to the conversation state and specific actions for optimization.

## Alternatives considered

- Continue using multiple fields (`suggestions`, `options`, etc.) directly in the UI. Rejected due to inconsistent rendering and analytics friction.
- Render `action:` anchors as `<a>` with navigation. Rejected for accessibility and safety; buttons + interception are clearer and safer.

## Migration plan & checklist

- Orchestrator
  - [x] Implement `normalizeResponse()` in `vipConciergeOrchestrator.js` mapping legacy fields into `actions`.
  - [x] Prefer unified `text` + `actions` for all handlers.
- Hook
  - [x] Expose `chipActions` and derive from `response.actions` on every assistant turn.
  - [x] Fallback: parse inline `action:` anchors when `actions` is missing.
  - [x] Clear/replace chips on each assistant message.
- UI
  - [x] Render Markdown safely with `react-markdown` + `rehype-sanitize` (whitelist `action:` scheme).
  - [x] Render ChipBar from `chipActions`, fallback to legacy `suggestionBubbles` during migration.
  - [x] Intercept inline `action:` link clicks and route to the same handlers as chips.
- Analytics
  - [x] Instrument `chip_impression` and `chip_click` in `AIChat.jsx` via `analyticsService.trackEvent()`.
- Tests
  - [ ] Add contract tests (task 9) to verify chips render correctly per state and handlers dispatch correct actions/text.

## Testing strategy

- Unit/contract tests (Task 9):
  - Fixtures for DISCOVERY, MATCHING (searching interim), NO_MATCHES_ESCALATION, NEGOTIATION, PAYMENT, CONFIRMATION.
  - Assert that ChipBar labels match `actions`, `send_text` vs `send_action` dispatch correctly, and `actions=[]` hides the ChipBar.
- Manual smoke tests:
  - Verify chips update on every assistant turn and clear when none.
  - Verify that inline `[Label](action:foo)` links behave the same as ChipBar buttons.
  - Verify analytics events in the dev console.

## Open questions

- Abandonment: do we also track time-to-first-click and drop-off after impressions? (Future extension: `chip_abandonment`.)
- Cross-session stitching: define a consistent user/session acquisition strategy for analytics across tabs and devices.

## References

- `src/services/vipConciergeOrchestrator.js` — `normalizeResponse()`, `formatBudgetDisplay()`
- `src/hooks/useOpenAIChatConcierge.js` — `chipActions`, inline action extraction
- `src/components/ui/AIChat.jsx` — Markdown rendering, ChipBar + analytics instrumentation
- `src/services/analyticsService.js` — event tracking API
