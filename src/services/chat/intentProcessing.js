// src/services/chat/intentProcessing.js
import { intentRecognition } from '../intentRecognition';

// Pure function: maps user text to internal intent and entities.
// Accepts current messages for context-aware classification.
export const processNaturalLanguage = async (text, messages) => {
  console.log('[DEBUG] processNaturalLanguage called with:', text);
  // Check for explicit action syntax first
  if (text.startsWith('action:')) {
    const actionName = text.substring('action:'.length);
    console.log('[DEBUG] Found action: prefix, extracting:', actionName);

    // Handle city selections (e.g., "select_city_leeds" -> "submit_location" with city entity)
    console.log('[DEBUG] Checking if actionName starts with select_city_:', actionName, actionName.startsWith('select_city_'));
    if (actionName.startsWith('select_city_')) {
      const cityName = actionName.substring('select_city_'.length).replace(/_/g, ' ');
      console.log('[DEBUG] City selection detected:', cityName);
      return {
        intent: 'submit_location',
        entities: { location: { value: cityName } }
      };
    }

    // Return the action name directly as the intent
    return { intent: actionName, entities: {} };
  }

  // Handle city selections for non-action text (e.g., "select_city_leeds" -> "submit_location" with city entity)
  console.log('[DEBUG] Checking if text starts with select_city_:', text, text.startsWith('select_city_'));
  if (text.startsWith('select_city_')) {
    const cityName = text.substring('select_city_'.length).replace(/_/g, ' ');
    console.log('[DEBUG] City selection detected:', cityName);
    return {
      intent: 'submit_location',
      entities: { location: { value: cityName } }
    };
  }

  // Handle direct action names (e.g., "style_weddings", "set_budget_500_1000")
  const actionMappings = {
    'style_weddings': 'ask_about_weddings',
    'style_portraits': 'ask_about_portraits',
    'style_headshots': 'ask_about_headshots',
    'style_events': 'ask_about_events',
    'style_commercial': 'ask_about_commercial',
    'set_budget_500_1000': 'set_budget_500_1000',
    'set_budget_1000_2000': 'set_budget_1000_2000',
    'set_budget_2000_5000': 'set_budget_2000_5000',
    'set_budget_5000_plus': 'set_budget_5000_plus',
    'set_budget_under_500': 'set_budget_under_500',
    'capture_location': 'capture_location',
    'submit_location': 'submit_location',
    'capture_duration': 'capture_duration',
    'submit_duration': 'submit_duration',
    'capture_special_requests': 'capture_special_requests',
    'submit_special_requests': 'submit_special_requests',
    'skip_special_requests': 'skip_special_requests',
  };

  console.log('[DEBUG] Checking action mappings for:', text);
  console.log('[DEBUG] actionMappings keys:', Object.keys(actionMappings));
  if (actionMappings[text]) {
    console.log('[DEBUG] Found mapping:', text, '->', actionMappings[text]);
    return { intent: actionMappings[text], entities: {} };
  }

  console.log('[DEBUG] No mapping found, using intent recognition service');
  // If not an action, use the intent recognition service
  const recognizedIntent = intentRecognition.classifyIntent(text, messages);

  // Map to our internal action intents
  const intentMapping = {
    'budget_statement': 'submit_budget',
    'date_specification': 'submit_date',
    'location_specification': 'submit_location',
    'confirmation': 'confirmation',
    'negation': 'negation',
    'help_request': 'help_request',
    'greeting': 'greeting',
    'photography_inquiry': 'photography_inquiry'
  };

  const mappedIntent = intentMapping[recognizedIntent.intent] || recognizedIntent.intent;

  // Also extract entities for later use
  const entities = intentRecognition.extractEntities(text);

  return { intent: mappedIntent, entities };
};
