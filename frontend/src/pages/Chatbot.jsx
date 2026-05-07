import { useEffect, useRef, useState } from 'react';
import { MessageSquarePlus } from 'lucide-react';
import toast from 'react-hot-toast';
import Card from '../components/Card';
import ChatWindow from '../components/ChatWindow';
import { sendMessage } from '../services/chatService';
import { generateSessionId, getApiErrorMessage } from '../utils/helpers';

const starterPrompts = [
  'Summarize chest pain red flags.',
  'What follow-up is recommended after an abnormal ECG?',
  'Explain this lab result in simpler terms.',
];

const Chatbot = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState(generateSessionId());
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    const userMessage = input.trim();
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', content: userMessage, timestamp: new Date().toISOString() }]);
    setLoading(true);

    try {
      const history = messages.map((message) => ({ role: message.role, content: message.content }));
      const data = await sendMessage(userMessage, sessionId, history);
      setMessages((prev) => [...prev, { role: 'assistant', content: data.response, timestamp: new Date().toISOString() }]);
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to get response.'));
      setMessages((prev) => [...prev, { role: 'assistant', content: 'Sorry, I encountered an error. Please try again.', timestamp: new Date().toISOString() }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }
  };

  const handleNewConversation = () => {
    setMessages([]);
    setSessionId(generateSessionId());
    toast.success('New conversation started');
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[320px,1fr]">
      <Card className="p-6">
        <p className="section-title mb-3">Workspace</p>
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">AI Chat</h1>
        <p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">
          A ChatGPT-style clinical interface with focused prompts, a fixed composer, and a streamlined workspace for faster patient support.
        </p>

        <button onClick={handleNewConversation} className="btn-primary mt-6 w-full">
          <MessageSquarePlus className="h-4 w-4" />
          New conversation
        </button>

        <div className="mt-8 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400 dark:text-slate-500">Suggested prompts</p>
          {starterPrompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => setInput(prompt)}
              className="w-full rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-left text-sm text-slate-600 transition hover:border-primary-300 hover:text-primary-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
            >
              {prompt}
            </button>
          ))}
        </div>
      </Card>

      <div className="relative">
        <ChatWindow
          messages={messages}
          loading={loading}
          input={input}
          onInputChange={setInput}
          onSend={handleSend}
          onKeyDown={handleKeyDown}
          suggestions={starterPrompts}
        />
        <div ref={bottomRef} />
      </div>
    </div>
  );
};

export default Chatbot;
