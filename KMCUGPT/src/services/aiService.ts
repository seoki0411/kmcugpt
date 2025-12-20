/**
 * AI Service - Multiple AI Provider Support
 * Supports OpenAI GPT, Anthropic Claude, Google Gemini, Meta Llama
 */

export interface AIMessage {
    role: 'user' | 'assistant' | 'system';
    content: string;
}

export interface AIStreamResponse {
    content: string;
    done: boolean;
}

export type AIProvider = 'openai' | 'anthropic' | 'google' | 'meta' | 'perplexity';

export interface AIConfig {
    provider: AIProvider;
    model: string;
    apiKey: string;
    maxTokens?: number;
    temperature?: number;
}

class AIService {
    private configs: Map<string, AIConfig> = new Map();

    /**
     * Register AI provider configuration
     */
    registerProvider(modelName: string, config: AIConfig) {
        this.configs.set(modelName, config);
    }

    /**
     * Get registered provider config
     */
    getConfig(modelName: string): AIConfig | undefined {
        return this.configs.get(modelName);
    }

    /**
     * Send message to AI with streaming support
     */
    async sendMessage(
        modelName: string,
        messages: AIMessage[],
        onStream?: (chunk: string) => void
    ): Promise<string> {
        const config = this.configs.get(modelName);
        
        if (!config) {
            throw new Error(`Model "${modelName}" is not configured. Please register it first.`);
        }

        switch (config.provider) {
            case 'openai':
                return this.sendToOpenAI(config, messages, onStream);
            case 'anthropic':
                return this.sendToAnthropic(config, messages, onStream);
            case 'google':
                return this.sendToGoogle(config, messages, onStream);
            case 'meta':
                return this.sendToMeta(config, messages, onStream);
            case 'perplexity':
                return this.sendToPerplexity(config, messages, onStream);
            default:
                throw new Error(`Unsupported provider: ${config.provider}`);
        }
    }

    /**
     * OpenAI API (GPT models)
     */
    private async sendToOpenAI(
        config: AIConfig,
        messages: AIMessage[],
        onStream?: (chunk: string) => void
    ): Promise<string> {
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${config.apiKey}`,
            },
            body: JSON.stringify({
                model: config.model,
                messages: messages,
                max_tokens: config.maxTokens || 2000,
                temperature: config.temperature || 0.7,
                stream: !!onStream,
            }),
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(`OpenAI API Error: ${error.error?.message || 'Unknown error'}`);
        }

        if (onStream) {
            return this.handleOpenAIStream(response, onStream);
        } else {
            const data = await response.json();
            return data.choices[0]?.message?.content || '';
        }
    }

    /**
     * Handle OpenAI streaming response
     */
    private async handleOpenAIStream(
        response: Response,
        onStream: (chunk: string) => void
    ): Promise<string> {
        const reader = response.body?.getReader();
        const decoder = new TextDecoder();
        let fullContent = '';

        if (!reader) {
            throw new Error('No reader available');
        }

        try {
            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                const chunk = decoder.decode(value, { stream: true });
                const lines = chunk.split('\n').filter(line => line.trim() !== '');

                for (const line of lines) {
                    if (line.startsWith('data: ')) {
                        const data = line.slice(6);
                        if (data === '[DONE]') continue;

                        try {
                            const parsed = JSON.parse(data);
                            const content = parsed.choices[0]?.delta?.content;
                            if (content) {
                                fullContent += content;
                                onStream(content);
                            }
                        } catch (e) {
                            console.error('Error parsing stream:', e);
                        }
                    }
                }
            }
        } finally {
            reader.releaseLock();
        }

        return fullContent;
    }

    /**
     * Anthropic Claude API
     */
    private async sendToAnthropic(
        config: AIConfig,
        messages: AIMessage[],
        onStream?: (chunk: string) => void
    ): Promise<string> {
        const response = await fetch('https://api.anthropic.com/v1/messages', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': config.apiKey,
                'anthropic-version': '2023-06-01',
            },
            body: JSON.stringify({
                model: config.model,
                messages: messages,
                max_tokens: config.maxTokens || 2000,
                temperature: config.temperature || 0.7,
                stream: !!onStream,
            }),
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(`Anthropic API Error: ${error.error?.message || 'Unknown error'}`);
        }

        if (onStream) {
            return this.handleAnthropicStream(response, onStream);
        } else {
            const data = await response.json();
            return data.content[0]?.text || '';
        }
    }

    /**
     * Handle Anthropic streaming response
     */
    private async handleAnthropicStream(
        response: Response,
        onStream: (chunk: string) => void
    ): Promise<string> {
        const reader = response.body?.getReader();
        const decoder = new TextDecoder();
        let fullContent = '';

        if (!reader) {
            throw new Error('No reader available');
        }

        try {
            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                const chunk = decoder.decode(value, { stream: true });
                const lines = chunk.split('\n').filter(line => line.trim() !== '');

                for (const line of lines) {
                    if (line.startsWith('data: ')) {
                        const data = line.slice(6);
                        
                        try {
                            const parsed = JSON.parse(data);
                            if (parsed.type === 'content_block_delta' && parsed.delta?.text) {
                                fullContent += parsed.delta.text;
                                onStream(parsed.delta.text);
                            }
                        } catch (e) {
                            console.error('Error parsing stream:', e);
                        }
                    }
                }
            }
        } finally {
            reader.releaseLock();
        }

        return fullContent;
    }

    /**
     * Google Gemini API
     */
    private async sendToGoogle(
        config: AIConfig,
        messages: AIMessage[],
        onStream?: (chunk: string) => void
    ): Promise<string> {
        // Convert messages to Gemini format
        const contents = messages
            .filter(msg => msg.role !== 'system')
            .map(msg => ({
                role: msg.role === 'user' ? 'user' : 'model',
                parts: [{ text: msg.content }]
            }));

        const endpoint = onStream 
            ? `https://generativelanguage.googleapis.com/v1/models/${config.model}:streamGenerateContent?key=${config.apiKey}`
            : `https://generativelanguage.googleapis.com/v1/models/${config.model}:generateContent?key=${config.apiKey}`;

        const response = await fetch(endpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: contents,
                generationConfig: {
                    maxOutputTokens: config.maxTokens || 2000,
                    temperature: config.temperature || 0.7,
                },
            }),
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(`Google API Error: ${error.error?.message || 'Unknown error'}`);
        }

        if (onStream) {
            return this.handleGoogleStream(response, onStream);
        } else {
            const data = await response.json();
            return data.candidates[0]?.content?.parts[0]?.text || '';
        }
    }

    /**
     * Handle Google streaming response
     */
    private async handleGoogleStream(
        response: Response,
        onStream: (chunk: string) => void
    ): Promise<string> {
        const reader = response.body?.getReader();
        const decoder = new TextDecoder();
        let fullContent = '';

        if (!reader) {
            throw new Error('No reader available');
        }

        try {
            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                const chunk = decoder.decode(value, { stream: true });
                const lines = chunk.split('\n').filter(line => line.trim() !== '');

                for (const line of lines) {
                    try {
                        const parsed = JSON.parse(line);
                        const text = parsed.candidates?.[0]?.content?.parts?.[0]?.text;
                        if (text) {
                            fullContent += text;
                            onStream(text);
                        }
                    } catch (e) {
                        console.error('Error parsing stream:', e);
                    }
                }
            }
        } finally {
            reader.releaseLock();
        }

        return fullContent;
    }

    /**
     * Meta Llama API (via Perplexity or similar)
     */
    private async sendToMeta(
        config: AIConfig,
        messages: AIMessage[],
        onStream?: (chunk: string) => void
    ): Promise<string> {
        // Using Perplexity API for Llama models
        return this.sendToPerplexity(config, messages, onStream);
    }

    /**
     * Perplexity API
     */
    private async sendToPerplexity(
        config: AIConfig,
        messages: AIMessage[],
        onStream?: (chunk: string) => void
    ): Promise<string> {
        const response = await fetch('https://api.perplexity.ai/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${config.apiKey}`,
            },
            body: JSON.stringify({
                model: config.model,
                messages: messages,
                max_tokens: config.maxTokens || 2000,
                temperature: config.temperature || 0.7,
                stream: !!onStream,
            }),
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(`Perplexity API Error: ${error.error?.message || 'Unknown error'}`);
        }

        if (onStream) {
            return this.handleOpenAIStream(response, onStream); // Similar format
        } else {
            const data = await response.json();
            return data.choices[0]?.message?.content || '';
        }
    }
}

export const aiService = new AIService();

// Default model configurations (users need to add their API keys)
export const DEFAULT_MODELS = {
    'GPT-5.2': {
        provider: 'openai' as AIProvider,
        model: 'gpt-4-turbo-preview',
        displayName: 'GPT-5.2',
    },
    'Claude 4.5': {
        provider: 'anthropic' as AIProvider,
        model: 'claude-3-opus-20240229',
        displayName: 'Claude 4.5',
    },
    'Gemini 3 Pro': {
        provider: 'google' as AIProvider,
        model: 'gemini-pro',
        displayName: 'Gemini 3 Pro',
    },
    'Llama 3 70B': {
        provider: 'meta' as AIProvider,
        model: 'llama-3-70b-instruct',
        displayName: 'Llama 3 70B',
    },
    'Perplexity Pro': {
        provider: 'perplexity' as AIProvider,
        model: 'pplx-70b-online',
        displayName: 'Perplexity Pro',
    },
};
