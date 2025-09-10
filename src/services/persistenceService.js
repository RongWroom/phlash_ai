// src/services/persistenceService.js

// Persistence keys
const STORAGE_KEYS = {
    USER_CONTEXT: 'phlash_user_context',
    CONVERSATIONS: 'phlash_conversations',
    SESSION_DATA: 'phlash_session_data',
    USER_PREFERENCES: 'phlash_user_preferences',
    NOTIFICATIONS: 'phlash_notifications'
};

// Default user context
const DEFAULT_USER_CONTEXT = {
    preferredCurrency: { code: 'GBP', symbol: '£', name: 'British Pound' },
    currentPhotographyType: null,
    currentBudgetRange: null,
    userName: null,
    hasAskedAboutCurrency: false,
    lastBotMessageId: null,
    intentHistory: [],
    location: null,
    contactInfo: {
        email: null,
        phone: null
    },
    preferences: {
        notificationSettings: {
            emailNotifications: true,
            smsNotifications: false,
            responseAlerts: true
        },
        privacySettings: {
            shareContactWithPhotographers: true,
            allowMarketingEmails: false
        }
    }
};

// Session management
class PersistenceService {
    constructor() {
        this.isOnline = navigator.onLine;
        this.pendingSyncs = [];
        this.initializeEventListeners();
    }

    // Initialize event listeners for online/offline and beforeunload
    initializeEventListeners() {
        window.addEventListener('online', () => {
            this.isOnline = true;
            this.syncPendingData();
        });

        window.addEventListener('offline', () => {
            this.isOnline = false;
        });

        window.addEventListener('beforeunload', () => {
            this.saveSessionData();
        });
    }

    // User Context Management
    saveUserContext(context) {
        try {
            const contextWithTimestamp = {
                ...context,
                lastUpdated: new Date().toISOString(),
                version: '1.0'
            };
            localStorage.setItem(STORAGE_KEYS.USER_CONTEXT, JSON.stringify(contextWithTimestamp));

            // Also save to sessionStorage for immediate access
            sessionStorage.setItem(STORAGE_KEYS.USER_CONTEXT, JSON.stringify(contextWithTimestamp));

            // If online, sync to server
            if (this.isOnline) {
                this.syncToServer('user_context', contextWithTimestamp);
            }

            console.log('User context saved:', contextWithTimestamp);
            return true;
        } catch (error) {
            console.error('Error saving user context:', error);
            return false;
        }
    }

    loadUserContext() {
        try {
            // Try sessionStorage first for immediate access
            let stored = sessionStorage.getItem(STORAGE_KEYS.USER_CONTEXT);

            if (!stored) {
                stored = localStorage.getItem(STORAGE_KEYS.USER_CONTEXT);
            }

            if (stored) {
                const context = JSON.parse(stored);
                console.log('User context loaded:', context);
                return { ...DEFAULT_USER_CONTEXT, ...context };
            }

            return DEFAULT_USER_CONTEXT;
        } catch (error) {
            console.error('Error loading user context:', error);
            return DEFAULT_USER_CONTEXT;
        }
    }

    updateUserContext(updates) {
        const currentContext = this.loadUserContext();
        const updatedContext = { ...currentContext, ...updates };
        return this.saveUserContext(updatedContext);
    }

    clearUserContext() {
        localStorage.removeItem(STORAGE_KEYS.USER_CONTEXT);
        sessionStorage.removeItem(STORAGE_KEYS.USER_CONTEXT);
        console.log('User context cleared');
        return true;
    }

    // Conversation Management
    saveConversation(conversation) {
        try {
            const conversations = this.loadConversations();
            const existingIndex = conversations.findIndex(c => c.id === conversation.id);

            const conversationWithTimestamp = {
                ...conversation,
                lastUpdated: new Date().toISOString(),
                version: '1.0'
            };

            if (existingIndex >= 0) {
                conversations[existingIndex] = conversationWithTimestamp;
            } else {
                conversations.push(conversationWithTimestamp);
            }

            localStorage.setItem(STORAGE_KEYS.CONVERSATIONS, JSON.stringify(conversations));

            // If online, sync to server
            if (this.isOnline) {
                this.syncToServer('conversation', conversationWithTimestamp);
            }

            console.log('Conversation saved:', conversation.id);
            return true;
        } catch (error) {
            console.error('Error saving conversation:', error);
            return false;
        }
    }

    loadConversations() {
        try {
            const stored = localStorage.getItem(STORAGE_KEYS.CONVERSATIONS);
            return stored ? JSON.parse(stored) : [];
        } catch (error) {
            console.error('Error loading conversations:', error);
            return [];
        }
    }

    getConversation(conversationId) {
        const conversations = this.loadConversations();
        return conversations.find(c => c.id === conversationId);
    }

    deleteConversation(conversationId) {
        try {
            const conversations = this.loadConversations();
            const filteredConversations = conversations.filter(c => c.id !== conversationId);
            localStorage.setItem(STORAGE_KEYS.CONVERSATIONS, JSON.stringify(filteredConversations));
            console.log('Conversation deleted:', conversationId);
            return true;
        } catch (error) {
            console.error('Error deleting conversation:', error);
            return false;
        }
    }

    // Session Data Management
    saveSessionData() {
        try {
            const sessionData = {
                timestamp: new Date().toISOString(),
                userAgent: navigator.userAgent,
                url: window.location.href,
                lastActivity: new Date().toISOString()
            };

            sessionStorage.setItem(STORAGE_KEYS.SESSION_DATA, JSON.stringify(sessionData));
            return true;
        } catch (error) {
            console.error('Error saving session data:', error);
            return false;
        }
    }

    // Save VIP Concierge session
    async saveSession(session) {
        try {
            const sessionKey = `phlash_session_${session.sessionId}`;
            const sessionData = {
                ...session,
                lastUpdated: new Date().toISOString()
            };
            
            // Save to localStorage for persistence
            localStorage.setItem(sessionKey, JSON.stringify(sessionData));
            
            // Also save current session ID for quick access
            localStorage.setItem('phlash_current_session', session.sessionId);
            
            // If online, sync to server
            if (this.isOnline) {
                await this.syncToServer('session', sessionData);
            }
            
            console.log('VIP Concierge session saved:', session.sessionId);
            return true;
        } catch (error) {
            console.error('Error saving VIP Concierge session:', error);
            return false;
        }
    }

    // Load VIP Concierge session
    async loadSession(sessionId) {
        try {
            const sessionKey = `phlash_session_${sessionId}`;
            const stored = localStorage.getItem(sessionKey);
            
            if (stored) {
                const session = JSON.parse(stored);
                console.log('VIP Concierge session loaded:', sessionId);
                return session;
            }
            
            return null;
        } catch (error) {
            console.error('Error loading VIP Concierge session:', error);
            return null;
        }
    }

    // Get current session ID
    getCurrentSessionId() {
        return localStorage.getItem('phlash_current_session');
    }

    loadSessionData() {
        try {
            const stored = sessionStorage.getItem(STORAGE_KEYS.SESSION_DATA);
            return stored ? JSON.parse(stored) : null;
        } catch (error) {
            console.error('Error loading session data:', error);
            return null;
        }
    }

    // User Preferences Management
    saveUserPreferences(preferences) {
        try {
            const preferencesWithTimestamp = {
                ...preferences,
                lastUpdated: new Date().toISOString(),
                version: '1.0'
            };

            localStorage.setItem(STORAGE_KEYS.USER_PREFERENCES, JSON.stringify(preferencesWithTimestamp));
            console.log('User preferences saved');
            return true;
        } catch (error) {
            console.error('Error saving user preferences:', error);
            return false;
        }
    }

    loadUserPreferences() {
        try {
            const stored = localStorage.getItem(STORAGE_KEYS.USER_PREFERENCES);
            return stored ? JSON.parse(stored) : {};
        } catch (error) {
            console.error('Error loading user preferences:', error);
            return {};
        }
    }

    // Notification Management
    saveNotification(notification) {
        try {
            const notifications = this.loadNotifications();
            const notificationWithId = {
                ...notification,
                id: `notif_${Date.now()}`,
                timestamp: new Date().toISOString(),
                read: false
            };

            notifications.unshift(notificationWithId); // Add to beginning

            // Keep only last 50 notifications
            const recentNotifications = notifications.slice(0, 50);

            localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(recentNotifications));
            console.log('Notification saved:', notificationWithId.id);
            return notificationWithId;
        } catch (error) {
            console.error('Error saving notification:', error);
            return null;
        }
    }

    loadNotifications() {
        try {
            const stored = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
            return stored ? JSON.parse(stored) : [];
        } catch (error) {
            console.error('Error loading notifications:', error);
            return [];
        }
    }

    markNotificationAsRead(notificationId) {
        try {
            const notifications = this.loadNotifications();
            const notification = notifications.find(n => n.id === notificationId);
            if (notification) {
                notification.read = true;
                localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifications));
                console.log('Notification marked as read:', notificationId);
                return true;
            }
            return false;
        } catch (error) {
            console.error('Error marking notification as read:', error);
            return false;
        }
    }

    // Data Synchronization
    async syncToServer(dataType, data) {
        try {
            // In a real implementation, this would sync to your backend
            // For now, we'll just simulate the sync
            console.log(`Syncing ${dataType} to server:`, data);

            // Simulate API call
            // await fetch('/api/sync', {
            //   method: 'POST',
            //   headers: { 'Content-Type': 'application/json' },
            //   body: JSON.stringify({ type: dataType, data })
            // });

            return true;
        } catch (error) {
            console.error('Error syncing to server:', error);
            // Add to pending syncs for retry when online
            this.pendingSyncs.push({ dataType, data, timestamp: new Date().toISOString() });
            return false;
        }
    }

    async syncPendingData() {
        if (!this.isOnline || this.pendingSyncs.length === 0) return;

        console.log('Syncing pending data...');

        const successfulSyncs = [];
        for (const sync of this.pendingSyncs) {
            try {
                await this.syncToServer(sync.dataType, sync.data);
                successfulSyncs.push(sync);
            } catch (error) {
                console.error('Failed to sync pending data:', sync);
            }
        }

        // Remove successfully synced items
        this.pendingSyncs = this.pendingSyncs.filter(sync => !successfulSyncs.includes(sync));
    }

    // Data Export/Import (for backup/restore)
    exportUserData() {
        try {
            const exportData = {
                userContext: this.loadUserContext(),
                conversations: this.loadConversations(),
                preferences: this.loadUserPreferences(),
                notifications: this.loadNotifications(),
                exportTimestamp: new Date().toISOString(),
                version: '1.0'
            };

            const dataStr = JSON.stringify(exportData, null, 2);
            const dataBlob = new Blob([dataStr], { type: 'application/json' });

            // Create download link
            const url = URL.createObjectURL(dataBlob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `phlash_backup_${new Date().toISOString().split('T')[0]}.json`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);

            console.log('User data exported successfully');
            return true;
        } catch (error) {
            console.error('Error exporting user data:', error);
            return false;
        }
    }

    async importUserData(jsonData) {
        try {
            const importData = JSON.parse(jsonData);

            // Validate import data structure
            if (!importData.userContext || !importData.conversations) {
                throw new Error('Invalid import data structure');
            }

            // Import data
            this.saveUserContext(importData.userContext);

            // Import conversations
            for (const conversation of importData.conversations) {
                this.saveConversation(conversation);
            }

            // Import preferences if available
            if (importData.preferences) {
                this.saveUserPreferences(importData.preferences);
            }

            console.log('User data imported successfully');
            return true;
        } catch (error) {
            console.error('Error importing user data:', error);
            return false;
        }
    }

    // Clear all data (for privacy/compliance)
    clearAllData() {
        try {
            Object.values(STORAGE_KEYS).forEach(key => {
                localStorage.removeItem(key);
                sessionStorage.removeItem(key);
            });

            this.pendingSyncs = [];
            console.log('All user data cleared');
            return true;
        } catch (error) {
            console.error('Error clearing all data:', error);
            return false;
        }
    }

    // Get storage usage statistics
    getStorageStats() {
        try {
            const stats = {};
            Object.entries(STORAGE_KEYS).forEach(([key, storageKey]) => {
                const localData = localStorage.getItem(storageKey);
                const sessionData = sessionStorage.getItem(storageKey);

                stats[key] = {
                    localStorage: localData ? (localData.length / 1024).toFixed(2) + ' KB' : '0 KB',
                    sessionStorage: sessionData ? (sessionData.length / 1024).toFixed(2) + ' KB' : '0 KB'
                };
            });

            return stats;
        } catch (error) {
            console.error('Error getting storage stats:', error);
            return {};
        }
    }
}

// Create singleton instance
export const persistenceService = new PersistenceService();

// Export convenience functions
export const saveUserContext = (context) => persistenceService.saveUserContext(context);
export const loadUserContext = () => persistenceService.loadUserContext();
export const updateUserContext = (updates) => persistenceService.updateUserContext(updates);

export const saveConversation = (conversation) => persistenceService.saveConversation(conversation);
export const loadConversations = () => persistenceService.loadConversations();
export const getConversation = (id) => persistenceService.getConversation(id);

export const saveNotification = (notification) => persistenceService.saveNotification(notification);
export const loadNotifications = () => persistenceService.loadNotifications();

export default persistenceService;
