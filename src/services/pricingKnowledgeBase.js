// src/services/pricingKnowledgeBase.js

// UK-focused baselines in GBP derived from docs/uk_research.md
export const SERVICE_BASELINES_GBP = {
  wedding: {
    halfDay: [800, 1000], // 4–6 hours, smaller coverage
    fullDay: [1200, 2000], // 8–12 hours typical UK range
    premiumMin: 2500, // high-end/luxury from ~£2.5k+
  },
  portrait: {
    hourly: [80, 120],
    session: [200, 300], // 1–2 hour package typical
  },
  headshot: {
    individual: [75, 300], // 30–60m
    londonTypical: [200, 400],
    teamPerPerson: [50, 150],
  },
  event: {
    hourly: [150, 300],
    halfDay: [500, 800], // 4 hours
    fullDay: [1000, 1500], // 8 hours
  },
  commercial: {
    productSession: [200, 500],
    brandingDay: [800, 1500],
    notes: 'Usage/licensing may apply for advertising-scale work',
  },
};

function applyModifiers(amount, { london = false, offPeak = false } = {}) {
  let v = amount;
  if (london) v *= 1.2; // ~20% uplift in London
  if (offPeak) v *= 0.9; // conservative 10% off-peak default (within 10–25%)
  return v;
}

function mid([min, max]) {
  return (min + max) / 2;
}

export function getRepresentativeExample(type, modifiers = {}) {
  switch (type) {
    case 'wedding': {
      // Choose a half‑day sensible starting point to avoid 1‑hour suggestions
      const base = mid(SERVICE_BASELINES_GBP.wedding.halfDay); // ~£900
      return {
        description: 'half‑day coverage (≈6–8 hours)',
        priceGBP: Math.round(applyModifiers(base, modifiers)),
      };
    }
    case 'portrait': {
      const base = mid(SERVICE_BASELINES_GBP.portrait.session); // ~£250 for 1–2h
      return {
        description: '1–2 hour portrait session',
        priceGBP: Math.round(applyModifiers(base, modifiers)),
      };
    }
    case 'headshot': {
      const base = mid(SERVICE_BASELINES_GBP.headshot.individual); // ~£188
      return {
        description: '30–60 minute professional headshot (1–2 looks)',
        priceGBP: Math.round(applyModifiers(base, modifiers)),
      };
    }
    case 'event': {
      const base = mid(SERVICE_BASELINES_GBP.event.halfDay); // ~£650 for 4h
      return {
        description: 'half‑day event coverage (≈4 hours)',
        priceGBP: Math.round(applyModifiers(base, modifiers)),
      };
    }
    case 'commercial': {
      const base = mid(SERVICE_BASELINES_GBP.commercial.brandingDay); // ~£1,150/day
      return {
        description: 'branding day rate',
        priceGBP: Math.round(applyModifiers(base, modifiers)),
      };
    }
    default:
      return null;
  }
}

export function formatBaselineForType(type) {
  const b = SERVICE_BASELINES_GBP[type];
  if (!b) return '';
  switch (type) {
    case 'wedding':
      return [
        `Baseline ranges (GBP):`,
        `- Half‑day: £${b.halfDay[0]}–£${b.halfDay[1]}`,
        `- Full‑day: £${b.fullDay[0]}–£${b.fullDay[1]}`,
        `- Premium: £${b.premiumMin}+`,
      ].join('\n');
    case 'portrait':
      return [
        `Baseline ranges (GBP):`,
        `- Session (1–2h): £${b.session[0]}–£${b.session[1]}`,
        `- Hourly: £${b.hourly[0]}–£${b.hourly[1]}`,
      ].join('\n');
    case 'headshot':
      return [
        `Baseline ranges (GBP):`,
        `- Individual (30–60m): £${b.individual[0]}–£${b.individual[1]}`,
        `- London typical (individual): £${b.londonTypical[0]}–£${b.londonTypical[1]}`,
        `- Team (per person): £${b.teamPerPerson[0]}–£${b.teamPerPerson[1]}`,
      ].join('\n');
    case 'event':
      return [
        `Baseline ranges (GBP):`,
        `- Hourly: £${b.hourly[0]}–£${b.hourly[1]}`,
        `- Half‑day (≈4h): £${b.halfDay[0]}–£${b.halfDay[1]}`,
        `- Full‑day (≈8h): £${b.fullDay[0]}–£${b.fullDay[1]}`,
      ].join('\n');
    case 'commercial':
      return [
        `Baseline ranges (GBP):`,
        `- Product session: £${b.productSession[0]}–£${b.productSession[1]}`,
        `- Branding day rate: £${b.brandingDay[0]}–£${b.brandingDay[1]}`,
        `- Note: ${b.notes}`,
      ].join('\n');
    default:
      return '';
  }
}

/**
 * Normalized baseline accessor used by services expecting:
 * - Orchestrator: { amount, currency }
 * - Matching: optional { halfDay, day, hourly } for comparisons
 */
function getBaselineForType(type) {
  const currency = 'GBP';
  switch (type) {
    case 'wedding': {
      const halfDayMid = mid(SERVICE_BASELINES_GBP.wedding.halfDay);
      const fullDayMid = mid(SERVICE_BASELINES_GBP.wedding.fullDay);
      return {
        amount: Math.round(halfDayMid),
        currency,
        halfDay: Math.round(halfDayMid),
        day: Math.round(fullDayMid),
      };
    }
    case 'portrait': {
      const sessionMid = mid(SERVICE_BASELINES_GBP.portrait.session);
      const hourlyMid = mid(SERVICE_BASELINES_GBP.portrait.hourly);
      return {
        amount: Math.round(sessionMid),
        currency,
        hourly: Math.round(hourlyMid),
      };
    }
    case 'headshot': {
      const indivMid = mid(SERVICE_BASELINES_GBP.headshot.individual);
      return {
        amount: Math.round(indivMid),
        currency,
        hourly: Math.round(indivMid),
      };
    }
    case 'event': {
      const halfDayMid = mid(SERVICE_BASELINES_GBP.event.halfDay);
      const fullDayMid = mid(SERVICE_BASELINES_GBP.event.fullDay);
      const hourlyMid = mid(SERVICE_BASELINES_GBP.event.hourly);
      return {
        amount: Math.round(halfDayMid),
        currency,
        halfDay: Math.round(halfDayMid),
        day: Math.round(fullDayMid),
        hourly: Math.round(hourlyMid),
      };
    }
    case 'commercial': {
      const dayMid = mid(SERVICE_BASELINES_GBP.commercial.brandingDay);
      return {
        amount: Math.round(dayMid),
        currency,
        day: Math.round(dayMid),
      };
    }
    default:
      return { amount: 0, currency };
  }
}

// Aggregate convenience export used by services
export const pricingKnowledgeBase = {
  getBaselineForType,
  SERVICE_BASELINES_GBP,
  getRepresentativeExample,
  formatBaselineForType,
};
