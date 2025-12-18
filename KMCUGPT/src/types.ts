export interface Message {
    id: number;
    role: 'user' | 'ai' | 'system';
    content: string;
    model?: string;
}

export interface ChatSession {
    id: string;
    title: string;
    date?: string;
    messages: Message[];
}