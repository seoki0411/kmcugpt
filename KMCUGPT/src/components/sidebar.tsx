import React from 'react';
import {
    MessageSquarePlus, History, Settings, LayoutGrid,
    User, Sparkles
} from 'lucide-react';
import type { ChatSession } from '../types';

interface SidebarProps {
    onNewChat: () => void;
    history: ChatSession[];
    currentChatId: string | null;
    onSelectHistory: (id: string) => void;
}

const NavItem = ({ icon, label, active = false, onClick }: { icon: React.ReactNode, label: string, active?: boolean, onClick?: () => void }) => (
    <div
        onClick={onClick}
        className={`flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-all group font-medium ${active
            ? 'bg-blue-50 text-blue-600'
            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}>
        <span className={`transition-colors ${active ? 'text-blue-600' : 'text-slate-400 group-hover:text-slate-600'}`}>
            {icon}
        </span>
        <span>{label}</span>
    </div>
);

export const Sidebar = ({ onNewChat, history, currentChatId, onSelectHistory }: SidebarProps) => {
    return (
        <aside className="w-[280px] bg-slate-50 border-r border-slate-200 flex flex-col h-full shrink-0 font-medium relative hidden md:flex">

            {/* 로고 및 헤더 */}
            <div className="p-4 pl-6 flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-gradient-to-tr from-blue-600 to-indigo-500 rounded-lg flex items-center justify-center shadow-sm">
                    <Sparkles className="text-white w-5 h-5" />
                </div>
                <h1 className="font-bold text-lg tracking-tight text-slate-700">KMCU AI Agent</h1>
            </div>

            {/* 새 채팅 버튼 */}
            <div className="px-4 mb-6">
                <button
                    onClick={onNewChat}
                    className="flex items-center gap-3 w-full p-3 bg-white border border-slate-200 rounded-xl hover:bg-blue-50 hover:border-blue-200 hover:text-blue-600 transition-all shadow-sm group">
                    <MessageSquarePlus className="w-5 h-5 text-slate-500 group-hover:text-blue-600 transition-colors" />
                    <span>새 채팅 시작</span>
                </button>
            </div>

            {/* 메인 네비게이션 */}
            <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
                <div className="text-xs font-semibold text-slate-400 uppercase px-3 mb-2 mt-4">메뉴</div>
                <NavItem icon={<LayoutGrid size={18} />} label="내 항목 / 템플릿" />
                <NavItem icon={<History size={18} />} label="채팅 기록" active />
                <NavItem icon={<Settings size={18} />} label="설정" />

                <div className="text-xs font-semibold text-slate-400 uppercase px-3 mb-2 mt-8">최근 대화</div>
                <div className="space-y-1">
                    {history.map((session) => (
                        <div
                            key={session.id}
                            onClick={() => onSelectHistory(session.id)}
                            className={`px-3 py-2.5 text-sm rounded-lg cursor-pointer truncate transition-colors ${currentChatId === session.id
                                ? 'bg-slate-200 text-slate-900 font-semibold'
                                : 'text-slate-600 hover:bg-slate-200'
                                }`}
                        >
                            {session.title}
                        </div>
                    ))}
                    {history.length === 0 && (
                        <div className="px-3 py-2 text-xs text-slate-400">기록이 없습니다.</div>
                    )}
                </div>
            </nav>

            {/* 하단 사용자 프로필 */}
            <div className="p-4 border-t border-slate-200 bg-slate-50">
                <button className="flex items-center gap-3 w-full p-2 hover:bg-slate-200 rounded-xl transition-colors">
                    <div className="w-9 h-9 bg-slate-300 rounded-full flex items-center justify-center overflow-hidden">
                        <User className="w-5 h-5 text-slate-600" />
                    </div>
                    <div className="flex flex-col items-start overflow-hidden">
                        <span className="font-semibold text-sm truncate">KMCU 사용자</span>
                        <span className="text-xs text-slate-500 truncate">Free Plan</span>
                    </div>
                </button>
            </div>
        </aside>
    );
};

