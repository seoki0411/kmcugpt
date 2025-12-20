/**
 * Environment Configuration
 * Loads API keys from environment variables
 */

export const env = {
    // OpenAI Configuration
    openaiApiKey: import.meta.env.VITE_OPENAI_API_KEY || '',
    
    // Anthropic Configuration
    anthropicApiKey: import.meta.env.VITE_ANTHROPIC_API_KEY || '',
    
    // Google Configuration
    googleApiKey: import.meta.env.VITE_GOOGLE_API_KEY || '',
    
    // Perplexity Configuration
    perplexityApiKey: import.meta.env.VITE_PERPLEXITY_API_KEY || '',
    
    // App Configuration
    isDevelopment: import.meta.env.DEV,
    isProduction: import.meta.env.PROD,
};

/**
 * Check if at least one API key is configured
 */
export function hasAnyAPIKey(): boolean {
    return !!(
        env.openaiApiKey ||
        env.anthropicApiKey ||
        env.googleApiKey ||
        env.perplexityApiKey
    );
}

/**
 * Get configured providers
 */
export function getConfiguredProviders(): string[] {
    const providers: string[] = [];
    
    if (env.openaiApiKey) providers.push('OpenAI GPT');
    if (env.anthropicApiKey) providers.push('Anthropic Claude');
    if (env.googleApiKey) providers.push('Google Gemini');
    if (env.perplexityApiKey) providers.push('Perplexity', 'Meta Llama');
    
    return providers;
}
