# ADR: UK Pricing Knowledge Base for Concierge Messaging

Date: 2025-09-09
Status: Accepted

## Context
We need the AI concierge to speak like a VIP assistant with realistic, UK-specific price expectations (e.g., weddings are half-day/full-day, not 1-hour). Prior responses relied on simplistic hardcoded examples, leading to unrealistic suggestions.

Source research lives in `docs/uk_research.md` and covers UK pricing across specialties (wedding, portrait, headshot, event, commercial) including typical ranges and contextual modifiers (London uplift, off-peak discounts).

## Decision
- Introduced a structured pricing knowledge base:
  - File: `src/services/pricingKnowledgeBase.js`
  - Exports GBP-based baselines and helpers:
    - `SERVICE_BASELINES_GBP`
    - `getRepresentativeExample(type, modifiers)` → returns a sensible baseline example (GBP)
    - `formatBaselineForType(type)` → returns human-readable baseline ranges for messaging
- Updated `src/hooks/useOpenAIChatConcierge.js` to:
  - Import knowledge base
  - Convert GBP baselines to the user’s preferred currency using the existing USD-based FX table via a `convertFromGBP()` helper
  - Replace unrealistic 1-hour suggestions with sensible baselines (e.g., weddings start at half-day; events use half-/full-day; commercial references day rates and usage notes)
  - Add tailored discovery prompts per type (VIP concierge tone)
- Kept “action:” links clickable but hidden from user bubbles in `src/components/ui/AIChat.jsx` to avoid surfacing internal triggers.

## Rationale
- Centralizes pricing guidance so messaging is consistent and easy to maintain.
- Aligns with UK market expectations to avoid lowballing high-importance services (especially weddings/events).
- Enables contextual pricing adjustments (London uplift, off-peak) without entangling UI or hook logic with raw constants.

## Consequences
- The concierge will present realistic ranges and ask smarter discovery questions.
- Future enhancements can derive modifiers from user context (date/location) and pipe into `getRepresentativeExample()`.
- Other services (e.g., pricing negotiation, availability) can leverage the same baselines for consistency.

## Future Work
- Infer `london` and `offPeak` modifiers from user-provided date/venue and apply in `getRepresentativeExample()`.
- Expand niches (fashion, food, property, pets) if the concierge adds flows for those categories.
- Connect to dynamic market data over time and capture analytics on user reactions to improve baseline guidance.
