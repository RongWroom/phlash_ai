/**
 * Context Manager Service
 * Handles conversation memory, context windows, and state persistence
 */

const MAX_CONTEXT_MESSAGES = 10;
const SUMMARY_TRIGGER_LENGTH = 15;

class ContextManager {
    constructor() {
        this.conversations = new Map();
        this.summaries = new Map();
    }

    initializeContext(sessionId, userId) {
        if (!this.conversations.has(sessionId)) {
            this.conversations.set(sessionId, {
                sessionId,
                userId,
                messages: [],
                summary: null,
                extractedInfo: {
                    photographyType: null,
                    budget: null,
                    date: null,
                    location: null,
                    duration: null,
                    style: null,
                    specialRequirements: []
                },
                conversationState: 'greeting',
                lastActivity: new Date(),
                tokenCount: 0
            });
        }
        return this.conversations.get(sessionId);
    }

    addMessage(sessionId, role, content, metadata = {}) {
        const context = this.conversations.get(sessionId);
        if (!context) return null;

        const message = {
            role,
            content,
            timestamp: new Date(),
            metadata,
            tokenEstimate: this.estimateTokens(content)
        };

        context.messages.push(message);
        context.lastActivity = new Date();
        context.tokenCount += message.tokenEstimate;

        if (context.messages.length > SUMMARY_TRIGGER_LENGTH) {
            this.summarizeOldMessages(sessionId);
        }

        return message;
    }

    getOptimizedContext(sessionId, maxMessages = MAX_CONTEXT_MESSAGES) {
        const context = this.conversations.get(sessionId);
        if (!context) return [];

        const result = [];

        if (context.summary) {
            result.push({
                role: 'system',
                content: `Previous conversation summary: ${context.summary}`
            });
        }

        const extractedInfo = this.formatExtractedInfo(context.extractedInfo);
        if (extractedInfo) {
            result.push({
                role: 'system',
                content: `Current collected information: ${extractedInfo}`
            });
        }

        const recentMessages = context.messages.slice(-maxMessages);
        recentMessages.forEach(msg => {
            result.push({
                role: msg.role,
                content: msg.content
            });
        });

        return result;
    }

    async summarizeOldMessages(sessionId) {
        const context = this.conversations.get(sessionId);
        if (!context || context.messages.length < SUMMARY_TRIGGER_LENGTH) return;

        const messagesToSummarize = context.messages.slice(0, -MAX_CONTEXT_MESSAGES);
        const summary = this.extractKeyPoints(messagesToSummarize);

        context.summary = summary;
        context.messages = context.messages.slice(-MAX_CONTEXT_MESSAGES);
        context.tokenCount = context.messages.reduce((sum, msg) => sum + msg.tokenEstimate, 0);

        return summary;
    }

    extractKeyPoints(messages) {
        const keyPoints = [];

        messages.forEach(msg => {
            if (msg.content.match(/wedding|portrait|headshot|event|commercial/i)) {
                const type = msg.content.match(/(wedding|portrait|headshot|event|commercial)/i)[1];
                keyPoints.push(`User interested in ${type} photography`);
            }

            if (msg.content.match(/[£$€]\d+/)) {
                const budget = msg.content.match(/[£$€][\d,]+/)[0];
                keyPoints.push(`Budget discussed: ${budget}`);
            }

            if (msg.content.match(/\b(january|february|march|april|may|june|july|august|september|october|november|december)\b/i)) {
                keyPoints.push(`Date mentioned in conversation`);
            }
        });

        return keyPoints.join('. ');
    }

    updateExtractedInfo(sessionId, info) {
        const context = this.conversations.get(sessionId);
        if (!context) return;

        Object.assign(context.extractedInfo, info);
    }

    formatExtractedInfo(info) {
        const parts = [];

        if (info.photographyType) {
            parts.push(`Photography type: ${info.photographyType}`);
        }
        if (info.budget) {
            const budgetStr = typeof info.budget === 'object'
                ? `${info.budget.currency || '£'}${info.budget.amount || info.budget.range?.min}-${info.budget.range?.max}`
                : info.budget;
            parts.push(`Budget: ${budgetStr}`);
        }
        if (info.date) {
            parts.push(`Date: ${info.date}`);
        }
        if (info.location) {
            const locStr = typeof info.location === 'object' ? info.location.city : info.location;
            parts.push(`Location: ${locStr}`);
        }
        if (info.duration) {
            parts.push(`Duration: ${info.duration}`);
        }

        return parts.length > 0 ? parts.join(', ') : null;
    }

    estimateTokens(text) {
        if (!text) return 0;
        return Math.ceil(text.length / 4);
    }

    getConversationState(sessionId) {
        const context = this.conversations.get(sessionId);
        return context?.conversationState || 'unknown';
    }

    updateConversationState(sessionId, newState) {
        const context = this.conversations.get(sessionId);
        if (context) {
            context.conversationState = newState;
        }
    }

    cleanupOldConversations(maxAgeHours = 24) {
        const now = new Date();
        const maxAge = maxAgeHours * 60 * 60 * 1000;

        this.conversations.forEach((context, sessionId) => {
            if (now - context.lastActivity > maxAge) {
                this.conversations.delete(sessionId);
                this.summaries.delete(sessionId);
            }
        });
    }

    exportConversation(sessionId) {
        const context = this.conversations.get(sessionId);
        if (!context) return null;

        return {
            sessionId,
            userId: context.userId,
            summary: context.summary,
            extractedInfo: context.extractedInfo,
            conversationState: context.conversationState,
            messageCount: context.messages.length,
            lastActivity: context.lastActivity
        };
    }

    importConversation(sessionId, data) {
        if (!data) return;

        this.conversations.set(sessionId, {
            ...data,
            messages: [],
            tokenCount: 0
        });
    }
}

export const contextManager = new ContextManager();
