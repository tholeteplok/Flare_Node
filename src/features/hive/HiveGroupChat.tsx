import React, { useRef, useEffect } from 'react';
import { MessageSquare, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

interface HiveGroupChatProps {
  guildId: string;
  userId: string;
  messages: any[];
  onSendMessage: (text: string) => void;
  lang: 'en' | 'id';
}

export function HiveGroupChat({
  guildId,
  userId,
  messages,
  onSendMessage,
  lang,
}: HiveGroupChatProps) {
  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const input = inputRef.current;
    if (input && input.value.trim()) {
      onSendMessage(input.value.trim());
      input.value = '';
    }
  };

  return (
    <div className="flex flex-col h-full rounded-[32px] bg-white shadow-lg overflow-hidden">
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.map((msg, index) => (
          <div
            key={index}
            className={cn(
              'flex max-w-[80%] p-4 rounded-2xl',
              msg.senderId === userId
                ? 'ml-auto bg-blue-500 text-white'
                : 'mr-auto bg-gray-100 text-gray-800'
            )}
          >
            <div className="flex flex-col">
              <span className="text-xs opacity-75 mb-1">
                {msg.senderName || 'Member'}
              </span>
              <p className="text-sm leading-relaxed">{msg.text}</p>
              <span className="text-[10px] opacity-50 mt-1 text-right">
                {msg.timestamp}
              </span>
            </div>
          </div>
        ))}
        <div ref={chatEndRef} />
      </div>

      <div className="border-t border-gray-100 p-4 space-y-4">
        <form onSubmit={handleSubmit} className="flex gap-3">
          <input
            ref={inputRef}
            type="text"
            placeholder={lang === 'en' ? 'Type a message...' : 'Ketik pesan...'}
            className="flex-1 px-4 py-3 rounded-[24px] border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
          />
          <button
            type="submit"
            className="px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-[24px] transition-colors flex items-center justify-center"
          >
            <MessageSquare size={20} />
          </button>
        </form>

        <button
          onClick={() => onSendMessage('[SOS] Help needed!')}
          className="w-full py-3 flex items-center justify-center gap-2 text-red-500 hover:bg-red-50 rounded-[20px] transition-colors"
        >
          <Zap size={18} />
          <span className="text-sm font-medium">
            {lang === 'en' ? 'Send SOS to Global Hive' : 'Kirim SOS ke Hive Global'}
          </span>
        </button>
      </div>
    </div>
  );
}
