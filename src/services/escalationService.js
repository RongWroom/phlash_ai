// src/services/escalationService.js

// Intelligent escalation system for human support
class EscalationService {
    constructor() {
        this.escalationQueue = [];
        this.activeEscalations = new Map();
        this.escalationHistory = [];
        this.escalationRules = this.initializeEscalationRules();
        this.supportAgents = this.initializeSupportAgents();
    }

    // Initialize escalation rules based on different scenarios
    initializeEscalationRules() {
        return {
            // High priority - immediate escalation
            critical: {
                keywords: ['emergency', 'urgent', 'crisis', 'immediately', 'asap', 'help'],
                userSentiment: ['angry', 'frustrated', 'desperate'],
                responseTime: 0, // Immediate
                priority: 'critical'
            },

            // Medium priority - quick escalation
            complex_business: {
                keywords: ['contract', 'legal', 'refund', 'cancellation', 'complaint', 'dispute'],
                complexity: 'high',
                responseTime: 30, // 30 minutes
                priority: 'high'
            },

            // Standard priority - normal escalation
            technical_issues: {
                keywords: ['bug', 'error', 'broken', 'not working', 'technical', 'system'],
                aiConfidence: 'low',
                responseTime: 60, // 1 hour
                priority: 'medium'
            },

            // Low priority - scheduled escalation
            general_questions: {
                keywords: ['how', 'what', 'when', 'where', 'why'],
                aiConfidence: 'medium',
                responseTime: 120, // 2 hours
                priority: 'low'
            },

            // Custom business rules
            vip_client: {
                userTier: 'vip',
                responseTime: 15, // 15 minutes
                priority: 'high'
            },

            large_booking: {
                bookingValue: '>1000',
                responseTime: 30, // 30 minutes
                priority: 'high'
            }
        };
    }

    // Initialize mock support agents
    initializeSupportAgents() {
        return [
            {
                id: 'agent_001',
                name: 'Sarah Mitchell',
                role: 'Senior Photography Consultant',
                specialties: ['weddings', 'corporate events'],
                availability: 'online',
                responseTime: 5, // minutes
                rating: 4.9,
                languages: ['English', 'French']
            },
            {
                id: 'agent_002',
                name: 'David Chen',
                role: 'Technical Support Specialist',
                specialties: ['technical issues', 'system problems'],
                availability: 'online',
                responseTime: 3,
                rating: 4.8,
                languages: ['English', 'Mandarin']
            },
            {
                id: 'agent_003',
                name: 'Emma Rodriguez',
                role: 'Customer Experience Manager',
                specialties: ['complaints', 'escalations', 'vip clients'],
                availability: 'busy',
                responseTime: 10,
                rating: 4.9,
                languages: ['English', 'Spanish']
            }
        ];
    }

    // Determine if query should be escalated
    async shouldEscalate(userMessage, conversationContext, aiConfidence = 0.5) {
        try {
            console.log('Analyzing escalation criteria for message:', userMessage.substring(0, 100) + '...');

            let escalationReason = null;
            let priority = 'low';
            let responseTime = 120;

            // Check keyword-based rules
            const lowerMessage = userMessage.toLowerCase();

            for (const [, rule] of Object.entries(this.escalationRules)) {
                if (rule.keywords && rule.keywords.some(keyword => lowerMessage.includes(keyword))) {
                    escalationReason = `Keyword match: ${rule.keywords.join(', ')}`;
                    priority = rule.priority;
                    responseTime = rule.responseTime;
                    break;
                }
            }

            // Check AI confidence level
            if (aiConfidence < 0.3) {
                escalationReason = `Low AI confidence (${Math.round(aiConfidence * 100)}%)`;
                priority = priority === 'low' ? 'medium' : priority;
                responseTime = Math.min(responseTime, 60);
            }

            // Check conversation context
            if (conversationContext) {
                const { userTier, bookingValue, conversationLength } = conversationContext;

                // VIP clients get priority
                if (userTier === 'vip') {
                    priority = 'high';
                    responseTime = Math.min(responseTime, 15);
                    escalationReason = escalationReason || 'VIP client request';
                }

                // Large bookings need attention
                if (bookingValue && bookingValue > 1000) {
                    priority = 'high';
                    responseTime = Math.min(responseTime, 30);
                    escalationReason = escalationReason || 'High-value booking';
                }

                // Long conversations might indicate complexity
                if (conversationLength && conversationLength > 20) {
                    priority = priority === 'low' ? 'medium' : priority;
                    escalationReason = escalationReason || 'Extended conversation complexity';
                }
            }

            // Check for explicit escalation requests
            if (lowerMessage.includes('speak to human') ||
                lowerMessage.includes('talk to person') ||
                lowerMessage.includes('human help') ||
                lowerMessage.includes('agent')) {
                escalationReason = 'User requested human assistance';
                priority = 'high';
                responseTime = 5;
            }

            // Check sentiment (simple keyword-based sentiment analysis)
            const negativeWords = ['frustrated', 'angry', 'upset', 'disappointed', 'terrible', 'awful'];
            const urgentWords = ['urgent', 'emergency', 'immediately', 'asap', 'critical'];

            if (negativeWords.some(word => lowerMessage.includes(word))) {
                priority = 'high';
                responseTime = Math.min(responseTime, 30);
                escalationReason = escalationReason || 'Negative sentiment detected';
            }

            if (urgentWords.some(word => lowerMessage.includes(word))) {
                priority = 'critical';
                responseTime = 0;
                escalationReason = escalationReason || 'Urgent request detected';
            }

            return {
                shouldEscalate: !!escalationReason,
                reason: escalationReason,
                priority,
                estimatedResponseTime: responseTime,
                confidence: aiConfidence
            };

        } catch (error) {
            console.error('Error analyzing escalation criteria:', error);
            // Default to escalation on error to be safe
            return {
                shouldEscalate: true,
                reason: 'Error in escalation analysis',
                priority: 'medium',
                estimatedResponseTime: 60,
                confidence: aiConfidence
            };
        }
    }

    // Initiate escalation process
    async escalateToHuman(userId, conversationId, escalationDetails) {
        try {
            console.log('Initiating escalation for user:', userId);

            const escalation = {
                id: `esc_${Date.now()}`,
                userId,
                conversationId,
                reason: escalationDetails.reason,
                priority: escalationDetails.priority,
                estimatedResponseTime: escalationDetails.estimatedResponseTime,
                status: 'queued',
                createdAt: new Date().toISOString(),
                context: {
                    conversationHistory: escalationDetails.conversationHistory || [],
                    userDetails: escalationDetails.userDetails || {},
                    lastMessage: escalationDetails.lastMessage || '',
                    aiConfidence: escalationDetails.aiConfidence || 0.5
                }
            };

            // Assign support agent
            const assignedAgent = await this.assignSupportAgent(escalation);
            escalation.assignedAgent = assignedAgent;

            // Add to escalation queue
            this.escalationQueue.push(escalation);
            this.activeEscalations.set(escalation.id, escalation);

            // Sort queue by priority
            this.escalationQueue.sort((a, b) => this.getPriorityWeight(b.priority) - this.getPriorityWeight(a.priority));

            // Notify user
            this.notifyUserOfEscalation(escalation);

            // Start escalation timer
            this.startEscalationTimer(escalation);

            console.log('Escalation created:', escalation.id, 'Priority:', escalation.priority);

            return {
                success: true,
                escalationId: escalation.id,
                assignedAgent: assignedAgent.name,
                estimatedWaitTime: escalation.estimatedResponseTime,
                priority: escalation.priority
            };

        } catch (error) {
            console.error('Error initiating escalation:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    // Assign support agent based on escalation details
    async assignSupportAgent(escalation) {
        try {
            const availableAgents = this.supportAgents.filter(agent => agent.availability === 'online');

            if (availableAgents.length === 0) {
                // Fallback to any agent if none are online
                return this.supportAgents[0];
            }

            // Match agent based on escalation reason and priority
            let bestMatch = availableAgents[0];

            if (escalation.priority === 'critical') {
                // Assign most experienced agent for critical issues
                bestMatch = availableAgents.reduce((best, current) =>
                    current.rating > best.rating ? current : best
                );
            } else if (escalation.reason) {
                // Try to match agent specialty to the issue
                const reason = escalation.reason.toLowerCase();

                for (const agent of availableAgents) {
                    if (agent.specialties.some(specialty =>
                        reason.includes(specialty) || specialty.includes(reason.split(' ')[0])
                    )) {
                        bestMatch = agent;
                        break;
                    }
                }
            }

            return bestMatch;

        } catch (error) {
            console.error('Error assigning support agent:', error);
            return this.supportAgents[0]; // Fallback
        }
    }

    // Notify user of escalation
    notifyUserOfEscalation(escalation) {
        const messages = {
            critical: `🚨 **URGENT SUPPORT REQUEST** - A senior support agent will contact you immediately.`,
            high: `⚡ **Priority Support** - A specialist will assist you within ${escalation.estimatedResponseTime} minutes.`,
            medium: `👤 **Human Support** - An agent will help you within ${escalation.estimatedResponseTime} minutes.`,
            low: `📞 **Support Request** - An agent will assist you within ${escalation.estimatedResponseTime} minutes.`
        };

        const message = messages[escalation.priority] || messages.medium;

        // In real implementation, this would send a notification to the user
        console.log('Escalation notification:', message);
        console.log('Assigned agent:', escalation.assignedAgent.name);

        // Store in escalation history
        this.escalationHistory.push({
            ...escalation,
            notificationSent: new Date().toISOString(),
            status: 'notified'
        });
    }

    // Start escalation timer
    startEscalationTimer(escalation) {
        const timer = setTimeout(async () => {
            await this.checkEscalationStatus(escalation.id);
        }, escalation.estimatedResponseTime * 60 * 1000); // Convert minutes to milliseconds

        escalation.timer = timer;
    }

    // Check escalation status and follow up if needed
    async checkEscalationStatus(escalationId) {
        try {
            const escalation = this.activeEscalations.get(escalationId);

            if (!escalation) return;

            if (escalation.status === 'queued') {
                // Escalation hasn't been handled yet
                console.log('Escalation overdue:', escalationId);

                // Escalate further or notify management
                this.notifyEscalationOverdue(escalation);

                // Try to assign a different agent
                const newAgent = await this.reassignEscalation(escalation);
                if (newAgent) {
                    escalation.assignedAgent = newAgent;
                    this.notifyUserOfReassignment(escalation);
                }
            }

        } catch (error) {
            console.error('Error checking escalation status:', error);
        }
    }

    // Handle escalation resolution
    async resolveEscalation(escalationId, resolution, agentFeedback = '') {
        try {
            const escalation = this.activeEscalations.get(escalationId);

            if (!escalation) {
                throw new Error('Escalation not found');
            }

            escalation.status = 'resolved';
            escalation.resolution = resolution;
            escalation.resolvedAt = new Date().toISOString();
            escalation.agentFeedback = agentFeedback;

            // Calculate resolution time
            const resolutionTime = (new Date(escalation.resolvedAt) - new Date(escalation.createdAt)) / (1000 * 60); // minutes
            escalation.resolutionTime = Math.round(resolutionTime);

            // Update agent availability
            if (escalation.assignedAgent) {
                escalation.assignedAgent.availability = 'online'; // Mark as available again
            }

            // Clear timer
            if (escalation.timer) {
                clearTimeout(escalation.timer);
            }

            // Move to history
            this.escalationHistory.push(escalation);
            this.activeEscalations.delete(escalationId);

            // Remove from queue
            this.escalationQueue = this.escalationQueue.filter(e => e.id !== escalationId);

            console.log('Escalation resolved:', escalationId, 'Resolution time:', escalation.resolutionTime, 'minutes');

            return {
                success: true,
                escalationId,
                resolutionTime: escalation.resolutionTime,
                resolution
            };

        } catch (error) {
            console.error('Error resolving escalation:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    // Get escalation queue status
    getEscalationQueueStatus() {
        const queueByPriority = {
            critical: this.escalationQueue.filter(e => e.priority === 'critical').length,
            high: this.escalationQueue.filter(e => e.priority === 'high').length,
            medium: this.escalationQueue.filter(e => e.priority === 'medium').length,
            low: this.escalationQueue.filter(e => e.priority === 'low').length
        };

        const activeEscalationsCount = this.activeEscalations.size;

        return {
            totalQueued: this.escalationQueue.length,
            byPriority: queueByPriority,
            activeEscalations: activeEscalationsCount,
            availableAgents: this.supportAgents.filter(a => a.availability === 'online').length
        };
    }

    // Utility methods
    getPriorityWeight(priority) {
        const weights = { critical: 4, high: 3, medium: 2, low: 1 };
        return weights[priority] || 1;
    }

    notifyEscalationOverdue(escalation) {
        console.log('🚨 ESCALATION OVERDUE:', escalation.id, 'Priority:', escalation.priority);
        // In real implementation, notify management or escalate further
    }

    async reassignEscalation(escalation) {
        // Try to assign a different agent
        const otherAgents = this.supportAgents.filter(a =>
            a.id !== escalation.assignedAgent.id && a.availability === 'online'
        );

        return otherAgents.length > 0 ? otherAgents[0] : null;
    }

    notifyUserOfReassignment(escalation) {
        console.log('Reassigned escalation to:', escalation.assignedAgent.name);
        // In real implementation, notify user of reassignment
    }

    // Get escalation analytics
    getEscalationAnalytics(timeframe = '24h') {
        const now = new Date();
        const timeframeMs = this.parseTimeframe(timeframe);
        const cutoff = new Date(now - timeframeMs);

        const recentEscalations = this.escalationHistory.filter(e =>
            new Date(e.createdAt) > cutoff
        );

        const analytics = {
            totalEscalations: recentEscalations.length,
            averageResolutionTime: this.calculateAverageResolutionTime(recentEscalations),
            resolutionRate: this.calculateResolutionRate(recentEscalations),
            byPriority: this.groupByPriority(recentEscalations),
            byReason: this.groupByReason(recentEscalations),
            agentPerformance: this.calculateAgentPerformance(recentEscalations)
        };

        return analytics;
    }

    // Helper methods for analytics
    parseTimeframe(timeframe) {
        const unit = timeframe.slice(-1);
        const value = parseInt(timeframe.slice(0, -1));

        switch (unit) {
            case 'h': return value * 60 * 60 * 1000;
            case 'd': return value * 24 * 60 * 60 * 1000;
            case 'w': return value * 7 * 24 * 60 * 60 * 1000;
            default: return 24 * 60 * 60 * 1000; // Default to 24 hours
        }
    }

    calculateAverageResolutionTime(escalations) {
        const resolvedEscalations = escalations.filter(e => e.resolutionTime);
        if (resolvedEscalations.length === 0) return 0;

        const totalTime = resolvedEscalations.reduce((sum, e) => sum + e.resolutionTime, 0);
        return Math.round(totalTime / resolvedEscalations.length);
    }

    calculateResolutionRate(escalations) {
        const resolvedCount = escalations.filter(e => e.status === 'resolved').length;
        return escalations.length > 0 ? Math.round((resolvedCount / escalations.length) * 100) : 0;
    }

    groupByPriority(escalations) {
        return escalations.reduce((groups, e) => {
            groups[e.priority] = (groups[e.priority] || 0) + 1;
            return groups;
        }, {});
    }

    groupByReason(escalations) {
        return escalations.reduce((groups, e) => {
            const reason = e.reason || 'Unknown';
            groups[reason] = (groups[reason] || 0) + 1;
            return groups;
        }, {});
    }

    calculateAgentPerformance(escalations) {
        const agentStats = {};

        escalations.forEach(escalation => {
            if (!escalation.assignedAgent) return;

            const agentId = escalation.assignedAgent.id;
            if (!agentStats[agentId]) {
                agentStats[agentId] = {
                    name: escalation.assignedAgent.name,
                    totalAssigned: 0,
                    resolved: 0,
                    averageResolutionTime: 0
                };
            }

            agentStats[agentId].totalAssigned++;
            if (escalation.status === 'resolved') {
                agentStats[agentId].resolved++;
                agentStats[agentId].averageResolutionTime += escalation.resolutionTime || 0;
            }
        });

        // Calculate averages
        Object.values(agentStats).forEach(stats => {
            if (stats.resolved > 0) {
                stats.averageResolutionTime = Math.round(stats.averageResolutionTime / stats.resolved);
            }
            stats.resolutionRate = Math.round((stats.resolved / stats.totalAssigned) * 100);
        });

        return agentStats;
    }
}

// Create singleton instance
export const escalationService = new EscalationService();

// Export convenience functions
export const shouldEscalate = (userMessage, conversationContext, aiConfidence) =>
    escalationService.shouldEscalate(userMessage, conversationContext, aiConfidence);

export const escalateToHuman = (userId, conversationId, escalationDetails) =>
    escalationService.escalateToHuman(userId, conversationId, escalationDetails);

export const resolveEscalation = (escalationId, resolution, agentFeedback) =>
    escalationService.resolveEscalation(escalationId, resolution, agentFeedback);

export const getEscalationQueueStatus = () =>
    escalationService.getEscalationQueueStatus();

export const getEscalationAnalytics = (timeframe) =>
    escalationService.getEscalationAnalytics(timeframe);

export default escalationService;
