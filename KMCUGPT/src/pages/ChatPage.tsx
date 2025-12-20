import React, { useState, useRef, useEffect } from 'react';
import { Menu } from 'lucide-react';
import { ChatInput } from '../components/ChatInput';
import { ChatMessages } from '../components/ChatMessages';
import type { Message, Attachment } from '../types';

interface ChatPageProps {
    messages: Message[];
    onSendMessage: (text: string, model: string, attachments?: Attachment[]) => void;
}

export const ChatPage = ({ messages, onSendMessage }: ChatPageProps) => {
    const [inputValue, setInputValue] = useState('');
    const [selectedModel, setSelectedModel] = useState('Gemini 3 Pro');
    const [attachments, setAttachments] = useState<Attachment[]>([]);

    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(scrollToBottom, [messages]);

    const handleSend = (e: React.FormEvent) => {
        e.preventDefault();
        if (!inputValue.trim() && attachments.length === 0) return;

        onSendMessage(inputValue, selectedModel, attachments);
        setInputValue('');
        setAttachments([]);
    };

    return (
        <main className="flex-1 flex flex-col h-full relative bg-white">

            {/* 모바일용 헤더 (화면 작을 때만 표시) */}
            <header className="md:hidden h-14 border-b flex items-center px-4 bg-white">
                <button className="p-2 hover:bg-slate-100 rounded-lg">
                    <Menu size={20} />
                </button>
                <span className="ml-4 font-semibold">새 채팅</span>
            </header>

            <ChatMessages messages={messages} messagesEndRef={messagesEndRef} />

            <ChatInput
                inputValue={inputValue}
                setInputValue={setInputValue}
                handleSend={handleSend}
                selectedModel={selectedModel}
                setSelectedModel={setSelectedModel}
                attachments={attachments}
                onAttachmentsChange={setAttachments}
            />
        </main>
    );
};
