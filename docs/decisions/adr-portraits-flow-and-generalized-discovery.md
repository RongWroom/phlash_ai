# ADR: Generalized Discovery Flow and Portraits Adaptation (UK)

Date: 2025-09-13
Status: Accepted
Owners: Phlash AI Concierge

## Context
We have stabilized the Wedding discovery flow in `src/hooks/useOpenAIChatConcierge.js` and chip handling in the chat UI. The desired outcome is to extend the same high-quality experience to other photography types, starting with Portraits, while respecting UK market norms from `docs/uk_research.md`.

Key learnings already implemented:
- Style → Name → Budget → Location → Date → Email → Search.
- Date chips appear right after Location, then we switch to free-text Email input.
- Intent mapping at the orchestrator boundary; robust local handling for `action:*` chips.
- Prevent chip override conflicts (esp. date vs. budget) and clear chips for email input.
- Show 2–3 preview matches in chat, send a curated list via email.

## Decision
Introduce type-aware budget presets and defaults while reusing existing budget action handlers. Specifically, introduce helper functions in the hook:
- `getBudgetChipsForType(type)`: Returns budget chips tailored to the selected photography type but mapped to existing budget actions.
- `getDefaultBudgetRangeForType(type)`: Provides sensible default min/max used only when the user has not specified a budget.

This preserves current action handlers (`set_budget_under_500`, `set_budget_500_1000`, `set_budget_1000_2000`, `set_budget_2000_5000`, `set_budget_5000_plus`) and avoids introducing new ones for now.

## Portraits (UK) rationale
From `docs/uk_research.md`:
- Portrait sessions typically 1–2 hours, ~£80–£120/hour; packages ~£200–£300.
- Newborn sessions are pricier (London: £350–£1,000; elsewhere ~£300–£500).

Therefore, we prioritize lower budget brackets and omit the very high bracket for Portraits chips:
- Under £500
- £500–£1,000
- £1,000–£2,000
- £2,000–£5,000

Default budget range used for search messaging when unspecified: £200–£500.

## Other types (initial mapping)
- Wedding: £500–£1,000; £1,000–£2,000; £2,000–£5,000; £5,000+ (default: £1,000–£2,000)
- Headshot: Under £500; £500–£1,000; £1,000–£2,000; £2,000–£5,000 (default: £150–£300)
- Event: £500–£1,000; £1,000–£2,000; £2,000–£5,000; £5,000+ (default: £500–£1,500)
- Commercial: £1,000–£2,000; £2,000–£5,000; £5,000+; (fallback include £500–£1,000) (default: £800–£1,500)

These are pragmatic approximations to keep action handlers stable while still presenting relevant choices.

## Implementation
- Add helper functions to `useOpenAIChatConcierge`.
- Use `getBudgetChipsForType` in `submit_name` and in the chip override at the end of `handleUserMessage`.
- Use `getDefaultBudgetRangeForType` in the `start_search` message when no user budget is set.
- No change to orchestrator protocol or server APIs.

## Consequences
- Users in Portraits and other types now see budget options that match expectations, improving conversion.
- We avoid new handlers for now; future refinement could add type-specific granular ranges.
- Search messaging defaults become type-aware, reducing confusion when budget wasn’t specified.

## Future Work
- Add optional session-length chips for Portraits (e.g., 1 hr, 2 hrs) and map to pricing expectations.
- Introduce refined budget brackets per type with dedicated handlers if needed.
- Expand email template to reflect type-specific pricing context.
- Add analytics to measure chip selection distribution per type.
