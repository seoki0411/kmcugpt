import React from 'react';
import { Paperclip, Send, ChevronDown, Sparkles } from 'lucide-react';

const ModelChip = ({ label, isActive, onClick }: { label: string, isActive: boolean, onClick: () => void }) => (
    <button
        type="button"
        onClick={onClick}
        className={`
      flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold whitespace-nowrap transition-all border shadow-sm
      ${isActive
                ? 'bg-white border-blue-200 text-blue-600 ring-1 ring-blue-50 shadow-blue-100'
                : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50 hover:border-slate-300'}
    `}
    >
        {isActive && <Sparkles size={10} className="text-blue-500" />}
        {label}
        <ChevronDown size={12} className={`opacity-50 ${isActive ? 'text-blue-500' : ''}`} />
    </button>
);

interface ChatInputProps {
    inputValue: string;
    setInputValue: (value: string) => void;
    handleSend: (e: React.FormEvent) => void;
    selectedModel: string;
    setSelectedModel: (model: string) => void;
}

export const ChatInput = ({ inputValue, setInputValue, handleSend, selectedModel, setSelectedModel }: ChatInputProps) => {
    return (
        <section className="p-4 md:p-6 bg-white/80 backdrop-blur-sm absolute bottom-0 left-0 right-0 border-t md:border-t-0 md:static">
            <div className="max-w-3xl mx-auto relative group">

                <form
                    onSubmit={handleSend}
                    className="bg-[#F0F4F9] focus-within:bg-white border-2 border-transparent focus-within:border-blue-300 rounded-[24px] overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 relative z-10"
                >

                    <div className="flex items-end p-2 pl-4 gap-2">
                        <textarea
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                    e.preventDefault();
                                    handleSend(e);
                                }
                            }}
                            placeholder="메시지를 입력하세요..."
                            className="flex-1 bg-transparent border-none focus:ring-0 resize-none py-3 text-slate-800 placeholder:text-slate-400 max-h-32 min-h-[44px] outline-none"
                            rows={1}
                            style={{ scrollbarWidth: 'none' }}
                        />

                        <div className="flex items-center gap-1 pb-1.5">
                            <button type="button" className="p-2.5 text-slate-400 hover:text-blue-600 hover:bg-slate-100 rounded-full transition-colors">
                                <Paperclip size={20} />
                            </button>
                            <button
                                type="submit"
                                disabled={!inputValue.trim()}
                                className={`p-2.5 rounded-full transition-all flex items-center justify-center ${inputValue.trim()
                                    ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-sm'
                                    : 'bg-slate-200 text-slate-400'
                                    }`}
                            >
                                <Send size={18} className={inputValue.trim() ? 'ml-0.5' : ''} />
                            </button>
                        </div>
                    </div>

                    <div className="px-2 py-1.5 bg-slate-100/50 border-t border-slate-200/50 flex items-center gap-2 overflow-x-auto scrollbar-hide">
                        <div className="pl-2 text-xs font-bold text-slate-400 shrink-0 uppercase">Model:</div>
                        {['Gemini 3 Pro', 'GPT-5.2', 'Claude 4.5', 'Perplexity Pro', 'Llama 3 70B'].map((model) => (
                            <ModelChip
                                key={model}
                                label={model}
                                isActive={selectedModel === model}
                                onClick={() => setSelectedModel(model)}
                            />
                        ))}
                    </div>

                </form>

                <p className="text-center text-xs text-slate-400 mt-3 font-medium">
                    AI는 부정확한 정보를 제공할 수 있습니다. 중요 정보는 확인이 필요합니다.
                </p>
            </div>
        </section>
    );
};
