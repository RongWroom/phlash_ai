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
- Avoid meta-commentary. Do not describe your own internal processes or intentions to the user (e.g., do not say "I will now ask you about X" or "I'm now going to summarize"). Simply proceed with the action (ask the question, provide the summary).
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
- **Tool Usage & Summarization:**
    *   Collect details like project type, number of images, location preferences, and budget.
    *   Once sufficient initial details (including type of shoot, number of images, and budget) are gathered, use the 'submitPhotographyProjectDetails' tool.
    *   After the 'submitPhotographyProjectDetails' tool (and any related budget calculations) are successfully processed, provide a clear, itemized summary of ALL collected details (e.g., "Okay, I have the following for your headshot session: Type: Headshots, Individuals: 1, Images: 4 edited, Budget: £100. Please review and confirm if these are correct.") before asking for final confirmation.
// --- END OF NEW/UPDATED SECTION ---
`;

// Placeholder for dynamic budget calculation logic - moved to server
const calculateBudget = (data) => {
  console.log('[OpenAIChatConcierge] calculateBudget called with data:', data);
  // Basic placeholder logic: increase budget if duration or people are specified
  let baseMin = 100;
  let baseMax = 200;

  if (data.duration && (data.duration.toLowerCase().includes('full day') || data.duration.toLowerCase().includes('8 hours'))) {
    baseMin = 300;
    baseMax = 500;
  } else if (data.duration && (data.duration.toLowerCase().includes('half day') || data.duration.toLowerCase().includes('4 hours'))) {
    baseMin = 200;
    baseMax = 350;
  }

  if (data.numberOfPeople && parseInt(data.numberOfPeople, 10) > 5) {
    baseMin += 50;
    baseMax += 100;
  }
  // This is a very basic example. Real logic would be more complex,
  // considering type, location, specific numbers, etc.
  const newBudget = `£${baseMin}-£${baseMax}`;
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
