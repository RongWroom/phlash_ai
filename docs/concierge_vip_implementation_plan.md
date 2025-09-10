# VIP Concierge Implementation Plan

Date: 2025-09-09
Owner: Phlash AI
Status: In Progress
Version: 2.0

## Executive Summary
A comprehensive VIP-level concierge system that provides end-to-end photography booking services with intelligent conversation management, realistic UK pricing, automated workflows, and seamless service orchestration.

## Purpose
Create a robust, VIP-level concierge that guides users to the right photography services using realistic UK pricing baselines, thoughtful discovery questions, and a unified booking workflow (availability → negotiation → payment → confirmation), with strong reliability, analytics, and documentation.

## Architecture Overview

### Core Components
1. **VIP Concierge Orchestrator** (`vipConciergeOrchestrator.js`)
   - Central command center for all service interactions
   - State machine for workflow management
   - Event-driven architecture for service communication

2. **Service Layer**
   - Availability Service (calendar integration, conflict detection)
   - Pricing Negotiation Service (dynamic pricing, counter-offers)
   - Payment Service (Stripe integration, secure processing)
   - Escalation Service (human handoff, context preservation)
   - Proactive Service (follow-ups, reminders, recommendations)
   - Persistence Service (session management, context storage)
   - Analytics Service (metrics, insights, optimization)

3. **Conversation Intelligence**
   - Natural Language Processing for intent detection
   - Context-aware response generation
   - Multi-turn conversation management
   - Sentiment analysis for escalation triggers

---

## Objectives
- Ensure realistic, UK-appropriate expectations (e.g., weddings are half/full day — never 1-hour suggestions).
- Keep internal triggers like `action:*` hidden from users while retaining clickable rich-text options.
- Orchestrate services (availability, negotiation, payments, escalation) into a single, smooth workflow.
- Persist context, add proactive follow-ups, and build analytics for continuous improvement.

---

## Scope and Files
- UI: `src/components/ui/AIChat.jsx`
- Concierge logic: `src/hooks/useOpenAIChatConcierge.js`
- Pricing knowledge base (UK): `src/services/pricingKnowledgeBase.js`
- Availability: `src/services/availabilityService.js`
- Negotiation: `src/services/pricingNegotiationService.js`
- Payments: `src/services/paymentService.js`
- Proactive: `src/services/proactiveService.js`
- Escalation: `src/services/escalationService.js`
- Persistence: `src/services/persistenceService.js`
- Research source: `docs/uk_research.md`
- ADRs: `docs/decisions/`

---

## Phase 1 — Baselines, Tone, and UX (DONE/ENHANCE)
- **Hide internal actions:**
  - Suppress user messages that begin with `action:` in `src/components/ui/AIChat.jsx`.
- **VIP concierge tone and discovery:**
  - In `src/hooks/useOpenAIChatConcierge.js`, add tailored intros and questions per type (wedding, event, commercial, portrait, headshot).
- **UK pricing knowledge base:**
  - `src/services/pricingKnowledgeBase.js` holds GBP baselines and helpers:
    - `getRepresentativeExample(type, modifiers)`
    - `formatBaselineForType(type)`
  - Integrate into `useOpenAIChatConcierge.js` and convert GBP → user currency via `convertFromGBP()`.
- **Documentation:**
  - ADR added: `docs/decisions/adr-uk-pricing-knowledge-base.md`.

Deliverables: realistic baselines, better prompts, hidden internal actions.

---

## Phase 2 — Deeper Discovery and Modifiers (NEXT)
- **Wedding flow:**
  - Capture: civil vs large celebration, guest count, date, city/venue, priorities (prep, ceremony, speeches, reception).
  - Output: recommended half-day vs full-day coverage and price range; offer packages or custom quote.
- **Events & commercial flows:**
  - Events: agenda/duration, guest count, turnaround needs; present half-/full‑day baselines.
  - Commercial: brief/usage, locations, production needs; present day rates and usage notes.
- **Modifiers:**
  - London uplift (~+20%) when venue/city suggests London.
  - Off‑peak reductions (−10–25%) for weekday/winter dates.
  - Niche modifiers (e.g., sports events +~20%).
- **Persistence:**
  - Store captured context (currency, budget, date, city, type, modifiers) for continuity.

Deliverables: smarter branching and price adjustments based on date/location/use-case.

---

## Phase 3 — Unified Booking Workflow
- **Availability checks:**
  - After date + city captured, call `availabilityService.js`.
  - If no matches: propose alternatives (nearby photographers, date shifts, similar styles) and set reminders via Proactive Service.
- **Negotiation rules:**
  - Use `pricingNegotiationService.js` with baselines as guardrails.
  - If budget < baseline: propose scope trims (shorter coverage, fewer deliverables) or alternatives.
- **Payments and booking:**
  - Via `paymentService.js` (Stripe). Support deposits/full payments.
  - Clear confirmations and safe error messages. Never expose secrets to client.
- **Escalation:**
  - `escalationService.js`: trigger for repeated confusion, high-stakes customizations, or user request.
  - Pass full context to human support.

Deliverables: a seamless path from discovery to confirmed booking.

---

## Phase 4 — Proactive Concierge + Persistence
- **ProactiveService:**
  - Automated follow-ups for unanswered questions.
  - Reminders and alternative suggestions when availability is tight.
- **PersistenceService:**
  - Save conversation state and preferences for continuity across sessions.

Deliverables: higher completion rates and a VIP “always-on” feel.

---

## Reliability and Safety
- **FX robustness:**
  - Cache exchange rates; fallback to last-known; default to GBP/USD with clear messaging.
  - Locale-aware rounding and formatting.
- **Error handling and resilience:**
  - Timeouts + retries with backoff for OpenAI/FX calls; circuit-breakers for flaky dependencies.
  - User-facing errors are clear, actionable, and never reveal sensitive info.
- **Performance:**
  - Keep OpenAI context to rolling window; debounce inputs; keep message objects lean.
- **Security:**
  - Environment variables only; no secrets in client or logs.

---

## Analytics and Continuous Improvement
- **Event taxonomy & KPIs:**
  - Track intents, discovery completion, negotiation outcomes, availability success, conversion to quote/booking, drop‑offs.
- **Experimentation:**
  - A/B test discovery prompts and pricing presentations.
- **Feedback loop:**
  - Use analytics to refine baselines and negotiation bands by category/season.

---

## Testing & QA
- **Unit tests:**
  - Knowledge base helpers, currency conversion, modifiers.
- **Integration tests:**
  - Chat flows per category with varied budgets/locations/dates.
- **UI snapshots:**
  - Verify message rendering and hidden action triggers.
- **E2E:**
  - Full path: select type → provide details → availability → package suggestion → negotiation → payment → confirmation.
- **Manual QA checklist:**
  - Currency changes affect baselines.
  - London/off‑peak modifiers applied.
  - Escalation and proactive follow-ups behave correctly.

---

## Documentation
- **ADRs:**
  - Existing: UK pricing knowledge base.
  - Planned: modifiers (London/off‑peak), unified booking workflow.
- **README:**
  - Add summary of concierge behavior and how to adjust baselines.

---

## Acceptance Criteria
- Weddings never propose 1‑hour sessions; discovery aligns with half/full‑day norms.
- Events/commercial prompt for agenda/usage and avoid short-session fallbacks.
- Currency choice converts baselines properly; internal actions remain hidden.
- After date/city captured, availability is checked and alternatives suggested if needed.
- Negotiation respects baselines; payments complete with clear receipts.
- Robust error handling; no secret exposure; analytics capture key KPIs.

---

## Technical Implementation Details

### Workflow States
1. **DISCOVERY** - Initial conversation, gathering requirements
2. **QUALIFICATION** - Validating budget, dates, location
3. **MATCHING** - Finding suitable photographers
4. **AVAILABILITY** - Checking photographer schedules
5. **NEGOTIATION** - Price discussions and adjustments
6. **BOOKING** - Payment processing and confirmation
7. **FOLLOW_UP** - Post-booking support and feedback

### Data Models
```javascript
// Conversation Context
{
  sessionId: string,
  userId: string,
  state: WorkflowState,
  context: {
    photographyType: string,
    budget: { amount: number, currency: string },
    location: { city: string, venue: string },
    date: Date,
    requirements: Object,
    preferences: Object
  },
  history: Message[],
  metadata: Object
}

// Booking Request
{
  requestId: string,
  userId: string,
  photographerId: string,
  details: Object,
  pricing: Object,
  status: string,
  timestamps: Object
}
```

### Service Integration Points
- **OpenAI API**: Intent recognition and response generation
- **Stripe API**: Payment processing and invoice management
- **Calendar APIs**: Availability checking and booking management
- **Analytics Platform**: Event tracking and performance monitoring
- **Email/SMS Services**: Notifications and reminders

## Implementation Roadmap

### Week 1: Core Orchestrator
- [ ] Create VIP Concierge Orchestrator service
- [ ] Implement state machine for workflow management
- [ ] Set up event-driven architecture
- [ ] Integrate existing services

### Week 2: Intelligence Layer
- [ ] Enhance NLP for better intent detection
- [ ] Implement context-aware responses
- [ ] Add sentiment analysis
- [ ] Create escalation triggers

### Week 3: Persistence & Analytics
- [ ] Build conversation persistence
- [ ] Implement analytics tracking
- [ ] Create performance dashboards
- [ ] Add A/B testing framework

### Week 4: Testing & Optimization
- [ ] End-to-end testing
- [ ] Performance optimization
- [ ] Security audit
- [ ] Documentation completion
