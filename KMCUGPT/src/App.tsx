import { useState, useEffect, useCallback } from 'react';
import { Sidebar } from './components/sidebar';
import { ChatPage } from './pages/ChatPage';
import type { Message, ChatSession, Attachment } from './types';
import { storageService } from './utils/storage';
import { aiService, DEFAULT_MODELS, type AIMessage } from './services/aiService';
import { env } from './config/env';

const App = () => {
  // --- State Management ---
  const [history, setHistory] = useState<ChatSession[]>([]);
  const [currentChatId, setCurrentChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([
    { id: Date.now(), role: 'ai', content: '안녕하세요! KMCU AI Agent입니다. 어떤 작업을 도와드릴까요?', model: 'System' }
  ]);
  const [isInitialized, setIsInitialized] = useState(false);

  // --- Initialize: Load data from localStorage ---
  useEffect(() => {
    const loadData = () => {
      try {
        // Load chat history
        const savedHistory = storageService.loadChatSessions();
        setHistory(savedHistory);

        // Load current session
        const currentSession = storageService.loadCurrentSession();
        if (currentSession) {
          const session = storageService.getChatSession(currentSession);
          if (session && session.messages.length > 0) {
            setCurrentChatId(currentSession);
            setMessages(session.messages);
          }
        }

        // Initialize AI service with API keys from environment or storage
        let apiKeys = storageService.loadAPIKeys();
        
        // Merge with environment variables (env takes precedence)
        if (env.openaiApiKey) apiKeys.openai = env.openaiApiKey;
        if (env.anthropicApiKey) apiKeys.anthropic = env.anthropicApiKey;
        if (env.googleApiKey) apiKeys.google = env.googleApiKey;
        if (env.perplexityApiKey) apiKeys.perplexity = env.perplexityApiKey;
        
        // Register providers with API keys
        if (apiKeys.openai) {
          aiService.registerProvider('GPT-5.2', {
            provider: 'openai',
            model: 'gpt-4-turbo-preview',
            apiKey: apiKeys.openai,
          });
        }

        if (apiKeys.anthropic) {
          aiService.registerProvider('Claude 4.5', {
            provider: 'anthropic',
            model: 'claude-3-opus-20240229',
            apiKey: apiKeys.anthropic,
          });
        }

        if (apiKeys.google) {
          aiService.registerProvider('Gemini 3 Pro', {
            provider: 'google',
            model: 'gemini-pro',
            apiKey: apiKeys.google,
          });
        }

        if (apiKeys.perplexity) {
          aiService.registerProvider('Perplexity Pro', {
            provider: 'perplexity',
            model: 'pplx-70b-online',
            apiKey: apiKeys.perplexity,
          });
          
          // Also register Llama through Perplexity
          aiService.registerProvider('Llama 3 70B', {
            provider: 'meta',
            model: 'llama-3-70b-instruct',
            apiKey: apiKeys.perplexity,
          });
        }

        setIsInitialized(true);
      } catch (error) {
        console.error('Error loading data:', error);
        setIsInitialized(true);
      }
    };

    loadData();
  }, []);

  // --- Auto-save: Save messages when they change ---
  useEffect(() => {
    if (!isInitialized || !currentChatId) return;

    const saveMessages = () => {
      storageService.updateChatMessages(currentChatId, messages);
    };

    const debounceTimer = setTimeout(saveMessages, 500);
    return () => clearTimeout(debounceTimer);
  }, [messages, currentChatId, isInitialized]);

  // --- Handler: Start new chat ---
  const handleNewChat = useCallback(() => {
    setCurrentChatId(null);
    setMessages([
      { 
        id: Date.now(), 
        role: 'ai', 
        content: '새로운 대화를 시작합니다. 무엇을 도와드릴까요?', 
        model: 'System' 
      }
    ]);
    storageService.saveCurrentSession(null);
  }, []);

  // --- Handler: Select history item ---
  const handleSelectHistory = useCallback((id: string) => {
    const selectedSession = storageService.getChatSession(id);
    if (selectedSession) {
      setCurrentChatId(id);
      
      const displayMessages = selectedSession.messages.length > 0
        ? selectedSession.messages
        : [{ 
            id: Date.now(), 
            role: 'ai' as const, 
            content: `"${selectedSession.title}" 대화를 불러왔습니다.`, 
            model: 'System' 
          }];

      setMessages(displayMessages);
      storageService.saveCurrentSession(id);
    }
  }, []);

  // --- Handler: Send message with AI response ---
  const handleSendMessage = useCallback(async (
    text: string, 
    modelName: string, 
    attachments?: Attachment[]
  ) => {
    if (!text.trim() && (!attachments || attachments.length === 0)) return;

    try {
      // 1. Add user message
      const userMsg: Message = {
        id: Date.now(),
        role: 'user',
        content: text,
        attachments: attachments,
      };

      setMessages(prev => [...prev, userMsg]);

      // 2. Create or update chat session
      let sessionId = currentChatId;
      
      if (!sessionId) {
        sessionId = Date.now().toString();
        const newSession: ChatSession = {
          id: sessionId,
          title: text.length > 30 ? text.substring(0, 30) + '...' : text || 'New Chat',
          date: new Date().toISOString().split('T')[0],
          messages: [userMsg],
        };

        storageService.saveChatSession(newSession);
        setHistory(prev => [newSession, ...prev]);
        setCurrentChatId(sessionId);
        storageService.saveCurrentSession(sessionId);
      } else {
        storageService.updateChatMessages(sessionId, [...messages, userMsg]);
      }

      // 3. Check if AI model is configured
      const config = aiService.getConfig(modelName);
      
      if (!config) {
        // Show configuration error
        const errorMsg: Message = {
          id: Date.now() + 1,
          role: 'ai',
          content: `⚠️ ${modelName} 모델이 설정되지 않았습니다.\n\n사용하려면 API 키를 설정해주세요:\n\n1. OpenAI GPT: VITE_OPENAI_API_KEY\n2. Anthropic Claude: VITE_ANTHROPIC_API_KEY\n3. Google Gemini: VITE_GOOGLE_API_KEY\n4. Perplexity: VITE_PERPLEXITY_API_KEY\n\n환경 변수에 API 키를 추가하고 앱을 재시작하세요.`,
          model: 'System',
        };
        
        setMessages(prev => [...prev, errorMsg]);
        return;
      }

      // 4. Create AI message with streaming
      const aiMsgId = Date.now() + 2;
      const aiMsg: Message = {
        id: aiMsgId,
        role: 'ai',
        content: '',
        model: modelName,
        isStreaming: true,
      };

      setMessages(prev => [...prev, aiMsg]);

      // 5. Convert messages to AI format
      const conversationHistory: AIMessage[] = messages
        .filter(m => m.role !== 'system')
        .map(m => ({
          role: m.role === 'user' ? 'user' : 'assistant',
          content: m.content,
        }));

      conversationHistory.push({
        role: 'user',
        content: text,
      });

      // 6. Send to AI with streaming
      let fullResponse = '';
      
      await aiService.sendMessage(
        modelName,
        conversationHistory,
        (chunk: string) => {
          fullResponse += chunk;
          setMessages(prev => 
            prev.map(m => 
              m.id === aiMsgId 
                ? { ...m, content: fullResponse, isStreaming: true }
                : m
            )
          );
        }
      );

      // 7. Mark streaming as complete
      setMessages(prev => 
        prev.map(m => 
          m.id === aiMsgId 
            ? { ...m, isStreaming: false }
            : m
        )
      );

      // 8. Save updated messages
      if (sessionId) {
        const finalMessages = [...messages, userMsg, { ...aiMsg, content: fullResponse, isStreaming: false }];
        storageService.updateChatMessages(sessionId, finalMessages);
      }

    } catch (error) {
      console.error('Error sending message:', error);
      
      // Show error message
      const errorMsg: Message = {
        id: Date.now() + 3,
        role: 'ai',
        content: `❌ 오류가 발생했습니다:\n\n${error instanceof Error ? error.message : '알 수 없는 오류'}\n\nAPI 키가 올바르게 설정되었는지 확인해주세요.`,
        model: 'System',
      };
      
      setMessages(prev => 
        prev.map(m => m.isStreaming ? { ...m, isStreaming: false } : m)
          .concat(errorMsg)
      );
    }
  }, [currentChatId, messages, history]);

  // --- Render ---
  return (
    <div className="flex h-screen bg-white text-slate-800 overflow-hidden font-sans">
      <Sidebar
        onNewChat={handleNewChat}
        history={history}
        currentChatId={currentChatId}
        onSelectHistory={handleSelectHistory}
      />
      <ChatPage
        messages={messages}
        onSendMessage={handleSendMessage}
      />
    </div>
  );
};

export default App;
