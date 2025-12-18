/**
 * Local Storage Utility for Chat History Management
 */

import type { ChatSession, Message } from '../types';

const STORAGE_KEYS = {
    CHAT_SESSIONS: 'kmcu_chat_sessions',
    CURRENT_SESSION: 'kmcu_current_session',
    API_KEYS: 'kmcu_api_keys',
    USER_SETTINGS: 'kmcu_user_settings',
};

export interface APIKeys {
    openai?: string;
    anthropic?: string;
    google?: string;
    perplexity?: string;
}

export interface UserSettings {
    defaultModel?: string;
    theme?: 'light' | 'dark';
    temperature?: number;
    maxTokens?: number;
}

class StorageService {
    /**
     * Save chat sessions to localStorage
     */
    saveChatSessions(sessions: ChatSession[]): void {
        try {
            localStorage.setItem(STORAGE_KEYS.CHAT_SESSIONS, JSON.stringify(sessions));
        } catch (error) {
            console.error('Error saving chat sessions:', error);
        }
    }

    /**
     * Load chat sessions from localStorage
     */
    loadChatSessions(): ChatSession[] {
        try {
            const data = localStorage.getItem(STORAGE_KEYS.CHAT_SESSIONS);
            if (!data) return [];
            return JSON.parse(data) as ChatSession[];
        } catch (error) {
            console.error('Error loading chat sessions:', error);
            return [];
        }
    }

    /**
     * Save a single chat session (update or create)
     */
    saveChatSession(session: ChatSession): void {
        try {
            const sessions = this.loadChatSessions();
            const existingIndex = sessions.findIndex(s => s.id === session.id);
            
            if (existingIndex >= 0) {
                sessions[existingIndex] = session;
            } else {
                sessions.unshift(session); // Add to the beginning
            }
            
            this.saveChatSessions(sessions);
        } catch (error) {
            console.error('Error saving chat session:', error);
        }
    }

    /**
     * Delete a chat session
     */
    deleteChatSession(sessionId: string): void {
        try {
            const sessions = this.loadChatSessions();
            const filtered = sessions.filter(s => s.id !== sessionId);
            this.saveChatSessions(filtered);
        } catch (error) {
            console.error('Error deleting chat session:', error);
        }
    }

    /**
     * Get a specific chat session
     */
    getChatSession(sessionId: string): ChatSession | null {
        try {
            const sessions = this.loadChatSessions();
            return sessions.find(s => s.id === sessionId) || null;
        } catch (error) {
            console.error('Error getting chat session:', error);
            return null;
        }
    }

    /**
     * Update messages in a chat session
     */
    updateChatMessages(sessionId: string, messages: Message[]): void {
        try {
            const session = this.getChatSession(sessionId);
            if (session) {
                session.messages = messages;
                this.saveChatSession(session);
            }
        } catch (error) {
            console.error('Error updating chat messages:', error);
        }
    }

    /**
     * Save current session ID
     */
    saveCurrentSession(sessionId: string | null): void {
        try {
            if (sessionId) {
                localStorage.setItem(STORAGE_KEYS.CURRENT_SESSION, sessionId);
            } else {
                localStorage.removeItem(STORAGE_KEYS.CURRENT_SESSION);
            }
        } catch (error) {
            console.error('Error saving current session:', error);
        }
    }

    /**
     * Load current session ID
     */
    loadCurrentSession(): string | null {
        try {
            return localStorage.getItem(STORAGE_KEYS.CURRENT_SESSION);
        } catch (error) {
            console.error('Error loading current session:', error);
            return null;
        }
    }

    /**
     * Save API keys (encrypted in production)
     */
    saveAPIKeys(keys: APIKeys): void {
        try {
            // In production, these should be encrypted
            localStorage.setItem(STORAGE_KEYS.API_KEYS, JSON.stringify(keys));
        } catch (error) {
            console.error('Error saving API keys:', error);
        }
    }

    /**
     * Load API keys
     */
    loadAPIKeys(): APIKeys {
        try {
            const data = localStorage.getItem(STORAGE_KEYS.API_KEYS);
            if (!data) return {};
            return JSON.parse(data) as APIKeys;
        } catch (error) {
            console.error('Error loading API keys:', error);
            return {};
        }
    }

    /**
     * Delete specific API key
     */
    deleteAPIKey(provider: keyof APIKeys): void {
        try {
            const keys = this.loadAPIKeys();
            delete keys[provider];
            this.saveAPIKeys(keys);
        } catch (error) {
            console.error('Error deleting API key:', error);
        }
    }

    /**
     * Save user settings
     */
    saveUserSettings(settings: UserSettings): void {
        try {
            localStorage.setItem(STORAGE_KEYS.USER_SETTINGS, JSON.stringify(settings));
        } catch (error) {
            console.error('Error saving user settings:', error);
        }
    }

    /**
     * Load user settings
     */
    loadUserSettings(): UserSettings {
        try {
            const data = localStorage.getItem(STORAGE_KEYS.USER_SETTINGS);
            if (!data) return {};
            return JSON.parse(data) as UserSettings;
        } catch (error) {
            console.error('Error loading user settings:', error);
            return {};
        }
    }

    /**
     * Clear all data (for logout or reset)
     */
    clearAll(): void {
        try {
            Object.values(STORAGE_KEYS).forEach(key => {
                localStorage.removeItem(key);
            });
        } catch (error) {
            console.error('Error clearing storage:', error);
        }
    }

    /**
     * Export all data as JSON
     */
    exportData(): string {
        try {
            const data = {
                sessions: this.loadChatSessions(),
                settings: this.loadUserSettings(),
                exportDate: new Date().toISOString(),
            };
            return JSON.stringify(data, null, 2);
        } catch (error) {
            console.error('Error exporting data:', error);
            return '{}';
        }
    }

    /**
     * Import data from JSON
     */
    importData(jsonData: string): boolean {
        try {
            const data = JSON.parse(jsonData);
            
            if (data.sessions && Array.isArray(data.sessions)) {
                this.saveChatSessions(data.sessions);
            }
            
            if (data.settings) {
                this.saveUserSettings(data.settings);
            }
            
            return true;
        } catch (error) {
            console.error('Error importing data:', error);
            return false;
        }
    }

    /**
     * Get storage usage statistics
     */
    getStorageStats(): { used: number; total: number; percentage: number } {
        try {
            let used = 0;
            Object.values(STORAGE_KEYS).forEach(key => {
                const item = localStorage.getItem(key);
                if (item) {
                    used += item.length;
                }
            });

            // localStorage typically has 5-10MB limit
            const total = 5 * 1024 * 1024; // 5MB in bytes
            const percentage = (used / total) * 100;

            return { used, total, percentage };
        } catch (error) {
            console.error('Error getting storage stats:', error);
            return { used: 0, total: 0, percentage: 0 };
        }
    }
}

export const storageService = new StorageService();
