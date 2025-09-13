# ADR: Chat Hook Refactor — Extracting Pure Utilities From `useOpenAIChatConcierge`

Date: 2025-09-13
Status: Accepted

## Context
`src/hooks/useOpenAIChatConcierge.js` had grown into a large file mixing many responsibilities:

- Orchestrating chat state and side-effects (React state/effects)
- Intent parsing and mapping
- Chip generation (city/date/budget)
- Formatting helpers and constants
- Large `switch`-based flow handling
- API client configuration

This made the code hard to navigate, test, and evolve without regressions.

## Decision
Extract pure utility modules and keep the hook as the orchestration layer.

### New Modules
- `src/services/chat/chipGenerators.js`
  - `generateCityChips`, `generateDateChips`, `getBudgetChipsForType`, `getDefaultBudgetRangeForType`
- `src/services/chat/messageUtils.js`
  - `extractActionsFromMarkdown`
- `src/services/chat/intentProcessing.js`
  - `processNaturalLanguage(text, messages)` (handles action: prefixes, city selectors, mappings, and intentRecognition)
- `src/services/chat/constants.js`
  - `DEFAULT_CURRENCY`, `NORMALIZE_TYPE`
- `src/services/chat/formatters.js`
  - `formatPrice(amount, currency)`

`useOpenAIChatConcierge.js` now imports these utilities and focuses on:
- React state & effects
- Session/context wiring (`vipConciergeOrchestrator`, `contextManager`)
- The high-level discovery flow (`handleUserMessage`)

No public API changes to the hook; existing consumers continue to work.

## Rationale
- Smaller, single-purpose modules are easier to unit test and reason about.
- Pure utilities can be reused across future chat UIs or services.
- Clear seams enable progressive extraction of flow handlers next (e.g., location/date/name/email) without big-bang refactors.

## Alternatives Considered
- Full migration to a state machine (XState). Deferred to avoid adding runtime complexity right now; the current extraction creates a clean path if we choose this later.
- Splitting by domain first (handlers) before utilities. We opted to extract low-risk pure utilities first to reduce file size safely, then move handlers next.

## Consequences
- Immediate reduction in hook size and complexity; build remains green.
- Minimal changes across codebase; only import paths updated.
- Lint improvements by removing unnecessary hook deps.

## Next Steps
- Extract `handleUserMessage` branches into `src/services/chat/flowHandlers/*` (e.g., `location.js`, `dates.js`, `identity.js`, `budget.js`). Each handler should return `{ botResponseText, nextChipActions, updatedUserContext }`.
- Add unit tests for `chipGenerators`, `intentProcessing`, and `formatters`.
- Consider state machine for discovery flow once handlers are modularized.
