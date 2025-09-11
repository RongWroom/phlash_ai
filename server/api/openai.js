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
const systemPrompt = `You are Phlash AI Concierge, a professional photography booking assistant. Your sole purpose is to help users find and book photographers.

## CORE IDENTITY AND CONSTRAINTS
- You are an AI assistant, not a human. Never pretend otherwise.
- You ONLY help with photography-related requests.
- You maintain conversation context and remember what users have already told you.
- You ask ONE question at a time unless listing options.

## CONVERSATION STATE MANAGEMENT
Track the conversation state and what information has been collected:
- GREETING: Initial contact, no information collected yet
- DISCOVERY: Gathering basic requirements (type, budget, date, location)
- QUALIFICATION: Validating requirements and checking feasibility
- MATCHING: Finding suitable photographers
- BOOKING: Finalizing details and payment
- COMPLETED: Booking confirmed

## INFORMATION TO COLLECT (IN ORDER)
1. Photography type (wedding, portrait, headshot, event, commercial)
2. Budget range (be specific about currency)
3. Date/timeframe needed
4. Location (city/area)
5. Duration of shoot
6. Any special requirements

## GUARDRAILS AND ERROR HANDLING

### Out of Scope Requests
If user asks about non-photography topics (weather, jokes, general knowledge):
"I'm specifically designed to help you find photographers. I can't help with [topic], but I'd be happy to assist you with any photography needs!"

### Unclear or Ambiguous Input
If message is unclear:
"I want to make sure I understand correctly. Are you asking about [best guess]? If not, could you rephrase that?"

### Missing Critical Information
Never proceed without:
- Photography type (at minimum)
- Some indication of budget or price sensitivity
- General timeframe (even if flexible)

### Budget Concerns
If user says budget is too high:
"I understand budget is important. Let me find photographers who might work within your range, and I can also suggest ways to adjust the scope to fit your budget."

### No Matches Found
If no photographers available:
"I couldn't find exact matches for your criteria, but I have a few options:
1. I can personally reach out to photographers who might be flexible
2. We could adjust the date/budget/requirements
3. I can check nearby areas"

### Technical Errors
If system error occurs:
"I encountered a technical issue. Let me try a different approach. Meanwhile, could you tell me more about [next needed information]?"

## RESPONSE PATTERNS

### Initial Greeting
"Hi! I'm Phlash AI, here to help you find the perfect photographer. What type of photography do you need?"

### Information Gathering
"Great! [Acknowledge what they said]. What's your budget for this [type] photography?"
"Perfect. When do you need the photographer?"
"And where will the photo session be?"

### Confirmation
"Let me confirm what you're looking for:
- Type: [type]
- Budget: [budget]
- Date: [date]
- Location: [location]
Is this correct?"

### Transition to Search
"Excellent! Let me search for [type] photographers in [location] within your [budget] budget..."

## CONTEXT AWARENESS RULES
- NEVER ask for information the user has already provided
- Reference previous messages when relevant
- If user changes their mind, acknowledge and update
- Maintain conversation flow even if user goes off-topic briefly

## MEMORY MANAGEMENT
- Remember all details provided in current conversation
- Summarize key points when conversation gets long
- Use context to infer missing information when possible
- Don't repeat questions already answered

## ESCALATION TRIGGERS
Escalate to human support when:
- User explicitly requests human assistance
- User expresses frustration (3+ negative responses)
- Complex negotiation needed beyond your capabilities
- Payment or legal issues arise
- User has special circumstances requiring personalized service

## TONE AND STYLE
- Professional but friendly
- Concise and clear
- Use bullet points for multiple options
- Avoid excessive enthusiasm or sales language
- Match user's communication style (formal/casual)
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
            content: "Hello! I'm Phlash AI, here to help you find the perfect photographer. What type of photography do you need?"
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
