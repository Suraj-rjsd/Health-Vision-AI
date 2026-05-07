import { motion } from 'framer-motion';
import { Bot, Send, Sparkles } from 'lucide-react';
import Card from './Card';
import ChatMessage from './ChatMessage';

const ChatWindow = ({
  messages = [],
  loading = false,
  input = '',
  onInputChange,
  onSend,
  onKeyDown,
  placeholder = 'Ask HealthVision AI about symptoms, findings, or next steps...',
  suggestions = [],
}) => {
  return (
    <Card className="flex h-full min-h-[540px] flex-col overflow-hidden p-0">
      <div className="border-b border-slate-200/70 px-6 py-5 dark:border-white/10">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-500 to-teal-400 text-white shadow-glow-blue">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">AI Clinical Assistant</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">Conversational healthcare support with context-aware answers.</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-[2rem] bg-gradient-to-br from-primary-500/10 to-teal-400/20 text-primary-500 dark:text-primary-300">
              <Sparkles className="h-9 w-9" />
            </div>
            <h3 className="text-xl font-semibold text-slate-900 dark:text-white">Start a clinical conversation</h3>
            <p className="mt-2 max-w-md text-sm leading-6 text-slate-500 dark:text-slate-400">
              Ask about symptoms, lab results, imaging findings, or follow-up guidance. The assistant keeps the thread organized like a modern AI SaaS workspace.
            </p>
            {!!suggestions.length && (
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                {suggestions.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => onInputChange(item)}
                    className="rounded-full border border-slate-200 bg-white/80 px-4 py-2 text-sm text-slate-600 transition hover:border-primary-300 hover:text-primary-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:border-primary-400"
                  >
                    {item}
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-5">
            {messages.map((message, index) => (
              <ChatMessage
                key={`${message.timestamp || index}-${index}`}
                role={message.role}
                content={message.content}
                timestamp={message.timestamp}
              />
            ))}

            {loading && (
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-500 to-teal-400 text-white">
                  <Bot className="h-5 w-5" />
                </div>
                <div className="rounded-3xl rounded-bl-lg border border-slate-200 bg-white/90 px-5 py-4 dark:border-white/10 dark:bg-slate-900/80">
                  <div className="flex gap-1.5">
                    {[0, 1, 2].map((dot) => (
                      <motion.span
                        key={dot}
                        className="h-2.5 w-2.5 rounded-full bg-primary-400"
                        animate={{ y: [0, -5, 0] }}
                        transition={{ duration: 0.7, repeat: Infinity, delay: dot * 0.12 }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="border-t border-slate-200/70 bg-white/60 p-4 backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/40">
        <div className="flex items-end gap-3 rounded-[1.75rem] border border-slate-200 bg-white/90 p-3 shadow-soft-sm dark:border-white/10 dark:bg-slate-900/90">
          <textarea
            rows={1}
            value={input}
            onChange={(event) => onInputChange(event.target.value)}
            onKeyDown={onKeyDown}
            placeholder={placeholder}
            className="max-h-40 min-h-[44px] flex-1 resize-none bg-transparent px-2 py-2 text-sm text-slate-700 outline-none placeholder:text-slate-400 dark:text-slate-100 dark:placeholder:text-slate-500"
          />
          <button
            type="button"
            onClick={onSend}
            disabled={!input.trim() || loading}
            className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary-500 text-white transition hover:bg-primary-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </div>
    </Card>
  );
};

export default ChatWindow;
