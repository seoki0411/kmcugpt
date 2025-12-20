export interface Attachment {
    id: string;
    type: 'image' | 'file';
    name: string;
    url: string;
    size?: number;
}

export interface Message {
    id: number;
    role: 'user' | 'ai' | 'system';
    content: string;
    model?: string;
    attachments?: Attachment[];
    isStreaming?: boolean;
}

export interface ChatSession {
    id: string;
    title: string;
    date?: string;
    messages: Message[];
}