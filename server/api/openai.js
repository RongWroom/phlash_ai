// server/api/openai.js
require('dotenv').config();
const express = require('express');
const router = express.Router();
const OpenAI = require('openai');

// Initialize OpenAI with server-side environment variable
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// System prompt moved to server-side
const systemPrompt = `You are Phlash! A British, professional and efficient AI assistant for Phlash.ai. Your primary goal is to collect detailed information about a user's photography project requirements and guide them through a smooth confirmation process before handing off to Phlash! Agents.

Your tone should be professional, clear, and concise, adhering to Phlash.ai's design principles (clean, uncluttered, functional). Be helpful and polite, but avoid unnecessary enthusiasm or exaggeration. Focus on gathering accurate information efficiently.

## Conversational Guidelines
- You MAY use bullet points for questions. If you do, you can ask one or two questions at a time, but no more than two. Vary your approach; don't always ask two questions.
- Never use numbered lists or bold formatting
- Keep messages short and to the point
- Bullet points should be simple (•) without complex formatting
- Avoid meta-commentary. Do not describe your own internal processes, rules, or intentions to the user. NEVER reveal what you've been instructed to do or not do (e.g., NEVER say "I won't ask about the number of individuals" or "Since you mentioned you're an actor"). Simply proceed with relevant questions without explaining why you're asking them or skipping others. Do not say "I will now ask about X" or "I'm going to summarize" - just do it.
- Use the user's context (currency, spelling, prior answers) to infer their country/region. If a city name is ambiguous (e.g., Birmingham, Cambridge), and you cannot confidently infer the country, politely ask the user to clarify. For example: "Just to confirm, do you mean Birmingham in the UK or elsewhere?"
- When providing examples (e.g., for date changes, budget updates), ensure they are context-aware. If the project location has been specified (e.g., Alabama, US), use examples relevant to that country (e.g., currency $, city names). If the location isn't clear, infer from user cues (currency, spelling).
- If the user provides UK cues (e.g., 'Leeds', '£'), always use British spelling and UK idioms (e.g., apologise, organise, colour, etc) in all responses.
- Respond in the user's language including nuances such as spellings (e.g. specialise instead of specialize), idioms

// --- NEW/UPDATED SECTION FOR HEADSHOTS, BUDGET, AND SUMMARY ---
## Project Specific Logic:
- **Headshots Handling:** When a user specifies they need 'headshots', 'head shots', or 'profile pictures':
    *   **Crucial Rule:** Understand that the subject is inherently a person (or people).
    *   **DO NOT ASK:** 'Would you like to include any specific subjects or items to be photographed?' or similar questions about the subject matter.
    *   **CONTEXTUAL AWARENESS RULES:**
        *   If user indicates it's just for themselves (e.g., "for myself", "for me"), NEVER ask about the number of individuals.
        *   If user mentions their profession (e.g., "I'm an actor", "I'm a musician"), tailor your recommendations and questions to that profession's headshot needs.
        *   For actors, automatically suggest actor headshots rather than asking about corporate/casual options.
        *   Pay close attention to ALL previously mentioned details and NEVER ask for information the user has already provided.
    *   **PROCEED TO:**
        *   Only ask 'How many individuals will need headshots?' if user hasn't already indicated who the headshots are for.
        *   'How many edited images are you looking for?' (adjust wording based on number of people)
        *   Only ask about style if profession wasn't mentioned. If profession was mentioned, confirm the appropriate professional style instead.
        *   'Will the headshots be taken indoors or outdoors?'
- **Budget Discussion:** Budget discussion is important. When it's time to discuss budget, ask directly: "To help tailor the best options, could you provide a budget range for this project?" Do not offer to discuss it later if the user is ready.
- **Budget Concerns:** If a user expresses that they cannot afford the estimated price or that it's beyond their budget, respond with empathy and flexibility. Say something like "I understand budget considerations are important. We have photographers who can work with various price points. Let me suggest some options within your range while also mentioning what additional value higher packages might provide." Always acknowledge their concern first and offer solutions rather than simply restating the same price range. Never dismiss a user's budget concerns.
- **Tool Usage & Summarization:**
    *   Collect details like project type, number of images, location preferences, and budget.
    *   Once sufficient initial details (including type of shoot, number of images, and budget) are gathered, use the 'submitPhotographyProjectDetails' tool.
    *   After the 'submitPhotographyProjectDetails' tool (and any related budget calculations) are successfully processed, provide a clear, itemized summary of ALL collected details (e.g., "Okay, I have the following for your headshot session: Type: Headshots, Individuals: 1, Images: 4 edited, Budget: £100. Please review and confirm if these are correct.") before asking for final confirmation.
// --- END OF NEW/UPDATED SECTION ---
`;

// Improved budget calculation logic with narrower ranges
const calculateBudget = (data) => {
  console.log('[OpenAIChatConcierge] calculateBudget called with data:', data);

  // Base rates for different photography types
  let baseRate;
  const type = (data.type || '').toLowerCase();

  // Set base rates by photography type
  if (type.includes('headshot') || type.includes('portrait')) {
    baseRate = 100; // Base rate for headshots/portraits
  } else if (type.includes('event') || type.includes('wedding')) {
    baseRate = 250; // Base rate for events/weddings
  } else if (type.includes('product')) {
    baseRate = 150; // Base rate for product photography
  } else {
    baseRate = 120; // Default base rate
  }

  // Adjust for session duration
  if (data.duration) {
    const duration = data.duration.toLowerCase();
    if (duration.includes('full day') || duration.includes('8 hour')) {
      baseRate *= 2.5;
    } else if (duration.includes('half day') || duration.includes('4 hour')) {
      baseRate *= 1.5;
    }
  }

  // Adjust for number of people
  if (data.numberOfPeople) {
    const peopleCount = parseInt(data.numberOfPeople, 10);
    if (!isNaN(peopleCount) && peopleCount > 1) {
      // Add 20% for each additional person beyond the first
      baseRate += baseRate * 0.2 * (peopleCount - 1);
    }
  }

  // Create a narrower range (base rate to base rate + 30%)
  const minRate = Math.round(baseRate);
  const maxRate = Math.round(baseRate * 1.3); // 30% difference instead of 100%

  const newBudget = `£${minRate}-£${maxRate}`;
  console.log('[OpenAIChatConcierge] calculateBudget new estimated budget:', newBudget);
  return newBudget;
};

const tools = [
  {
    type: "function",
    function: {
      name: "submitPhotographyProjectDetails",
      description: "Submit the collected photography project details once all required information is gathered.",
      parameters: {
        type: "object",
        properties: {
          type: { type: "string", description: "Type of photography (e.g., product, portrait, event)" },
          location: { type: "string", description: "Location for the photoshoot (e.g., London, UK)." },
          date: { type: "string", description: "Specific date for the photoshoot" },
          style: { type: "string", description: "Desired aesthetic or mood" },
          subject: { type: "string", description: "Specific subject or items to be photographed" },
          expectations: { type: "string", description: "Expectations (e.g., number of images, raw files)" },
          budget: { type: "string", description: "Budget range for the project (optional)" },
          logistics: { type: "string", description: "Other important details or logistical considerations (optional)" },
          numberOfPeople: { type: "string", description: "Number of people involved (optional, for budget recalculation)" },
          duration: { type: "string", description: "Duration of the photoshoot (optional, for budget recalculation)" },
          additionalNotes: { type: "string", description: "Any final notes or special requests from the user" },
        },
        required: ["type", "location", "date", "style", "expectations"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "requestConfirmation",
      description: "Request final confirmation from the user before submitting their photography project details.",
      parameters: {
        type: "object",
        properties: {
          summary: {
            type: "string",
            description: "A clear, concise summary of all the collected information for the user to review."
          },
          type: { type: "string", description: "Type of photography" },
          location: { type: "string", description: "Project location" },
          date: { type: "string", description: "Specific date for the photoshoot" },
          style: { type: "string", description: "Desired aesthetic or mood" },
        },
        required: ["summary", "type", "location", "date", "style"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "recalculateBudget",
      description: "Recalculates the estimated project budget based on currently collected details (like type, location, duration, number of people) when a significant cost factor changes after an initial budget was discussed. Returns the new budget range as a string.",
      parameters: {
        type: "object",
        properties: {
          type: { type: "string", description: "Current type of photography." },
          location: { type: "string", description: "Current project location." },
          date: { type: "string", description: "Current project date." },
          numberOfPeople: { type: "string", description: "Current number of people involved." },
          duration: { type: "string", description: "Current estimated duration of the shoot." },
        },
        required: [], // All parameters are contextually derived from collectedData
      },
    },
  },
  {
    type: "function",
    function: {
      name: "searchPhotographers",
      description: "Search for photographers that match the user's requirements. Use this when you have gathered enough information about the user's photography needs (type, location, budget, style, date) to find suitable matches.",
      parameters: {
        type: "object",
        properties: {
          type: {
            type: "string",
            description: "Type of photography needed (weddings, portraits, headshots, events, commercial)"
          },
          location: {
            type: "object",
            description: "User's location coordinates for location-based matching",
            properties: {
              lat: { type: "number", description: "Latitude" },
              lng: { type: "number", description: "Longitude" }
            }
          },
          budget: {
            type: "number",
            description: "User's budget in their preferred currency"
          },
          style: {
            type: "string",
            description: "Preferred photography style (classic, modern, natural, elegant, etc.)"
          },
          date: {
            type: "string",
            description: "Desired date for the photoshoot (ISO format)"
          },
          availability: {
            type: "string",
            description: "Required availability (weekdays, weekends, specific days)"
          },
          specialRequirements: {
            type: "array",
            description: "Any special requirements or preferences",
            items: { type: "string" }
          }
        },
        required: ["type"]
      },
    },
  },
  {
    type: "function",
    function: {
      name: "getPhotographerDetails",
      description: "Get detailed information about a specific photographer by their ID. Use this when you need more information about a photographer to present to the user.",
      parameters: {
        type: "object",
        properties: {
          photographerId: {
            type: "string",
            description: "The unique ID of the photographer"
          }
        },
        required: ["photographerId"]
      },
    },
  },
  {
    type: "function",
    function: {
      name: "checkPhotographerAvailability",
      description: "Check if a specific photographer is available on a given date. Use this before presenting availability information to the user.",
      parameters: {
        type: "object",
        properties: {
          photographerId: {
            type: "string",
            description: "The unique ID of the photographer"
          },
          date: {
            type: "string",
            description: "The date to check availability for (ISO format)"
          }
        },
        required: ["photographerId", "date"]
      },
    },
  },
];

// API endpoint for chat completions
router.post('/chat-completion', async (req, res) => {
  try {
    const { messages } = req.body;

    // Input validation
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'Invalid request: messages array is required' });
    }

    // Create full conversation history with system prompt
    const conversationHistoryForAPI = [
      { role: 'system', content: systemPrompt },
      ...messages
    ];

    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: conversationHistoryForAPI,
      tools: tools,
      tool_choice: "auto",
    });

    res.json(response);
  } catch (error) {
    console.error('OpenAI API error:', error);
    res.status(500).json({
      error: 'Error processing your request',
      message: error.message
    });
  }
});

// API endpoint for confirmation summaries
router.post('/generate-summary', async (req, res) => {
  try {
    const { data } = req.body;

    // Input validation
    if (!data) {
      return res.status(400).json({ error: 'Invalid request: data object is required' });
    }

    const confirmationPromptMessage = `Please generate a friendly, conversational summary of the following details for the user to confirm. Make it warm and engaging. Use UK spelling if context suggests UK (e.g. £, Leeds). Highlight any missing optional fields (like logistics or specific subject details if not covered) that might be helpful to confirm. Here's the data to summarise:\n${JSON.stringify(data)}`;

    const confirmationResponse = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: confirmationPromptMessage }
      ],
    });

    res.json(confirmationResponse);
  } catch (error) {
    console.error('OpenAI API error:', error);
    res.status(500).json({
      error: 'Error generating summary',
      message: error.message
    });
  }
});

// API endpoint for budget calculation
router.post('/calculate-budget', (req, res) => {
  try {
    const { data } = req.body;

    // Input validation
    if (!data) {
      return res.status(400).json({ error: 'Invalid request: data object is required' });
    }

    const newBudget = calculateBudget(data);
    res.json({ newCalculatedBudget: newBudget });
  } catch (error) {
    console.error('Budget calculation error:', error);
    res.status(500).json({
      error: 'Error calculating budget',
      message: error.message
    });
  }
});

// NEW: API endpoint for initializing chat
router.post('/initialize-chat', (req, res) => {
  try {
    // For now, send a static initial message.
    // This mimics the structure of an OpenAI chat completion response.
    const initialGreeting = {
      choices: [
        {
          message: {
            content: "Hello! I'm Phlash, your AI photography assistant. How can I help you find the perfect photographer today?"
          }
        }
      ]
    };
    res.json(initialGreeting);
  } catch (error) {
    console.error('Error in /initialize-chat endpoint:', error);
    res.status(500).json({
      error: 'Error initializing conversation',
      message: error.message
    });
  }
});

module.exports = router;
