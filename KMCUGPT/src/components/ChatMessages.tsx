import React from 'react';
import { Bot, Sparkles, Image as ImageIcon, FileText, Loader2 } from 'lucide-react';
import type { Message } from '../types';

interface ChatMessagesProps {
    messages: Message[];
    messagesEndRef: React.Ref<HTMLDivElement>;
}

export const ChatMessages = ({ messages, messagesEndRef }: ChatMessagesProps) => {
    return (
        <section className="flex-1 overflow-y-auto p-4 md:p-6 bg-white scroll-smooth">
            <div className="max-w-3xl mx-auto space-y-6 py-4">
                {messages.map((msg) => (
                    <div key={msg.id} className={`flex gap-4 ${msg.role === 'user' ? 'justify-end' : ''}`}>
                        {msg.role === 'ai' && (
                            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-500 flex items-center justify-center shrink-0 shadow-sm mt-1">
                                <Bot size={18} className="text-white" />
                            </div>
                        )}
                        <div className={`flex flex-col max-w-[85%] md:max-w-[75%] ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                            {msg.role === 'ai' && (
                                <span className="text-[11px] font-medium text-slate-400 mb-1 ml-1 flex items-center gap-1">
                                    <Sparkles size={10} /> {msg.model}
                                    {msg.isStreaming && (
                                        <Loader2 size={10} className="animate-spin ml-1" />
                                    )}
                                </span>
                            )}
                            
                            {/* Attachments */}
                            {msg.attachments && msg.attachments.length > 0 && (
                                <div className={`flex flex-wrap gap-2 mb-2 ${msg.role === 'user' ? 'justify-end' : ''}`}>
                                    {msg.attachments.map((attachment) => (
                                        <div
                                            key={attachment.id}
                                            className="relative group/img"
                                        >
                                            {attachment.type === 'image' ? (
                                                <img
                                                    src={attachment.url}
                                                    alt={attachment.name}
                                                    className="max-w-[200px] max-h-[200px] rounded-lg object-cover border border-slate-200 shadow-sm"
                                                />
                                            ) : (
                                                <div className="flex items-center gap-2 px-3 py-2 bg-white border border-slate-200 rounded-lg">
                                                    <FileText size={16} className="text-slate-400" />
                                                    <span className="text-sm text-slate-600">
                                                        {attachment.name}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Message Content */}
                            {msg.content && (
                                <div
                                    className={`px-5 py-3.5 rounded-[20px] text-[15px] leading-relaxed shadow-sm ${msg.role === 'user'
                                        ? 'bg-blue-600 text-white rounded-br-sm'
                                        : 'bg-[#F0F4F9] text-slate-800 rounded-bl-sm border border-slate-100'
                                        }`}
                                    style={{ whiteSpace: 'pre-wrap' }}
                                >
                                    {msg.content}
                                    {msg.isStreaming && (
                                        <span className="inline-block w-2 h-4 bg-slate-400 animate-pulse ml-1" />
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                ))}
                <div ref={messagesEndRef} />
            </div>
        </section>
    );
};
