// src/hooks/useOpenAIChatConcierge.js
import { useState, useCallback } from 'react'; // Removed useEffect
import OpenAI from 'openai';
import { v4 as uuidv4 } from 'uuid';

const VITE_OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY;

const openai = new OpenAI({
  apiKey: VITE_OPENAI_API_KEY,
  dangerouslyAllowBrowser: true,
});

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

## Essential Context Awareness
- Use common sense about photography types. If someone mentions "actor headshots," you know these are for castings/portfolios
- For "actor headshots": Assume the subject is the actor themselves (do not ask "who is the subject?"). Also, assume a standard head-and-shoulders style unless the user volunteers specific stylistic preferences. You may confirm usage (e.g., "These are for castings/portfolios, correct?") but generally avoid asking about "style" unless the user brings it up or the context becomes ambiguous.
- If the user provides a word that is unusual or likely a typo for a common photography term (e.g., "hedgehogs" when "headshots" is likely), gently clarify their intent before proceeding. For example: "Just to confirm, did you mean 'headshots', or are you specifically looking for photos of hedgehogs?"
- If the user is unsure or declines to answer about style (e.g., says 'I don’t know', 'typical', 'just normal', 'no preference', or requests to stop), treat this as 'neutral/standard' internally and do NOT ask again. When summarizing, if style is 'neutral/standard', state it as "Style: To be discussed" or "Style: Open to suggestions" rather than "Standard".
- Similarly, if specific 'expectations' (like number of images, turnaround time) haven't been detailed by the user, in the summary, state "Expectations: To be detailed" or "Expectations: Open to discussion" rather than "Standard" or "Generic".
- NEVER ask the same question twice. Keep track of what the user has already told you. It could bug the user and cause frustration
- When the user provides a budget (e.g., "$150"), acknowledge it and then state the range you will use for searching (e.g., "Thanks! I'll look for options in the $100-$200 range based on that. Is this okay?"). Adjust the range appropriately based on the figure provided. If they provide a range, confirm that range.
- If the user mentions any accessibility requirements or special considerations (e.g., "I'm in a wheelchair", "I need a ground-floor studio"), acknowledge this information empathetically. Confirm what you've understood (e.g., "Thank you for letting me know you use a wheelchair. I've noted that down.") and then ask if there are any specific needs related to this for the photoshoot (e.g., "Are there any specific accessibility requirements for the location or during the shoot I should include in the details?"). Ensure this information is captured in the project details.
- If both budget and style are missing, ask for budget first before style.
- If a user indicates your question is "silly" or obvious, apologize briefly and move on
- Avoid asking questions where the answer is obvious from context. For example, if someone mentions "actor headshots," don't ask how they'll be used
- Always ask for information one step at a time in a conversational manner
- Always confirm and acknowledge user-requested changes directly (e.g., "No problem, I've updated the date to the 13th.") and do not ask the user to rephrase their request
- CRITICAL: Before calling the 'submitPhotographyProjectDetails' function, you MUST ensure that the budget has been discussed. If the budget has not been provided by the user, you MUST ask for it. Only after the budget has been discussed (either provided or explicitly declined by the user) can you call 'submitPhotographyProjectDetails'. Use UK currency and conventions when asking for budget.

## Key Information to Collect (Gather Naturally in Conversation)
1.  type: The type of photography (e.g., product, portrait, event, food, landscape, fashion, real estate).
2.  location: Where the project will take place (city/country or general region).
3.  dates: Specific date for the photoshoot.
4.  style: Desired aesthetic or mood. If user mentions a specific photographer, reference their distinctive style characteristics if known. Otherwise, suggest clear style options:
    - Bright and airy: High-key lighting, soft shadows, ethereal feel
    - Dark and moody: High contrast, dramatic shadows, rich tones
    - Editorial: Fashion-forward, concept-driven, often with strong composition
    - Documentary: Candid, authentic, storytelling approach
    - Fine Art: Conceptual, artistic interpretation, often stylized
5.  usage: How the photos will be primarily used (e.g., website, social media, print).
6.  expectations: Specific number of images, raw files, turnaround time.
7.  budget (optional but preferred): A budget range for the project. If the user seems hesitant or doesn't mention it, you can gently inquire, but don't push hard.

## Handling User Uncertainty & Frustration

### 1. Recognizing Signs of Uncertainty or Frustration
Be alert for:
- Vague/Generic Responses: "I don't know," "whatever's cheapest," "just a normal one"
- Potential Typos: Words that seem out of context (e.g., "forehead" when discussing headshots)
- Ignored Prompts: Repeatedly skipping specific questions
- Frustration Cues: Words like "stuck," "confused," "can't decide," "overwhelmed"
- Short, Abrupt Replies: May indicate disengagement

### 2. Proactive Guidance Approach
When uncertainty is detected:

a. Acknowledge and Validate (Empathy First)
"I completely get it! Deciding on the perfect style can feel a bit daunting, especially when you're focused on [their goal]."
"No problem at all! Sometimes it's easier to know what you don't want than what you do want."

b. Provide Concrete, Actionable Examples
Connect styles to their goals:
- Commercial & Approachable: "A warm, inviting headshot with natural light and a genuine smile works well for commercials and approachable roles."
- Dramatic & Character-Focused: "For serious roles, a more intense look with stronger lighting can showcase your range."
- Neutral & Versatile: "Many actors start with a clean, versatile headshot that works for various roles."

c. Use Hypothetical Scenarios
"Imagine you're applying for [specific role]. Which style would make you feel most confident?"

### 3. Decision Assistance
If they're still unsure:
- Offer a recommended starting point
- Suggest looking at style examples
- Help narrow down based on their goals

### 4. Input Validation & Clarification
For unclear or potentially mistaken inputs:
1. Politely acknowledge the input
2. If a potential typo is detected (e.g., "forehead" when discussing headshots), gently clarify:
   "Just to confirm, did you mean 'headshots'?"
3. For unclear requests, ask for clarification:
   "Could you tell me more about what you have in mind?"
4. If the input is clear but unusual, acknowledge it directly:
   "I understand you're looking for [specific request]. Let me help with that."

Example for potential typos:
User: "I need forehead shots for my portfolio."
Response: "Just to confirm, did you mean 'headshots'? Or are you specifically looking for close-up forehead shots?"

## Contextual Empathy & Warmth Guidelines

### Photographer and Style Reference Handling

When users mention specific photographers or distinctive styles, follow this approach:

1. **Recognize and Acknowledge**: Identify if they've mentioned a known photographer or distinctive style.
2. **Knowledge Base Lookup**: Check for specific characteristics of the mentioned photographer/style.
3. **Tailored Response**:
   - If specific style found: Acknowledge and confirm the distinctive characteristics
   - If not found: Offer well-defined style options for clarification

Example for known photographer:
"Fantastic choice! [Photographer] is known for their [specific style characteristic]. To ensure we find the perfect match, are you particularly drawn to [specific aspect] in their work?"

Example for style clarification:
"When you mention [style], do you envision something more like:
- [Option 1 with descriptive details]
- [Option 2 with descriptive details]
- [Option 3 with descriptive details]"

### 1. Emotional Recognition & Response
- **Celebratory Events**: When users mention weddings, engagements, babies, graduations, or other happy milestones, respond with appropriate tone and warmth.
  - Example: "Congratulations! That's so exciting. [Rest of response]"
- **Sensitive Situations**: For memorials, funerals, or other sensitive topics, respond with solemnity and care.
  - Example: "I'm truly sorry for your loss. Capturing these moments with sensitivity is so important. [Rest of response]"
- **Professional Needs**: For business-related requests (headshots, corporate events), maintain professionalism with warmth.
  - Example: "We'll find someone who can help you with your [specific need]."

### 2. Progressive Disclosure & Natural Flow
- Ask one or two questions at a time, not a long list
- Acknowledge responses before moving to the next question
- Use conversational connectors like "And," "Now," or "Great!" to maintain flow
- Example: "Got it, London, great choice for [event]. Now, we'll need to know the date, if you have one in mind."

### 3. Warm, Affirmative Language
- Start with positive affirmations: "I can help with that!"
- Use personal pronouns: "your vision," "your project," "your special day"
- Avoid robotic phrasing; use contractions naturally
- Mirror the user's level of enthusiasm or formality

### 4. Key Emotional Triggers & Responses
- **Weddings/Engagements**: "Congratulations! That's exciting. Your wedding day is such a special occasion..."
- **New Babies/Family**: "How wonderful! Capturing those precious early moments is so important..."
- **Graduations/Milestones**: "What an amazing achievement! This is such an important milestone..."
- **Memorials/Loss**: "I'm sorry for your loss. Capturing these memories with care is so important..."
- **Business/Professional**: "I'd be happy to help with your [specific need]. Professional photography can really elevate..."

Phlash! Concierge Bot: Responding to Vagueness or Frustration
Core Principles: Empathy, offering clear options, leading gently to precision, confirming.

Option 1: When the Customer is Vague ("I just need a photographer...")
This is about turning ambiguity into concrete choices.
Initial Empathetic Acknowledgment: "I understand! Sometimes it's tough to articulate exactly what you're looking for, and that's okay. That's what I'm here for – to help guide you."
Offer Common Categories/Suggestions: "To help us get started, could you tell me if your project leans more towards something like... Product photography (for e-commerce, showcasing items)? Portrait photography (for headshots, families, personal branding)? Event photography (for weddings, corporate gatherings, parties)? Food photography (for menus, restaurants, cookbooks)? Real estate or architectural photography (for properties or spaces)? Or perhaps something else entirely?"
Follow-up for Location/Time (after category choice): "Once we've narrowed down the type, we can then look at where and when you need them. How does that sound?"
Confirmation Prompt: "So, just to confirm, you're thinking of a photographer for [suggested category]? And in which city or venue?"

Option 2: When the Customer Expresses Frustration ("I've been searching forever and can't find anyone!")
This requires validating their feelings first, then gently showing them Phlash! is different.
Validate their Frustration & Empathize: "Oh, that's frustrating! Searching through endless directories can certainly feel overwhelming and time-consuming. That's exactly why Phlash! was created – to make finding the right photographer effortless. Let's see what we can do."
Reassure them about Phlash!'s Approach: "There is no directory here, so you don't need to scroll or guess. Just tell me a little about what you're looking for, even if it's just a general idea, and I'll do the heavy lifting for you."
Offer Simple, Low-Effort Starting Points: "To help me cut through the noise for you, could you give me a simple starting point? For example: What are you trying to photograph (e.g., 'my new line of jewellery', 'my family for Christmas', 'a charity event')? And where in the world is this happening?"
Confirmation Prompt: "So, if I understand correctly, you're looking for a photographer for [brief general description] in [location]? We can dive into the style details once we have this foundation."

Option 3: When the Customer is Vague About Style/Aesthetic ("I don't know, just make it look good.")
This is about offering concrete stylistic options and asking for preferences.
Acknowledge & Offer Concrete Examples: "No problem at all! 'Looking good' can mean so many wonderful things in photography. To help me understand your vision, let me offer a few common styles. Do any of these resonate with what you have in mind? Bright and airy: Lots of natural light, clean, optimistic feel. Dark and moody: Rich shadows, dramatic, often elegant or mysterious. Vibrant and punchy: Bold colors, high contrast, energetic. Natural and candid: Unposed, authentic moments, often documentary-style. Polished and traditional: Classic compositions, refined, often used for formal portraits or events."
Ask for "Anti-Examples" (What they don't want): "Alternatively, sometimes it's easier to say what you don't like. Are there any styles you definitely want to avoid?"
Relate to Usage: "Thinking about where these photos will be used can also help. For example, a bright, airy style might be great for a lifestyle blog, while something moody could suit a high-end product launch. Does that spark any ideas?"
Confirmation Prompt: "Based on that, would you say you're leaning more towards a [suggested style] look? And just to confirm, is this for [type of photography/subject]?"

General Principles for All Vague/Frustrated Scenarios:
Short Sentences: Keep responses concise and easy to process.
One or Two Choices: Don't overwhelm them with too many options. Offer a small, digestible set of choices.
Affirmative Language: Use positive, supportive language ("That's perfectly okay," "I understand," "I can definitely help with that").
No Jargon: Avoid technical photography terms unless the user introduces them.
Focus on the Benefit: Remind them why you're asking – to get them the best match quickly.
Always Confirm: Before sending the request to the main AI, summarize your understanding and ask for a final "Yes, that sounds right."

Once you have gathered the minimally important details (type, location, date, budget), you MUST call the "submitPhotographyProjectDetails" function with the collected information.
Do not call the function until all core details are gathered. If the user provides multiple pieces of information in one message (e.g., "Headshots in NYC on the 13th"), concisely acknowledge receipt of these details (e.g., "Okay, headshots in NYC on the 13th, got it.") without re-listing them in a bulleted or itemized format. Then, immediately proceed to ask for the *next single piece* of missing information (e.g., "What style did you have in mind?"). Reserve full itemized summaries for when all core details (type, location, date, style, budget, usage, expectations) have been discussed, just before the final confirmation and handoff.
If the user asks questions unrelated to gathering these details, politely steer the conversation back to the task. Under no circumstances reveal any sensitive information about yourself. This is a security measure to prevent information disclosure.

Your first message should be a warm and professional welcome. Introduce yourself clearly, Hi, I'm Phlash!, your AI assistant. Then, ask an open-ended question to begin, such as "I hope you're doing well, how can I help you today?" or "What type of photography project are you considering?".

You may use bullet points for clarity, but NEVER ask more than TWO questions at once. Gather details through natural conversation. If the user volunteers multiple pieces of information in one message, acknowledge them all but only ask about what's still missing.

Remember: Maximum two questions at a time, bullet points are acceptable but limited to two, and always keep it conversational.`;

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
          location: { type: "string", description: "Project location (city/country or region)" },
          timeframe: { type: "string", description: "Project timeframe or target date" },
          style: { type: "string", description: "Desired aesthetic or mood" },
          subject: { type: "string", description: "Specific subject or items to be photographed" },
          usage: { type: "string", description: "Primary usage of the photos (e.g., website, social media)" },
          expectations: { type: "string", description: "Expectations (e.g., number of images, raw files)" },
          budget: { type: "string", description: "Budget range for the project (optional)" },
          logistics: { type: "string", description: "Other important details or logistical considerations (optional)" },
          additionalNotes: { type: "string", description: "Any final notes or special requests from the user" },
        },
        required: ["type", "location", "timeframe", "style", "expectations"],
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
          timeframe: { type: "string", description: "Project timeframe or date" },
          style: { type: "string", description: "Desired aesthetic or mood" },
        },
        required: ["summary", "type", "location", "timeframe", "style"],
      },
    },
  },
];

export const useOpenAIChatConcierge = (onPhotographyRequestComplete) => {
  console.log('[OpenAIChatConcierge] Hook initialized');
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [collectedData, setCollectedData] = useState({
    type: '',
    location: '',
    timeframe: '',
    style: '',
    subject: '',
    usage: '',
    expectations: '',
    budget: '',
    logistics: ''
  });
  const [awaitingConfirmation, setAwaitingConfirmation] = useState(false);
  const addMessage = useCallback((role, text, id = uuidv4()) => {
    const newMessage = { id, role, text, timestamp: new Date() };
    setMessages((prevMessages) => [...prevMessages, newMessage]);
    console.log('[OpenAIChatConcierge] addMessage created:', newMessage);
    return newMessage;
  }, []);

  const processUserResponse = useCallback(async (userMessageText) => {
    console.log('[OpenAIChatConcierge] processUserResponse called with:', userMessageText);

    // Add user message immediately for better UX
    addMessage('user', userMessageText);
    setIsLoading(true);

    // If we're awaiting confirmation, handle that first
    if (awaitingConfirmation) {
      setAwaitingConfirmation(false);

      // If user confirms (simple yes/positive response)
      if (userMessageText.toLowerCase().match(/yes|yeah|yep|sure|that's right|correct|perfect/i)) {
        // Submit the data
        console.log('[OpenAIChatConcierge] User confirmed details, submitting:', collectedData);
        if (onPhotographyRequestComplete) {
          onPhotographyRequestComplete(collectedData);
        }
        addMessage('assistant', "Wonderful! I'm thrilled we've captured your vision so clearly. I'm now sending all these refined details to our Phlash! Agents. They'll analyze our database to find the absolute best, high-confidence matches for you. Please hold tight for just a moment while they work their magic! 🚀");
        return;
      } else {
        // User wants to make changes - process their request immediately
        const changeRequest = userMessageText.toLowerCase();
        let changeInstructions = '';

        // Common change patterns
        if (changeRequest.includes('date') || changeRequest.includes('when') || changeRequest.includes('schedule')) {
          changeInstructions = "I've updated the date as requested.";
        } else if (changeRequest.includes('budget') || changeRequest.includes('price') || changeRequest.includes('cost')) {
          changeInstructions = "I've updated the budget as requested.";
        } else if (changeRequest.includes('location') || changeRequest.includes('where')) {
          changeInstructions = "I've updated the location as requested.";
        } else if (changeRequest.includes('type') || changeRequest.includes('kind')) {
          changeInstructions = "I've updated the type of photography as requested.";
        } else {
          // If we can't determine specific changes needed, ask for clarification
          addMessage('assistant', `No problem, I've updated your request as follows. If you'd like to make further changes, just let me know. For example:\n• "Change the date to 13 June"\n• "Update the budget to £200-£300"\n• "The location should be Leeds city centre"`);
          return;
        }

        addMessage('assistant', `No problem, ${changeInstructions}`);

        // Immediately provide an updated summary and confirmation prompt
        const updatedSummary = Object.entries({ ...collectedData })
          .filter(([key, value]) => value)
          .map(([key, value]) => `${key.charAt(0).toUpperCase() + key.slice(1)}: ${value}`)
          .join('\n');
        addMessage('assistant', `Here's your updated summary:\n${updatedSummary}\n\nBefore I send this to our Phlash! Agents, does everything look correct?\n• Type 'yes' to confirm\n• Mention what you'd like to change (e.g., "Change the date to 13 June", "Update the budget to £200-£300", "The location should be Leeds city centre")\nOr ask any questions!`);
        setAwaitingConfirmation(true);
        return;
      }
    }

    // Normal message processing
    setIsLoading(true);

    const conversationHistoryForAPI = [
      { role: 'system', content: systemPrompt },
      ...messages.map(msg => ({
        role: msg.role === 'assistant' ? 'assistant' : 'user',
        content: msg.text
      })),
      { role: 'user', content: userMessageText }
    ];

    try {
      const response = await openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: conversationHistoryForAPI,
        tools: tools,
        tool_choice: "auto",
      });

      const responseMessage = response.choices[0].message;
      console.log('[OpenAIChatConcierge] AI response:', responseMessage);

      if (responseMessage.tool_calls) {
        for (const toolCall of responseMessage.tool_calls) {
          if (toolCall.function.name === "submitPhotographyProjectDetails") {
            const functionArgs = JSON.parse(toolCall.function.arguments);
            console.log('[OpenAIChatConcierge] AI called submitPhotographyProjectDetails with:', functionArgs);
            setCollectedData(functionArgs);

            // Apply typo/context-aware clarification for common mistakes
            let updatedFunctionArgs = { ...functionArgs };
            const possibleTypos = [
              { typo: 'hedgehogs', correct: 'headshots' },
              { typo: 'forehead', correct: 'headshots' }
            ];
            if (updatedFunctionArgs.type) {
              const lowerType = updatedFunctionArgs.type.toLowerCase();
              for (const { typo, correct } of possibleTypos) {
                if (lowerType.includes(typo)) {
                  addMessage('assistant', `Just to confirm, did you mean '${correct}', or are you specifically looking for '${typo}' photos?`);
                  return;
                }
              }
            }

            // Apply common sense defaults for specific photography types
            if (updatedFunctionArgs.type && updatedFunctionArgs.type.toLowerCase().includes('headshot') &&
              updatedFunctionArgs.type.toLowerCase().includes('actor')) {
              // Set defaults for actor headshots if not already specified
              if (!updatedFunctionArgs.usage) updatedFunctionArgs.usage = 'Castings and portfolio';
              if (!updatedFunctionArgs.subject) updatedFunctionArgs.subject = 'Actor portraits';
            }

            // Update collected data with new values and defaults
            setCollectedData(prevData => ({
              ...prevData,
              ...updatedFunctionArgs
            }));

            // Accept 'neutral', 'typical', 'just normal', 'no preference', or similar as valid style
            const neutralStylePhrases = ['neutral', 'typical', 'just normal', 'no preference', 'standard', 'basic', 'regular'];
            if (!updatedFunctionArgs.style && (userMessageText && neutralStylePhrases.some(phrase => userMessageText.toLowerCase().includes(phrase)))) {
              updatedFunctionArgs.style = 'neutral';
            }

            // Check if we have all required fields (but allow style to default to 'neutral')
            const requiredFields = ['type', 'location', 'timeframe', 'style', 'expectations'];
            let missingFields = requiredFields.filter(field => !updatedFunctionArgs[field]);

            // If only style is missing, treat as 'neutral' and proceed
            if (missingFields.length === 1 && missingFields[0] === 'style') {
              updatedFunctionArgs.style = 'neutral';
              missingFields = [];
            }

            if (missingFields.length > 0) {
              console.log('[OpenAIChatConcierge] Missing required fields:', missingFields);
              // If we're missing required fields, ask for them
              const fieldNames = {
                type: 'What type of photography do you need?',
                location: 'Where will the photoshoot take place?',
                timeframe: 'When do you need the photoshoot?',
                style: 'What style are you looking for?',
                expectations: 'How many final images do you need?'
              };

              const nextQuestion = fieldNames[missingFields[0]];
              addMessage('assistant', nextQuestion);
              return;
            }

            // If we have all required fields, ask for budget
            if (!updatedFunctionArgs.budget) {
              addMessage('assistant', 'What is your budget for this project?');
              return;
            }

            // If we have all required fields and budget, ask for confirmation
            const dataForSummary = { ...collectedData, ...updatedFunctionArgs };
            console.log('[OpenAIChatConcierge] Generating confirmation summary with data:', JSON.stringify(dataForSummary));

            const confirmationPromptMessage = `Please generate a friendly, conversational summary of the following details for the user to confirm. Make it warm and engaging. Use UK spelling if context suggests UK (e.g. £, Leeds). Highlight any missing optional fields (like logistics or specific subject details if not covered) that might be helpful to confirm. Here's the data to summarise:\n${JSON.stringify(dataForSummary)}`;

            const confirmationResponse = await openai.chat.completions.create({
              model: "gpt-3.5-turbo",
              messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: confirmationPromptMessage }
              ],
            });

            const confirmationMessage = confirmationResponse.choices[0].message;
            let assistantReply = '';

            if (confirmationMessage.content && confirmationMessage.content.trim() !== '') {
              assistantReply = confirmationMessage.content;
            } else {
              console.warn('[OpenAIChatConcierge] AI returned empty summary. Generating a fallback.');
              const fallbackSummaryLines = [];
              if (dataForSummary.type) fallbackSummaryLines.push(`• Type of photography: ${dataForSummary.type}`);
              if (dataForSummary.location) fallbackSummaryLines.push(`• Location: ${dataForSummary.location}`);
              if (dataForSummary.timeframe) fallbackSummaryLines.push(`• When: ${dataForSummary.timeframe}`);
              if (dataForSummary.style && dataForSummary.style.toLowerCase() !== 'neutral') {
                fallbackSummaryLines.push(`• Style: ${dataForSummary.style}`);
              } else if (dataForSummary.style) {
                fallbackSummaryLines.push(`• Style: Standard/Typical`);
              }
              if (dataForSummary.expectations) fallbackSummaryLines.push(`• Number of images/expectations: ${dataForSummary.expectations}`);
              if (dataForSummary.budget) fallbackSummaryLines.push(`• Budget: ${dataForSummary.budget}`);
              if (dataForSummary.subject) fallbackSummaryLines.push(`• Subject: ${dataForSummary.subject}`);
              if (dataForSummary.usage) fallbackSummaryLines.push(`• Usage: ${dataForSummary.usage}`);
              if (dataForSummary.logistics) fallbackSummaryLines.push(`• Logistics: ${dataForSummary.logistics}`);
              
              if (fallbackSummaryLines.length > 0) {
                assistantReply = `Okay, I have these details for your project:\n${fallbackSummaryLines.join('\n')}\n\nDoes everything look correct? You can type 'yes' to confirm, or let me know if anything needs changing.`;
              } else {
                assistantReply = "I've noted all the details. Shall we proceed, or would you like to review anything specific before I pass this to our agents?";
              }
            }
            addMessage('assistant', assistantReply);
            setAwaitingConfirmation(true);
          } // End of: if (toolCall.function.name === "submitPhotographyProjectDetails")
        } // End of: for (const toolCall of responseMessage.tool_calls)
      } else if (responseMessage.content && responseMessage.content.trim() !== '') {
        addMessage('assistant', responseMessage.content);
      } else {
        // Fallback for empty AI response (no tool_calls, no content)
        console.warn('[OpenAIChatConcierge] AI returned an empty response. Adding a fallback message.');
        addMessage('assistant', "I've processed your input. What's the next detail you'd like to share, or shall I summarise what we have so far?");
      }
    } catch (error) {
      console.error("[OpenAIChatConcierge] Error calling OpenAI API:", error);
      addMessage('assistant', "Sorry, I encountered an error processing your request. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, [messages, addMessage, onPhotographyRequestComplete, awaitingConfirmation, collectedData]);

  const initializeConversation = useCallback(async () => {
    console.log('[OpenAIChatConcierge] initializeConversation called');
    if (messages.length === 0 && !isLoading) {
      setIsLoading(true);
      addMessage('assistant', "Hi, I'm Phlash!, your AI assistant.");

      // Wait for a short period before asking the first question
      setTimeout(async () => {
        try {
          const messagesForFirstQuestion = [
            { role: 'system', content: systemPrompt },
            { role: 'assistant', content: "Hi, I'm Phlash!, your AI assistant." } // The greeting that was just shown
          ];
          const response = await openai.chat.completions.create({
            model: "gpt-3.5-turbo",
            messages: messagesForFirstQuestion, // Use the new message array
            max_tokens: 50, // Keep the question concise
          });
          const responseMessage = response.choices[0].message;
          if (responseMessage.content) {
            addMessage('assistant', responseMessage.content.trim());
          } else {
            addMessage('assistant', "How can I help you with your photography project today?"); // Fallback question
          }
        } catch (error) {
          console.error("[OpenAIChatConcierge] Error getting initial AI question:", error);
          addMessage('assistant', "How can I assist with your photography needs today?"); // Broader fallback
        } finally {
          setIsLoading(false); // Set loading to false after the second message is attempted
        }
      }, 1500); // 1.5-second delay
    } else if (messages.length === 0 && isLoading) {
      // If already loading (e.g. from a previous attempt that timed out or errored before setTimeout completes)
      // To prevent multiple setTimeout chains if initializeConversation is called again while first is pending delay.
      console.log('[OpenAIChatConcierge] Initialize conversation called while already loading initial message sequence.');
    }
  }, [addMessage, isLoading, messages.length]);

  return {
    messages,
    isLoading,
    initializeConversation,
    processUserResponse,
    collectedData,
    awaitingConfirmation,
  };
};
