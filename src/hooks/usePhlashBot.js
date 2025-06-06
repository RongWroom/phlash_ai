// /Users/daniel/Documents/Bolt Apps/phlash_ai/src/hooks/usePhlashBot.js
import { useState, useCallback, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';

const CONVERSATION_STAGES = {
  INITIAL: 'INITIAL',
  ACKNOWLEDGED_WELCOME: 'ACKNOWLEDGED_WELCOME',
  ASKING_TYPE: 'ASKING_TYPE',
  ASKING_LOCATION: 'ASKING_LOCATION',
  ASKING_TIMEFRAME: 'ASKING_TIMEFRAME',
  ASKING_STYLE: 'ASKING_STYLE',
  ASKING_SUBJECT: 'ASKING_SUBJECT',
  ASKING_USAGE: 'ASKING_USAGE',
  ASKING_DELIVERABLES: 'ASKING_DELIVERABLES',
  CHECKING_BUDGET_MENTIONED: 'CHECKING_BUDGET_MENTIONED',
  ASKING_BUDGET: 'ASKING_BUDGET',
  ASKING_LOGISTICS: 'ASKING_LOGISTICS',
  CONFIRMING: 'CONFIRMING',
  HANDING_OFF: 'HANDING_OFF',
  COMPLETED: 'COMPLETED',
};

const initialCollectedData = {
  type: '',
  location: '',
  timeframe: '',
  style: '',
  subject: '',
  usage: '',
  deliverables: '',
  budget: '',
  logistics: '',
};

/**
 * @typedef {Object} Message
 * @property {string} id
 * @property {'user' | 'assistant'} role
 * @property {string} content
 * @property {number} timestamp
 * @property {boolean} [isError]
 * @property {boolean} [isStreaming] - PhlashBot typically won't stream scripted responses
 */

/**
 * Custom hook to manage the Phlash! Concierge Bot conversation flow.
 * @param {function(Object): void} onPhotographyRequestComplete - Callback when all data is collected.
 * @returns {{messages: Message[], processUserResponse: function(string): Promise<void>, initializeConversation: function(): void, isLoading: boolean}}
 */
export const usePhlashBot = (onPhotographyRequestComplete) => {
  console.log('[PhlashBot] Hook initialized');
  const [messages, setMessages] = useState([]);
  const [conversationStage, setConversationStage] = useState(CONVERSATION_STAGES.INITIAL);
  const [collectedData, setCollectedData] = useState(initialCollectedData);
  const [isLoading, setIsLoading] = useState(false); // For potential async operations if any

  const addMessage = useCallback((role, text) => {
    const newMessage = { id: uuidv4(), role, text, timestamp: new Date() };
    setMessages((prevMessages) => [...prevMessages, newMessage]);
    console.log('[PhlashBot] addMessage created:', newMessage); // Log the actual message object
    return newMessage; // Restore the return statement
  }, []); // setMessages is stable and doesn't need to be a dependency

  const advanceConversation = useCallback((userResponseText) => {
    console.log('[PhlashBot] advanceConversation START - currentStage:', conversationStage, 'userResponse:', userResponseText);
    let nextStage = conversationStage;
    let botResponse = '';
    let updatedData = { ...collectedData };

    // IMPORTANT: Use a local variable for the stage we're currently processing,
    // especially if this function can be called in quick succession or from effects.
    const stageToProcess = conversationStage;

    switch (stageToProcess) { // Switched to stageToProcess
      case CONVERSATION_STAGES.ACKNOWLEDGED_WELCOME:
        nextStage = CONVERSATION_STAGES.ASKING_TYPE;
        botResponse = "To start, could you tell me a bit more about the type of photography you're looking for? (e.g., product, portrait, event, food, landscape, fashion, real estate, etc.)";
        break;

      case CONVERSATION_STAGES.ASKING_TYPE:
        updatedData.type = userResponseText;
        nextStage = CONVERSATION_STAGES.ASKING_LOCATION;
        botResponse = "And where will this photography project take place? Please specify the city and country, or a general region if the exact location isn't fixed yet.";
        break;

      case CONVERSATION_STAGES.ASKING_LOCATION:
        updatedData.location = userResponseText;
        nextStage = CONVERSATION_STAGES.ASKING_TIMEFRAME;
        botResponse = "Do you have a target date or timeframe in mind for when you need the photographer, or when the project needs to be completed?";
        break;

      case CONVERSATION_STAGES.ASKING_TIMEFRAME:
        updatedData.timeframe = userResponseText;
        nextStage = CONVERSATION_STAGES.ASKING_STYLE;
        botResponse = "What kind of overall aesthetic or mood are you hoping for? Think about words like bright and airy, dark and moody, vibrant, minimalist, natural, dramatic, candid, or traditional. Any examples you can give would be really helpful!";
        break;

      case CONVERSATION_STAGES.ASKING_STYLE:
        updatedData.style = userResponseText;
        if (userResponseText.length < 10 && !userResponseText.toLowerCase().includes('example')) {
          addMessage('assistant', "Thanks! For the style, could you perhaps give an example or describe it a bit more? The more detail, the better the match!");
        }
        nextStage = CONVERSATION_STAGES.ASKING_SUBJECT;
        botResponse = "Could you describe the specific subject or items you'll be photographing? For instance, if it's food, are we talking about plated dishes, ingredients, or a culinary process? If it's products, what kind of products are they?";
        break;

      case CONVERSATION_STAGES.ASKING_SUBJECT:
        updatedData.subject = userResponseText;
        nextStage = CONVERSATION_STAGES.ASKING_USAGE;
        botResponse = "How will these photos primarily be used? (e.g., website, social media, print advertising, personal portfolio, editorial, e-commerce listings)";
        break;

      case CONVERSATION_STAGES.ASKING_USAGE:
        updatedData.usage = userResponseText;
        nextStage = CONVERSATION_STAGES.ASKING_DELIVERABLES;
        botResponse = "Are there any specific deliverables you're expecting? (e.g., number of final retouched images, raw files, specific aspect ratios, video clips)";
        break;

      case CONVERSATION_STAGES.ASKING_DELIVERABLES:
        updatedData.deliverables = userResponseText;
        nextStage = CONVERSATION_STAGES.CHECKING_BUDGET_MENTIONED;
        break;

      case CONVERSATION_STAGES.CHECKING_BUDGET_MENTIONED:
        if (!updatedData.budget) {
          nextStage = CONVERSATION_STAGES.ASKING_BUDGET;
          botResponse = "Do you have a budget range in mind for this project? No need for exact figures, just a general idea helps us find photographers whose rates align with your expectations.";
        } else {
          nextStage = CONVERSATION_STAGES.ASKING_LOGISTICS;
          botResponse = "Great, I see you've mentioned a budget. Are there any other important details or logistical considerations that a photographer should know? (e.g., access to a studio, need for specific equipment, travel requirements, particular props, etc.)";
        }
        break;

      case CONVERSATION_STAGES.ASKING_BUDGET:
        updatedData.budget = userResponseText;
        nextStage = CONVERSATION_STAGES.ASKING_LOGISTICS;
        botResponse = "Are there any other important details or logistical considerations that a photographer should know? (e.g., access to a studio, need for specific equipment, travel requirements, particular props, etc.)";
        break;

      case CONVERSATION_STAGES.ASKING_LOGISTICS:
        updatedData.logistics = userResponseText;
        nextStage = CONVERSATION_STAGES.CONFIRMING;
        botResponse = `Just to make sure I've got everything right, you're looking for a ${updatedData.type || '[not specified]'} photographer in ${updatedData.location || '[not specified]'} around ${updatedData.timeframe || '[not specified]'}.\nThe aesthetic is ${updatedData.style || '[not specified]'} for ${updatedData.subject || '[not specified]'}, to be used for ${updatedData.usage || '[not specified]'}.\nDeliverables: ${updatedData.deliverables || '[not specified]'}.\nBudget: ${updatedData.budget || '[not specified]'}.\nOther details: ${updatedData.logistics || '[not specified]'}.\n\nDoes that sound accurate, or would you like to add anything else?`;
        break;

      case CONVERSATION_STAGES.CONFIRMING:
        const positiveConfirmation = ['yes', 'correct', 'accurate', 'sounds good', 'perfect', 'yep', 'yeah'];
        if (positiveConfirmation.some(term => userResponseText.toLowerCase().includes(term))) {
          nextStage = CONVERSATION_STAGES.HANDING_OFF;
          botResponse = "Fantastic! I have all the details I need. Our Phlash! Agents are now working their magic to find you the perfect matches from our curated database. Please bear with me for just a moment while they gather those high-confidence results for you!";
          if (onPhotographyRequestComplete) {
            onPhotographyRequestComplete(updatedData);
          }
        } else {
          nextStage = CONVERSATION_STAGES.CONFIRMING;
          botResponse = "Okay, please tell me what you'd like to change or add.";
        }
        break;

      case CONVERSATION_STAGES.HANDING_OFF:
        nextStage = CONVERSATION_STAGES.COMPLETED;
        botResponse = "I'll let you know once the agents have found some matches!";
        break;

      // If stageToProcess is INITIAL, it means initializeConversation didn't set it correctly before calling this.
      default:
        console.warn(`[PhlashBot] advanceConversation encountered an unhandled stage: ${stageToProcess}`);
        break;
    }

    console.log('[PhlashBot] advanceConversation END - nextStage:', nextStage, 'botResponse:', botResponse, 'updatedData:', updatedData);
    setCollectedData(updatedData);
    setConversationStage(nextStage);
    if (botResponse) {
      addMessage('assistant', botResponse);
    }

    if (nextStage === CONVERSATION_STAGES.CHECKING_BUDGET_MENTIONED && stageToProcess !== CONVERSATION_STAGES.CHECKING_BUDGET_MENTIONED) {
      console.log('[PhlashBot] Auto-advancing to check budget mentioned');
      advanceConversation(''); 
    }

  }, [conversationStage, collectedData, onPhotographyRequestComplete, addMessage]); // Removed stable setters: setMessages, setCollectedData, setConversationStage

  const initializeConversation = useCallback(() => {
    console.log('[PhlashBot] initializeConversation called');
    setMessages([]); // Clear previous messages
    setCollectedData(initialCollectedData); // Reset collected data

    addMessage('assistant', "Hello! I'm Phlash! Concierge, your AI assistant for finding the perfect photographer. I'm here to help you find the ideal photographer quickly!");
    
    // This state update queues a re-render. The subsequent advanceConversation call
    // will use the *new* state value in the next render cycle if advanceConversation
    // itself is correctly memoized and depends on conversationStage.
    setConversationStage(CONVERSATION_STAGES.ACKNOWLEDGED_WELCOME);
    
    // To ensure the first question is asked immediately after the welcome message
    // and the stage update, we can rely on an effect or make advanceConversation smarter.
    // For now, let's assume advanceConversation will be called again due to state update or an effect.
    // The most robust way is to use an effect that triggers on ACKNOWLEDGED_WELCOME stage.

  }, [addMessage]); // Removed stable setters and advanceConversation from here

  // useEffect to trigger the first question AFTER stage is set to ACKNOWLEDGED_WELCOME
  // This is a more robust way to handle the async nature of setState
  useEffect(() => {
    // Only advance if we just sent the welcome message (messages.length === 1) 
    // and are in the ACKNOWLEDGED_WELCOME stage, and it's the first message from assistant.
    if (conversationStage === CONVERSATION_STAGES.ACKNOWLEDGED_WELCOME && 
        messages.length === 1 && messages[0]?.role === 'assistant') {
      console.log('[PhlashBot] useEffect advancing from ACKNOWLEDGED_WELCOME');
      advanceConversation(''); // This will now use the updated conversationStage
    }
  }, [conversationStage, messages, advanceConversation]); // advanceConversation is a dependency here // Ensure addMessage and advanceConversation are stable

  const processUserResponse = async (userMessageText) => {
    console.log('[PhlashBot] processUserResponse called with:', userMessageText);
    if (!userMessageText.trim()) return;
    addMessage('user', userMessageText);
    setIsLoading(true);
    // Simulate bot thinking time if needed, or for async operations
    // await new Promise(resolve => setTimeout(resolve, 500)); 
    advanceConversation(userMessageText);
    setIsLoading(false);
  };

  return { messages, processUserResponse, initializeConversation, isLoading, currentStage: conversationStage, collectedData };
};
