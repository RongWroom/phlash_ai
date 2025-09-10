// src/services/conversationService.js

// Mock photographer messaging system - replace with real messaging API
export const PHOTOGRAPHER_CONTACTS = {
    phot_001: { email: 'sarah.johnson@phlash.com', phone: '+44 20 1234 5678' },
    phot_002: { email: 'marcus.chen@phlash.com', phone: '+44 161 987 6543' },
    phot_003: { email: 'emma.thompson@phlash.com', phone: '+44 121 456 7890' },
};

// Conversation states
export const CONVERSATION_STATES = {
    INITIATED: 'initiated',
    PHOTOGRAPHER_RESPONDED: 'photographer_responded',
    NEGOTIATING: 'negotiating',
    BOOKED: 'booked',
    ESCALATED: 'escalated',
    CLOSED: 'closed'
};

// Initiate conversation with photographer
export const initiatePhotographerConversation = async (photographerId, userDetails, projectDetails) => {
    console.log('Initiating conversation with photographer:', photographerId);

    const photographer = getPhotographerContact(photographerId);
    if (!photographer) {
        throw new Error('Photographer contact information not found');
    }

    // Create initial message to photographer
    const initialMessage = generateInitialMessage(userDetails, projectDetails);

    // Simulate sending message (in real implementation, this would call an API)
    const messageId = `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Create conversation record
    const conversation = {
        id: `conv_${Date.now()}`,
        photographerId,
        userId: userDetails.id,
        status: CONVERSATION_STATES.INITIATED,
        createdAt: new Date().toISOString(),
        messages: [{
            id: messageId,
            from: 'system',
            to: photographerId,
            content: initialMessage,
            timestamp: new Date().toISOString(),
            type: 'initial_contact'
        }],
        projectDetails,
        userDetails
    };

    // Store conversation (in real implementation, save to database)
    await storeConversation(conversation);

    // Simulate photographer response (in real implementation, this would be async)
    setTimeout(() => {
        simulatePhotographerResponse(conversation.id, photographerId);
    }, 2000 + Math.random() * 3000); // 2-5 second delay

    return {
        success: true,
        conversationId: conversation.id,
        message: `I've initiated contact with ${getPhotographerName(photographerId)}. They'll typically respond within 2-4 hours.`
    };
};

// Generate professional initial message to photographer
const generateInitialMessage = (userDetails, projectDetails) => {
    const { type, location, date, style, budget, expectations } = projectDetails;
    const { name, email, phone } = userDetails;

    return `Dear ${getPhotographerName(projectDetails.photographerId)},

I hope this message finds you well. My name is Phlash AI Concierge, and I'm reaching out on behalf of my client ${name}.

We're looking for a ${type} photography session with the following details:
- Location: ${location}
- Date: ${date}
- Style: ${style || 'Professional'}
- Budget: ${formatBudget(budget)}
- Specific Requirements: ${expectations || 'To be discussed'}

${name} has been carefully matched with your profile based on your expertise and previous work. They'd love to discuss their vision for this project with you.

Could you please let us know your availability for this date and provide a preliminary quote? You can reach ${name} directly at ${email}${phone ? ` or ${phone}` : ''}.

Looking forward to your response!

Best regards,
Phlash AI Concierge
Phlash Photography Platform`;
};

// Get photographer contact info
const getPhotographerContact = (photographerId) => {
    return PHOTOGRAPHER_CONTACTS[photographerId];
};

// Get photographer name
const getPhotographerName = (photographerId) => {
    // In real implementation, get from photographer database
    const names = {
        phot_001: 'Sarah Johnson',
        phot_002: 'Marcus Chen',
        phot_003: 'Emma Thompson'
    };
    return names[photographerId] || 'Photographer';
};

// Format budget for message
const formatBudget = (budget) => {
    if (typeof budget === 'object' && budget.amount) {
        return `${budget.currency?.symbol || '£'}${budget.amount}`;
    }
    return `£${budget}`;
};

// Store conversation (mock implementation)
const storeConversation = async (conversation) => {
    // In real implementation, save to database
    console.log('Storing conversation:', conversation.id);
    localStorage.setItem(`conversation_${conversation.id}`, JSON.stringify(conversation));
    return conversation;
};

// Simulate photographer response
const simulatePhotographerResponse = async (conversationId, photographerId) => {
    const conversation = await getConversation(conversationId);
    if (!conversation) return;

    const responses = [
        `Hi there! Thanks for reaching out. I'd be delighted to work with ${conversation.userDetails.name} for their ${conversation.projectDetails.type} session. I'm available on ${conversation.projectDetails.date} and my rate for this type of work is £2,200. Would they like to discuss details further?`,
        `Hello! I received your inquiry about the ${conversation.projectDetails.type} photography. I'm available on the requested date and would quote £1,800 for the full coverage. I have experience with similar projects and would love to show my portfolio.`,
        `Hi! Thank you for considering me for this project. I'm available on ${conversation.projectDetails.date} and my pricing starts at £2,800 for ${conversation.projectDetails.type} photography. I'd be happy to provide a detailed proposal.`
    ];

    const randomResponse = responses[Math.floor(Math.random() * responses.length)];

    const responseMessage = {
        id: `msg_${Date.now()}`,
        from: photographerId,
        to: 'user',
        content: randomResponse,
        timestamp: new Date().toISOString(),
        type: 'photographer_response'
    };

    // Add response to conversation
    conversation.messages.push(responseMessage);
    conversation.status = CONVERSATION_STATES.PHOTOGRAPHER_RESPONDED;

    await updateConversation(conversation);

    // Notify user of response
    notifyUserOfPhotographerResponse(conversation, responseMessage);

    console.log('Simulated photographer response for conversation:', conversationId);
};

// Get conversation by ID
export const getConversation = async (conversationId) => {
    // In real implementation, fetch from database
    const stored = localStorage.getItem(`conversation_${conversationId}`);
    return stored ? JSON.parse(stored) : null;
};

// Update conversation
const updateConversation = async (conversation) => {
    // In real implementation, update in database
    localStorage.setItem(`conversation_${conversation.id}`, JSON.stringify(conversation));
    return conversation;
};

// Notify user of photographer response
const notifyUserOfPhotographerResponse = async (conversation, message) => {
    // In real implementation, this would trigger a notification to the user
    console.log('Notifying user of photographer response in conversation:', conversation.id);

    // Extract pricing information from response
    const pricingMatch = message.content.match(/£[\d,]+/);
    const extractedPrice = pricingMatch ? pricingMatch[0] : null;

    if (extractedPrice) {
        // Update conversation with extracted pricing
        conversation.photographerQuote = {
            amount: parseInt(extractedPrice.replace('£', '').replace(',', '')),
            currency: 'GBP',
            extractedAt: new Date().toISOString()
        };
        await updateConversation(conversation);
    }
};

// Send message to photographer
export const sendMessageToPhotographer = async (conversationId, messageContent, fromUser = true) => {
    const conversation = await getConversation(conversationId);
    if (!conversation) {
        throw new Error('Conversation not found');
    }

    const message = {
        id: `msg_${Date.now()}`,
        from: fromUser ? 'user' : 'system',
        to: conversation.photographerId,
        content: messageContent,
        timestamp: new Date().toISOString(),
        type: fromUser ? 'user_message' : 'system_message'
    };

    conversation.messages.push(message);
    conversation.lastActivity = new Date().toISOString();

    await updateConversation(conversation);

    // Simulate photographer response if it's been more than 10 seconds
    const lastPhotographerMessage = conversation.messages
        .filter(m => m.from === conversation.photographerId)
        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))[0];

    if (lastPhotographerMessage) {
        const timeSinceLastResponse = Date.now() - new Date(lastPhotographerMessage.timestamp).getTime();
        if (timeSinceLastResponse > 10000) { // 10 seconds
            setTimeout(() => {
                simulatePhotographerResponse(conversationId, conversation.photographerId);
            }, 1500 + Math.random() * 2000);
        }
    }

    return message;
};

// Escalate conversation to human
export const escalateConversation = async (conversationId, reason) => {
    const conversation = await getConversation(conversationId);
    if (!conversation) {
        throw new Error('Conversation not found');
    }

    conversation.status = CONVERSATION_STATES.ESCALATED;
    conversation.escalationReason = reason;
    conversation.escalatedAt = new Date().toISOString();

    // Add escalation message
    const escalationMessage = {
        id: `msg_${Date.now()}`,
        from: 'system',
        to: 'both',
        content: `This conversation has been escalated to our human support team due to: ${reason}. A Phlash representative will contact you within 24 hours.`,
        timestamp: new Date().toISOString(),
        type: 'escalation'
    };

    conversation.messages.push(escalationMessage);

    await updateConversation(conversation);

    // In real implementation, notify human support team
    console.log('Conversation escalated:', conversationId, 'Reason:', reason);

    return {
        success: true,
        message: 'Conversation has been escalated to human support.'
    };
};

// Get active conversations for user
export const getUserConversations = async (userId) => {
    // In real implementation, query database for user's conversations
    const allConversations = Object.keys(localStorage)
        .filter(key => key.startsWith('conversation_'))
        .map(key => JSON.parse(localStorage.getItem(key)))
        .filter(conv => conv.userId === userId);

    return allConversations.sort((a, b) => new Date(b.lastActivity || b.createdAt) - new Date(a.lastActivity || a.createdAt));
};

// Mark conversation as requiring human attention
export const flagConversationForReview = async (conversationId, flagReason) => {
    const conversation = await getConversation(conversationId);
    if (!conversation) {
        throw new Error('Conversation not found');
    }

    conversation.flaggedForReview = true;
    conversation.flagReason = flagReason;
    conversation.flaggedAt = new Date().toISOString();

    await updateConversation(conversation);

    return {
        success: true,
        message: 'Conversation flagged for human review.'
    };
};

// --- Lightweight NLP helpers used by the orchestrator ---
function analyzeIntent(text) {
    const lower = text.toLowerCase();
    
    // Affirmative responses
    if (/\b(yes|yeah|sure|okay|ok|absolutely|definitely|sounds good|go ahead|please do)\b/.test(lower)) {
        return { type: 'affirmative', confidence: 0.9 };
    }
    
    // Negative responses
    if (/\b(no|nah|not really|don't|can't|won't)\b/.test(lower)) {
        return { type: 'negative', confidence: 0.9 };
    }
    
    // Photography type detection
    if (/\b(wedding|marry|bride|groom)\b/.test(lower)) {
        return { type: 'wedding', confidence: 0.9 };
    }
    if (/\b(portrait|headshot|professional photo)\b/.test(lower)) {
        return { type: 'portrait', confidence: 0.8 };
    }
    if (/\b(event|party|celebration|conference)\b/.test(lower)) {
        return { type: 'event', confidence: 0.8 };
    }
    if (/\b(commercial|business|product|brand)\b/.test(lower)) {
        return { type: 'commercial', confidence: 0.8 };
    }
    
    // General intents
    if (/\b(hello|hi|hey|good morning|good afternoon)\b/.test(lower)) {
        return { type: 'greeting', confidence: 0.9 };
    }
    
    if (/\b(budget|cost|price|afford|spend)\b/.test(lower)) {
        return { type: 'budget_inquiry', confidence: 0.8 };
    }
    
    return { type: 'unknown', confidence: 0.1 };
}

function extractInformation(message, context = {}) {
    const text = (message || '');
    const lower = text.toLowerCase();

    // Budget parsing (supports ranges and +/- expressions)
    let budget;
    const symbolInText = text.match(/(£|\$|€)/)?.[1] || null;
    const currencyFromSymbol = symbolInText === '$' ? 'USD' : symbolInText === '€' ? 'EUR' : symbolInText === '£' ? 'GBP' : null;

    // Examples: "£500-£1000", "500-1000", "£500 – 1000", "between 500 and 1000"
    const rangeRegex = /(£|\$|€)?\s*(\d{2,5})\s*(?:-|–|to)\s*(£|\$|€)?\s*(\d{2,5})/i;
    const betweenRegex = /between\s+£?(\d{2,5})\s+and\s+£?(\d{2,5})/i;
    const underRegex = /(?:under|less than|up to)\s+£?(\d{2,5})/i;
    const overRegex = /£?(\d{2,5})\s*\+|(?:over|more than|at least)\s+£?(\d{2,5})/i;
    // Exact numeric budgets require a currency symbol OR explicit currency code to avoid capturing dates like "June 26"
    const exactWithSymbol = /(£|\$|€)\s*(\d{2,5})/i;
    const exactWithCode = /(\d{2,5})\s*(gbp|usd|eur)/i;

    let m;
    if ((m = text.match(rangeRegex))) {
        const min = parseInt(m[2], 10);
        const max = parseInt(m[4], 10);
        // Prefer detected symbol when present; default to GBP only if symbol given
        const currency = (m[1] || m[3])
            ? ((m[1] || m[3]) === '$' ? 'USD' : (m[1] || m[3]) === '€' ? 'EUR' : 'GBP')
            : currencyFromSymbol || 'GBP';
        budget = { currency, range: { min, max }, amount: max };
    } else if ((m = lower.match(betweenRegex))) {
        const min = parseInt(m[1], 10);
        const max = parseInt(m[2], 10);
        budget = { currency: currencyFromSymbol || 'GBP', range: { min, max }, amount: max };
    } else if ((m = lower.match(underRegex))) {
        const max = parseInt(m[1], 10);
        budget = { currency: currencyFromSymbol || 'GBP', range: { min: 0, max }, amount: max };
    } else if ((m = lower.match(overRegex))) {
        // overRegex has two capture alternatives; pick the defined one
        const val = m[1] ? parseInt(m[1], 10) : parseInt(m[2], 10);
        budget = { currency: currencyFromSymbol || 'GBP', range: { min: val, max: null }, amount: val };
    } else if ((m = text.match(exactWithSymbol))) {
        const amount = parseInt(m[2], 10);
        const sym = m[1];
        const currency = sym === '$' ? 'USD' : sym === '€' ? 'EUR' : 'GBP';
        budget = { amount, currency };
    } else if ((m = lower.match(exactWithCode))) {
        const amount = parseInt(m[1], 10);
        const code = m[2].toUpperCase();
        const currency = code === 'USD' ? 'USD' : code === 'EUR' ? 'EUR' : 'GBP';
        budget = { amount, currency };
    }

    // Date parsing - handle natural language dates
    let date;
    
    // Check for month names
    const months = ['january', 'february', 'march', 'april', 'may', 'june', 
                   'july', 'august', 'september', 'october', 'november', 'december'];
    // Month + day (e.g., "June 26th")
    const monthDayRegex = new RegExp('\\b(' + months.join('|') + ')\\s+(\\d{1,2})(?:st|nd|rd|th)?\\b', 'i');
    // Month + year (e.g., "June 2026")
    const monthYearRegex = new RegExp('\\b(' + months.join('|') + ')\\s+(20\\d{2})\\b', 'i');
    const monthMatch = lower.match(new RegExp('\\b(' + months.join('|') + ')\\b'));
    
    const md = text.match(monthDayRegex);
    const my = text.match(monthYearRegex);
    if (md) {
        const monthIndex = months.indexOf(md[1].toLowerCase());
        const day = Math.min(31, parseInt(md[2], 10));
        let targetYear = new Date().getFullYear();
        const tentative = new Date(targetYear, monthIndex, day);
        const now = new Date();
        if (tentative < now) targetYear += 1; // push to next year if date already passed this year
        date = `${targetYear}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    } else if (my) {
        const monthIndex = months.indexOf(my[1].toLowerCase());
        const year = parseInt(my[2], 10);
        date = `${year}-${String(monthIndex + 1).padStart(2, '0')}-15`;
    } else if (monthMatch) {
        const monthIndex = months.indexOf(monthMatch[1]);
        const year = new Date().getFullYear();
        const currentMonth = new Date().getMonth();
        const targetYear = monthIndex < currentMonth ? year + 1 : year;
        date = `${targetYear}-${String(monthIndex + 1).padStart(2, '0')}-15`; // Default to middle of month
    } else if (lower.includes('next week')) {
        const nextWeek = new Date();
        nextWeek.setDate(nextWeek.getDate() + 7);
        date = nextWeek.toISOString().substring(0, 10);
    } else if (lower.includes('next month')) {
        const nextMonth = new Date();
        nextMonth.setMonth(nextMonth.getMonth() + 1);
        date = nextMonth.toISOString().substring(0, 10);
    } else if (lower.includes('this weekend')) {
        const weekend = new Date();
        const day = weekend.getDay();
        const daysUntilSaturday = 6 - day;
        weekend.setDate(weekend.getDate() + daysUntilSaturday);
        date = weekend.toISOString().substring(0, 10);
    } else {
        // Fallback to existing date format parsing
        const dateMatch = text.match(/\b(\d{4}-\d{1,2}-\d{1,2}|\d{1,2}\/\d{1,2}\/\d{2,4})\b/);
        if (dateMatch) {
            const parsed = new Date(dateMatch[1]);
            if (!isNaN(parsed.getTime())) date = parsed.toISOString().substring(0, 10);
        }
    }

    // Location (naive: look for 'in <word>')
    let location = context.location || null;
    const locMatch = lower.match(/in\s+([a-zA-Z]+(?:\s+[a-zA-Z]+)?)/);
    if (locMatch) {
        location = { city: locMatch[1].replace(/\bthe\b/i, '').trim() };
    }

    // Duration parsing
    let duration;
    if (lower.includes('half day') || lower.includes('half-day') || lower.includes('4-6 hour')) {
        duration = 'halfDay';
    } else if (lower.includes('full day') || lower.includes('full-day') || lower.includes('8 hour') || lower.includes('all day')) {
        duration = 'fullDay';
    } else if (lower.includes('2 hour') || lower.includes('two hour') || lower.includes('couple of hours')) {
        duration = '2hours';
    } else if (lower.includes('1 hour') || lower.includes('one hour') || lower.includes('just an hour')) {
        duration = '1hour';
    }

    // Photography type based on keywords
    const intent = analyzeIntent(text);
    const photographyType = ['wedding','portrait','headshot','event','commercial'].includes(intent.type) 
        ? intent.type 
        : context.photographyType;

    return {
        ...(budget ? { budget } : {}),
        ...(date ? { date } : {}),
        ...(duration ? { duration } : {}),
        ...(location ? { location } : {}),
        ...(photographyType ? { photographyType } : {}),
    };
}

// Aggregate object for orchestrator import style
export const conversationService = {
    analyzeIntent,
    extractInformation,
};
