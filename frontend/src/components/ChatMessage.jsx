import { motion } from 'framer-motion';
import { Bot, User } from 'lucide-react';
import { formatTime } from '../utils/helpers';

const ChatMessage = ({ role, content, timestamp }) => {
  const isUser = role === 'user';

  const formatContent = (text) => {
    if (!text) return '';
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/^- (.+)/gm, '• $1')
      .replace(/^(\d+)\. (.+)/gm, '$1. $2')
      .replace(/\n/g, '<br />');
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      <div className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-2xl ${isUser ? 'bg-gradient-to-br from-primary-500 to-primary-600' : 'bg-gradient-to-br from-primary-500 to-teal-400'}`}>
        {isUser ? <User className="h-4 w-4 text-white" /> : <Bot className="h-4 w-4 text-white" />}
      </div>
      <div className={`max-w-[80%] ${isUser ? 'items-end' : 'items-start'}`}>
        <div className={`rounded-[1.5rem] px-4 py-3 text-sm leading-relaxed shadow-soft-xs ${isUser ? 'rounded-br-lg bg-gradient-to-br from-primary-500 to-primary-600 text-white' : 'rounded-bl-lg border border-slate-200 bg-white/90 text-slate-700 dark:border-white/10 dark:bg-slate-900/80 dark:text-slate-200'}`}>
          <div dangerouslySetInnerHTML={{ __html: formatContent(content) }} />
        </div>
        {timestamp && (
          <p className={`mt-1 text-xs text-slate-400 dark:text-slate-500 ${isUser ? 'text-right' : 'text-left'}`}>{formatTime(timestamp)}</p>
        )}
      </div>
    </motion.div>
  );
};

export default ChatMessage;
