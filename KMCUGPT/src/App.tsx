import { useState } from 'react';
import { Sidebar } from './components/sidebar';
import { ChatPage } from './pages/ChatPage';
import type { Message, ChatSession } from './types';

const App = () => {
  // --- 상태 관리 (State) ---
  // 1. 전체 채팅 기록 (Mock Data로 초기화)
  const [history, setHistory] = useState<ChatSession[]>([
    { id: '1', title: 'React 프로젝트 구조 설계', date: '2025-12-15', messages: [] },
    { id: '2', title: 'Tailwind CSS 설정 오류 해결', date: '2025-12-16', messages: [] },
    { id: '3', title: 'AI Agent UI 디자인 아이디어', date: '2025-12-17', messages: [] },
  ]);

  // 2. 현재 선택된 채팅방 ID (null이면 새 채팅)
  const [currentChatId, setCurrentChatId] = useState<string | null>(null);

  // 3. 현재 화면에 보여질 메시지들
  const [messages, setMessages] = useState<Message[]>([
    { id: 1, role: 'ai', content: '안녕하세요! 오늘은 어떤 작업을 도와드릴까요?', model: 'System' }
  ]);

  // --- 핸들러 (Handlers) ---

  // 1. 새 채팅 시작
  const handleNewChat = () => {
    setCurrentChatId(null);
    setMessages([{ id: Date.now(), role: 'ai', content: '새로운 대화를 시작합니다. 무엇을 도와드릴까요?', model: 'System' }]);
  };

  // 2. 과거 채팅 기록 선택
  const handleSelectHistory = (id: string) => {
    setCurrentChatId(id);
    const selectedSession = history.find(session => session.id === id);
    if (selectedSession) {
      // 데모용: 선택한 채팅방의 제목으로 첫 메시지 세팅 (실제 구현 시엔 저장된 메시지 로드)
      // selectedSession.messages가 비어있을 수 있으므로 데모 메시지 생성
      const displayMessages = selectedSession.messages.length > 0
        ? selectedSession.messages
        : [{ id: Date.now(), role: 'ai' as const, content: `"${selectedSession.title}" 대화 기록을 불러왔습니다. (데모)`, model: 'System' }];

      setMessages(displayMessages);
    }
  };

  // 3. 메시지 전송 (ChatPage에서 호출)
  const handleSendMessage = (text: string, model: string) => {
    // 사용자 메시지 추가
    const userMsg: Message = { id: Date.now(), role: 'user', content: text };
    setMessages(prev => [...prev, userMsg]);

    // 새 채팅인 경우 히스토리에 추가 (첫 메시지 전송 시)
    if (!currentChatId) {
      const newSessionId = Date.now().toString();
      const newSession: ChatSession = {
        id: newSessionId,
        title: text.length > 20 ? text.substring(0, 20) + '...' : text,
        date: new Date().toISOString().split('T')[0],
        messages: [userMsg] // 저장 시에는 userMsg만 일단 저장 (AI 응답은 비동기)
      };
      setHistory(prev => [newSession, ...prev]);
      setCurrentChatId(newSessionId);
    } else {
      // 기존 채팅방 업데이트 (여기서는 history state를 직접 업데이트하진 않음 - 데모 단순화)
    }

    // AI 응답 시뮬레이션
    setTimeout(() => {
      const aiMsg: Message = {
        id: Date.now() + 1,
        role: 'ai',
        content: `[${model}] 모델이 "${text}"에 대해 답변을 생성 중입니다...`,
        model: model
      };
      setMessages(prev => [...prev, aiMsg]);
    }, 1000);
  };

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
