Here's a dynamic bot logic template designed for a developer to implement for your Phlash AI website, incorporating best practices and strong customer service techniques.

This template assumes a core function (`handleUserMessage`) that acts as the entry point, and then delegates to various sub-functions for specific tasks. It emphasizes modularity, clear intent handling, context management, and graceful error handling.

---

## Phlash Chatbot: Dynamic Bot Logic Template for Developer

This document outlines the core logic for the Phlash chatbot's conversational flow, emphasizing intent recognition, dynamic response generation, context management (including currency), and customer service best practices.

### 1. Core Principles

- **Intent-Driven:** The bot's actions are primarily determined by understanding the user's intent (e.g., `ask_about_weddings`, `inquire_pricing`, `set_currency`).
- **Context-Aware:** The bot remembers key information from the conversation (e.g., preferred photography type, budget range, preferred currency) to provide relevant responses.
- **Modular:** Logic is broken down into small, testable functions for maintainability.
- **Dynamic:** Responses are generated on-the-fly, incorporating user-specific data and real-time information (like converted prices).
- **Customer-Centric:** Focus on clear communication, proactive assistance, graceful error handling, and easy human handoff.

---

### 2. Global Constants & Configuration

- **`DEFAULT_CURRENCY`**: `{ code: 'USD', symbol: '$' }` (or `{ code: 'GBP', symbol: '£' }` if UK-centric)
- **`EXCHANGE_RATES_API_ENDPOINT`**: `https://api.exchangerates.com/latest?base=USD` (Placeholder – _Developer: Replace with actual secure API endpoint for real-time rates_)
- **`PRODUCTS_PRICING`**: (Internal data structure for base prices, e.g., in USD)
  ```javascript
  const PRODUCT_PRICING = {
    wedding_basic: {
      usd_price: 1500,
      description: "6-hour shoot, 300 edited photos",
    },
    wedding_premium: {
      usd_price: 3500,
      description: "Full-day coverage, 600 edited photos, album",
    },
    portrait_standard: {
      usd_price: 300,
      description: "1-hour session, 20 edited photos",
    },
    // ... more services
  };
  ```
- **`SUPPORTED_CURRENCIES`**: Array of objects for display and internal mapping.
  ```javascript
  const SUPPORTED_CURRENCIES = [
    { code: "USD", symbol: "$", names: ["usd", "dollar", "dollars"] },
    { code: "GBP", symbol: "£", names: ["gbp", "pound", "pounds", "quid"] },
    { code: "EUR", symbol: "€", names: ["eur", "euro", "euros"] },
    // ... add more as needed
  ];
  ```

---

### 3. Chatbot State Management (Conceptual)

The React component will manage the chatbot's internal state.

```javascript
// Example of state object for a single conversation
// Managed within the Chatbot.jsx component using useState or useReducer
const conversationState = {
  messages: [], // Array of { id, sender: 'user'|'bot', text: 'Markdown string' }
  isLoading: false,
  userContext: {
    preferredCurrency: { code: "USD", symbol: "$" }, // Default or detected
    currentPhotographyType: null, // e.g., 'wedding', 'portrait'
    currentBudgetRange: null, // e.g., 'under_1k', '1k_3k'
    userName: null, // If collected
    hasAskedAboutCurrency: false, // To avoid asking repeatedly
    lastBotMessageId: null, // For "reply" functionality
    intentHistory: [], // Track recent intents for context
  },
  exchangeRates: {}, // Fetched dynamically
};
```

---

### 4. Core Bot Logic Function: `handleUserMessage(userMessageText, currentConversationState, setConversationState)`

This is the main entry point for every user input.

```javascript
/**
 * Processes a new user message, determines intent, and generates bot response.
 * @param {string} userMessageText - The raw text input from the user.
 * @param {object} currentConversationState - The current state of the chatbot conversation.
 * @param {function} setConversationState - React setState function to update the conversation state.
 * @returns {object} - The bot's response message object { id, sender, text }.
 */
async function handleUserMessage(
  userMessageText,
  currentConversationState,
  setConversationState
) {
  const { userContext } = currentConversationState;
  setConversationState((prevState) => ({ ...prevState, isLoading: true })); // Show typing indicator

  let botResponseText = "";
  let identifiedIntent = null;
  let relevantEntities = {}; // Data extracted from message (e.g., 'GBP', 'wedding')

  // --- Step 1: Pre-processing & Trigger/Intent Extraction ---
  // Prioritize explicit button actions, then keyword/NLU-based intents.
  if (userMessageText.startsWith("action:")) {
    identifiedIntent = userMessageText.split("action:")[1];
  } else {
    // Developer: Implement advanced NLU (e.g., call Dialogflow/Rasa API) here.
    // For a simpler setup, use robust keyword matching.
    const { intent, entities } = await processNaturalLanguage(
      userMessageText,
      userContext
    );
    identifiedIntent = intent;
    relevantEntities = entities;
  }

  // Update intent history for better context management
  userContext.intentHistory.push(identifiedIntent);
  if (userContext.intentHistory.length > 5) userContext.intentHistory.shift(); // Keep last 5 intents

  // --- Step 2: Context Update & Intent Fulfillment ---
  let updatedUserContext = { ...userContext }; // Create a mutable copy for this turn

  switch (identifiedIntent) {
    case "greeting":
      botResponseText = await generateGreetingResponse(updatedUserContext);
      break;

    case "set_currency":
      // If entities contain specific currency, set it immediately
      if (relevantEntities.currencyCode) {
        updatedUserContext.preferredCurrency = getCurrencyDetails(
          relevantEntities.currencyCode
        );
        botResponseText = `Understood! I've set your preferred currency to **${updatedUserContext.preferredCurrency.code} (${updatedUserContext.preferredCurrency.symbol})**.`;
      } else {
        botResponseText = await generateCurrencySelectionOptions();
      }
      updatedUserContext.hasAskedAboutCurrency = true; // Mark that we've addressed this
      break;

    case "set_currency_gbp": // From explicit button click
    case "set_currency_eur":
    case "set_currency_usd":
    case "set_currency_aud":
    case "set_currency_cad":
      const newCurrencyCode = identifiedIntent
        .replace("set_currency_", "")
        .toUpperCase();
      updatedUserContext.preferredCurrency =
        getCurrencyDetails(newCurrencyCode);
      botResponseText = `Excellent! All prices will now be shown in **${updatedUserContext.preferredCurrency.code} (${updatedUserContext.preferredCurrency.symbol})**.`;
      // Proactive suggestion: What next?
      botResponseText += `\n\nWhat type of photography are you interested in?
                [Weddings](action:ask_about_weddings)
                [Portraits](action:ask_about_portraits)
                [Commercial](action:ask_about_commercial)`;
      break;

    case "ask_about_weddings":
      updatedUserContext.currentPhotographyType = "wedding";
      botResponseText = `Wonderful! Wedding photography is our passion. To help me narrow down options, what's your estimated budget for photography? (e.g., "${formatPrice(
        1000,
        updatedUserContext.preferredCurrency
      )}", "${formatPrice(3000, updatedUserContext.preferredCurrency)}")

                [Under ${formatPrice(
                  1000,
                  updatedUserContext.preferredCurrency
                )}](action:budget_under_1k_wedding)
                [${formatPrice(
                  1000,
                  updatedUserContext.preferredCurrency
                )} - ${formatPrice(
        3000,
        updatedUserContext.preferredCurrency
      )}](action:budget_1k_3k_wedding)
                [Over ${formatPrice(
                  3000,
                  updatedUserContext.preferredCurrency
                )}](action:budget_over_3k_wedding)
                [I don't have a budget yet](action:no_budget_set)`;
      break;

    case "budget_under_1k_wedding":
      updatedUserContext.currentBudgetRange = "under_1k";
      botResponseText = `For wedding photography under **${formatPrice(
        1000,
        updatedUserContext.preferredCurrency
      )}**, we have fantastic emerging talents who offer great value.

                [See their portfolios](https://phlash.com/photographers/emerging?type=wedding)
                [What's included in a basic package?](action:inquire_package_details_basic_wedding)`;
      break;

    case "inquire_package_details_basic_wedding":
      const basicWeddingPackage = PRODUCT_PRICING.wedding_basic;
      const price = await convertPrice(
        basicWeddingPackage.usd_price,
        updatedUserContext.preferredCurrency.code
      );
      botResponseText = `Our basic wedding package starts from **${
        updatedUserContext.preferredCurrency.symbol
      }${price.toFixed(0)}**. This typically includes:
                * ${basicWeddingPackage.description}

                Would you like to explore premium options or get a custom quote?
                [Premium Packages](action:ask_about_premium_wedding_package)
                [Get Custom Quote](action:request_custom_quote)`;
      break;

    case "inquire_pricing":
      // If user just says "pricing", ask for context
      if (!updatedUserContext.currentPhotographyType) {
        botResponseText = `I can certainly help with pricing! What type of photography are you interested in? (e.g., Weddings, Portraits, Commercial)

                    [Weddings](action:ask_about_weddings)
                    [Portraits](action:ask_about_portraits)
                    [Commercial](action:ask_about_commercial)`;
      } else {
        // If context exists, provide relevant pricing
        switch (updatedUserContext.currentPhotographyType) {
          case "wedding":
            botResponseText = `For wedding photography, our packages start from **${formatPrice(
              PRODUCT_PRICING.wedding_basic.usd_price,
              updatedUserContext.preferredCurrency
            )}**. What budget range are you looking at?
                            [See Budget Options](action:ask_about_weddings)`; // Reuse flow
            break;
          // ... other types
        }
      }
      break;

    case "request_custom_quote":
      botResponseText = `Absolutely! To provide you with a personalized quote, could you please tell me your event date (if applicable), location, and any specific requirements?

                _You can also [fill out our custom quote form here](https://phlash.com/quote-form)._`;
      break;

    case "thanks":
      botResponseText = `You're very welcome! Is there anything else I can assist you with today?`;
      break;

    case "goodbye":
      botResponseText = `Goodbye! It was a pleasure assisting you. Feel free to come back anytime!`;
      break;

    case "human_handoff":
      botResponseText = `I understand you'd like to speak with a human. Please provide your email address or phone number, and a member of our team will get in touch with you shortly.

                _Our support hours are Monday-Friday, 9 AM - 5 PM BST._`;
      break;

    case "fallback": // When intent is not understood
    default:
      botResponseText = `I'm sorry, I didn't quite understand that. I can help with things like:
                * Finding **photographers by type** (Weddings, Portraits, Commercial)
                * Discussing **pricing and packages**
                * Setting your **preferred currency** (currently ${updatedUserContext.preferredCurrency.symbol})
                * Connecting you with a **human expert**

                Could you please rephrase or choose from an option below?
                [Start Over](action:greeting)
                [Contact Support](action:human_handoff)`;
      break;
  }

  // --- Step 3: Update State & Return Response ---
  setConversationState((prevState) => ({
    ...prevState,
    isLoading: false,
    userContext: updatedUserContext,
    messages: [
      ...prevState.messages,
      { id: Date.now(), sender: "bot", text: botResponseText },
    ],
  }));

  return {
    id: Date.now(),
    sender: "bot",
    text: botResponseText,
  };
}
```

---

### 5. Helper Functions (for Developer Implementation)

These functions need to be implemented by the developer.

#### `processNaturalLanguage(userMessageText, userContext)`

```javascript
/**
 * Analyzes user message to determine intent and extract entities.
 * This is where NLU (Natural Language Understanding) happens.
 * @param {string} userMessageText - The user's input.
 * @param {object} userContext - Current user context for better intent resolution.
 * @returns {object} - { intent: string, entities: object }
 */
async function processNaturalLanguage(userMessageText, userContext) {
  const lowerCaseMessage = userMessageText.toLowerCase();
  let intent = "fallback";
  let entities = {};

  // --- Intent Detection (Ordered by specificity/priority) ---

  // Human Handoff
  if (
    lowerCaseMessage.includes("talk to human") ||
    lowerCaseMessage.includes("speak to person") ||
    lowerCaseMessage.includes("agent") ||
    lowerCaseMessage.includes("support")
  ) {
    intent = "human_handoff";
    return { intent, entities };
  }

  // Greetings
  if (lowerCaseMessage.match(/\b(hi|hello|hey|greetings)\b/)) {
    intent = "greeting";
    return { intent, entities };
  }

  // Thanks
  if (lowerCaseMessage.match(/\b(thank you|thanks|cheers)\b/)) {
    intent = "thanks";
    return { intent, entities };
  }

  // Goodbye
  if (lowerCaseMessage.match(/\b(bye|goodbye|see ya|farewell)\b/)) {
    intent = "goodbye";
    return { intent, entities };
  }

  // Currency Setting (more advanced parsing)
  for (const currency of SUPPORTED_CURRENCIES) {
    for (const name of currency.names) {
      if (
        lowerCaseMessage.includes(name) ||
        lowerCaseMessage.includes(currency.symbol)
      ) {
        intent = "set_currency";
        entities.currencyCode = currency.code;
        return { intent, entities };
      }
    }
  }
  if (
    lowerCaseMessage.includes("currency") ||
    lowerCaseMessage.includes("£") ||
    lowerCaseMessage.includes("€") ||
    lowerCaseMessage.includes("$")
  ) {
    intent = "set_currency";
    // Further NLU could extract specific currency code if user types "in AUD"
    return { intent, entities };
  }

  // Photography Type Inquiries
  if (
    lowerCaseMessage.includes("wedding") ||
    lowerCaseMessage.includes("marriage")
  ) {
    intent = "ask_about_weddings";
    return { intent, entities };
  }
  if (
    lowerCaseMessage.includes("portrait") ||
    lowerCaseMessage.includes("headshot") ||
    lowerCaseMessage.includes("family photo")
  ) {
    intent = "ask_about_portraits";
    return { intent, entities };
  }
  if (
    lowerCaseMessage.includes("commercial") ||
    lowerCaseMessage.includes("business") ||
    lowerCaseMessage.includes("product photo")
  ) {
    intent = "ask_about_commercial";
    return { intent, entities };
  }

  // Pricing/Budget Inquiries
  if (
    lowerCaseMessage.includes("price") ||
    lowerCaseMessage.includes("cost") ||
    lowerCaseMessage.includes("budget") ||
    lowerCaseMessage.includes("how much")
  ) {
    intent = "inquire_pricing";
    // Developer: Add logic to extract budget range if present in message.
    return { intent, entities };
  }
  if (lowerCaseMessage.includes("quote")) {
    intent = "request_custom_quote";
    return { intent, entities };
  }

  // --- Fallback if no specific intent recognized ---
  return { intent: "fallback", entities: {} };
}
```

#### `generateGreetingResponse(userContext)`

```javascript
/**
 * Generates the initial greeting or a re-greeting message.
 * @param {object} userContext - Current user context.
 * @returns {string} - Markdown formatted greeting.
 */
async function generateGreetingResponse(userContext) {
  let greeting = `Hello! Welcome to Phlash. I can help you find the perfect photographer for your needs and budget.`;

  // Personalization (if userName is known)
  if (userContext.userName) {
    greeting = `Welcome back, ${userContext.userName}! How can I assist you today?`;
  }

  // Proactive suggestion
  greeting += ` What type of photography are you looking for today?

    [Weddings](action:ask_about_weddings)
    [Portraits](action:ask_about_portraits)
    [Commercial](action:ask_about_commercial)`;

  // Currency hint
  if (!userContext.hasAskedAboutCurrency) {
    greeting += `\n\n_By default, I'll show prices in **${userContext.preferredCurrency.code} (${userContext.preferredCurrency.symbol})**. [Change Currency](action:set_currency)_`;
  } else {
    greeting += `\n\n_Your current currency preference is **${userContext.preferredCurrency.code} (${userContext.preferredCurrency.symbol})**. [Change Currency](action:set_currency)_`;
  }

  return greeting;
}
```

#### `generateCurrencySelectionOptions()`

```javascript
/**
 * Generates response for currency selection.
 * @returns {string} - Markdown formatted options.
 */
function generateCurrencySelectionOptions() {
  let options = `No problem! Which currency would you prefer?`;
  SUPPORTED_CURRENCIES.forEach((c) => {
    options += `\n[${c.code} (${c.symbol})](${
      c.code === "USD"
        ? "action:set_currency_usd"
        : c.code === "GBP"
        ? "action:set_currency_gbp"
        : c.code === "EUR"
        ? "action:set_currency_eur"
        : "action:set_currency_" + c.code.toLowerCase()
    })`;
  });
  options += `\n[Other (type it out)](action:ask_for_currency_input)`; // Fallback for unsupported
  return options;
}
```

#### `getCurrencyDetails(code)`

```javascript
/**
 * Retrieves full currency object based on code.
 * @param {string} code - Currency code (e.g., 'USD', 'GBP').
 * @returns {object} - Currency details { code, symbol } or DEFAULT_CURRENCY.
 */
function getCurrencyDetails(code) {
  const found = SUPPORTED_CURRENCIES.find(
    (c) => c.code.toLowerCase() === code.toLowerCase()
  );
  return found || DEFAULT_CURRENCY;
}
```

#### `fetchExchangeRates()`

```javascript
/**
 * Fetches and updates exchange rates from an API.
 * @returns {object} - Exchange rates relative to base currency (e.g., USD).
 */
async function fetchExchangeRates() {
  try {
    // Developer: Implement secure API call. This should ideally be proxied via your backend
    // to avoid exposing API keys and for server-side caching.
    // Example: const response = await fetch('/api/exchange-rates');
    const response = await fetch(EXCHANGE_RATES_API_ENDPOINT);
    if (!response.ok) throw new Error("Failed to fetch exchange rates.");
    const data = await response.json();
    // Developer: Adjust `data.rates` structure based on your API response.
    // Ensure rates are relative to your `DEFAULT_CURRENCY` (e.g., USD).
    return data.rates; // Example: { "GBP": 0.79, "EUR": 0.92, ... }
  } catch (error) {
    console.error("Error fetching exchange rates:", error);
    // Fallback to cached/default rates if API fails
    return { USD: 1.0, GBP: 0.79, EUR: 0.92 }; // Stale fallback rates for robustness
  }
}
```

#### `convertPrice(basePriceUSD, targetCurrencyCode)`

```javascript
/**
 * Converts a price from USD to the target currency.
 * @param {number} basePriceUSD - The price in USD.
 * @param {string} targetCurrencyCode - The code of the target currency (e.g., 'GBP').
 * @returns {number} - The converted price.
 */
async function convertPrice(basePriceUSD, targetCurrencyCode) {
  // Ensure exchange rates are available in global state or fetched if needed
  if (Object.keys(conversationState.exchangeRates).length === 0) {
    conversationState.exchangeRates = await fetchExchangeRates(); // Fetch if not already
  }

  const rates = conversationState.exchangeRates; // Use rates from state

  if (targetCurrencyCode === "USD") {
    return basePriceUSD;
  }
  if (rates[targetCurrencyCode]) {
    return basePriceUSD * rates[targetCurrencyCode];
  }
  console.warn(
    `Exchange rate for ${targetCurrencyCode} not found. Returning USD price.`
  );
  return basePriceUSD; // Fallback to USD if conversion not possible
}
```

#### `formatPrice(usdAmount, currencyObject)`

```javascript
/**
 * Formats a USD amount into the target currency's symbol and value.
 * @param {number} usdAmount - The amount in USD.
 * @param {object} currencyObject - The currency object { code, symbol }.
 * @returns {string} - Formatted price string (e.g., "£1200", "$1500").
 */
async function formatPrice(usdAmount, currencyObject) {
  const converted = await convertPrice(usdAmount, currencyObject.code);
  // Adjust rounding based on currency. JPY has no decimals.
  const decimals = currencyObject.code === "JPY" ? 0 : 0; // Using 0 for general price display
  return `${currencyObject.symbol}${converted.toFixed(decimals)}`;
}
```

---

### 6. Customer Service Best Practices Integrated

- **Personalization:**
  - `generateGreetingResponse` checks for `userContext.userName`.
  - Currency is always shown as `preferredCurrency.symbol`.
- **Proactive Assistance:**
  - After setting currency, the bot immediately suggests `What type of photography...`.
  - When an intent is fulfilled, the bot often offers next logical steps (e.g., after package details, "Would you like to explore premium options?").
  - Fallback message offers clear paths forward and core functionalities.
- **Clarity & Conciseness:**
  - Markdown is used for clear formatting (bold, lists).
  - Buttons make navigation explicit.
- **Empathy & Tone:**
  - Phrases like "Wonderful!", "Great choice!", "Absolutely!" are used.
  - "I'm sorry, I didn't quite understand that." for fallbacks.
- **Error Handling / Fallback:**
  - `fallback` intent catches unrecognized inputs.
  - `convertPrice` includes a warning and fallback to USD if rates are missing.
- **Human Handoff:**
  - Explicit `human_handoff` intent and response.
  - Suggested in the `fallback` message.
  - Includes details on support hours.

---

### 7. Implementation Notes for Developer

- **NLU Integration:** For robust intent recognition beyond keywords, integrate with a dedicated NLU service (e.g., Dialogflow, Rasa, Azure Bot Service). `processNaturalLanguage` would then make an API call to this service.
- **Backend for Secure API Calls:** Exchange rate APIs and any other sensitive operations (like sending booking requests) should be handled by your backend to protect API keys and ensure data integrity. Your React app would call your own backend API, which then calls the external service.
- **Scalability:** For more complex flows, consider a state machine library or a more structured flow builder (like Dialogflow's visual interface) instead of just a large switch statement.
- **User Data Persistence:** If you want to remember user preferences (like `preferredCurrency` or `userName`) across sessions, you'll need to store this data in your backend database, associated with a user ID or browser fingerprint.
- **Testing:** Thoroughly test every conversational path, including edge cases and unexpected user inputs.
- **Performance:** Optimize React rendering for long message histories. Virtualization for chat messages can be beneficial.

This template provides a strong foundation. The developer can fill in the detailed implementation for each helper function and expand the `switch` statement for `identifiedIntent` to cover all desired conversational paths for Phlash.
