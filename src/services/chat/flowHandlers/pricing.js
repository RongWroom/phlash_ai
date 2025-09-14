// src/services/chat/flowHandlers/pricing.js
import { getRepresentativeExample, formatBaselineForType } from '../../pricingKnowledgeBase';
import { DEFAULT_CURRENCY, NORMALIZE_TYPE } from '../constants';
import { formatPrice } from '../formatters';

export function handleInquirePricing(userContext) {
  const currentTypeRaw = userContext.currentPhotographyType || 'general';
  const currentType = NORMALIZE_TYPE(currentTypeRaw);
  const example = getRepresentativeExample(currentType);

  let botResponseText;
  if (example) {
    const formatted = formatPrice(example.priceGBP, DEFAULT_CURRENCY);
    botResponseText = `For ${currentType} services, a sensible starting point is ${example.description}, typically around ${formatted}.`;
    const baseline = formatBaselineForType(currentType);
    if (baseline) botResponseText += `\n\n${baseline}`;
    if (currentType === 'commercial') {
      botResponseText += `\n\nBudgets for commercial work can vary significantly based on scope (usage rights, production complexity, styling, team). Note: corporate/actors headshots are treated as Headshots, not Commercial.`;
    }
  } else {
    botResponseText = "Our pricing varies by scope and duration. What type of photography are you interested in?";
    botResponseText += `\n[Weddings](action:ask_about_weddings) | [Portraits](action:ask_about_portraits) | [Headshots](action:ask_about_headshots)`;
  }

  botResponseText += `\nWould you like to discuss [Specific Packages](action:show_packages_${currentType}) or [Request a Custom Quote](action:request_custom_quote)?`;

  return { botResponseText };
}
