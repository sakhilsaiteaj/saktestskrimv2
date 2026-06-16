import React, { useRef, useEffect } from 'react';
import { MessageBubble } from './MessageBubble';
import { Message, Mood, Theme } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface Props {
  messages: Message[];
  myMood: Mood;
  theme: Theme;
  isOtherTyping: boolean;
  onLongPress?: (msg: Message) => void;
  onReactionClick?: (msg: Message) => void;
}

export function MessageList({ messages, myMood, theme, isOtherTyping, onLongPress, onReactionClick }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [messages, isOtherTyping]);

  return (
    <div 
      className="flex-1 overflow-y-auto no-scrollbar px-4 pt-4 pb-2 relative z-10"
      ref={scrollRef}
    >
      <div className="flex justify-center mb-6">
        <div className="bg-white/10 backdrop-blur-md px-3 py-1 rounded-full text-[11px] font-medium text-white/60 border border-white/5">
          Today
        </div>
      </div>

      <div className="flex flex-col">
        <AnimatePresence initial={false}>
          {messages.map((message, index) => {
            const prevMessage = messages[index - 1];
            const nextMessage = messages[index + 1];

            const isConsecutiveTop = prevMessage?.sender === message.sender;
            const isConsecutiveBottom = nextMessage?.sender === message.sender;

            return (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.2 }}
                layout="position"
              >
                <MessageBubble
                  message={message}
                  isConsecutiveTop={isConsecutiveTop}
                  isConsecutiveBottom={isConsecutiveBottom}
                  mood={message.sender === 'me' ? myMood : undefined}
                  theme={theme}
                  onLongPress={() => onLongPress?.(message)}
                  onReactionClick={() => onReactionClick?.(message)}
                />
              </motion.div>
            );
          })}

          {isOtherTyping && (
            <motion.div
              key="typing-indicator"
              initial={{ opacity: 0, scale: 0.8, x: -10 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.8, x: -10 }}
              className="flex justify-start mb-4"
              layout="position"
            >
              <div 
                className="px-4 py-3.5 rounded-[18px_18px_18px_4px] bg-white/[0.08] backdrop-blur-[10px] border border-white/[0.06] flex items-center justify-center gap-1 min-w-[60px]"
              >
                <motion.div className="w-1.5 h-1.5 rounded-full bg-white/60" animate={{ y: [0, -3, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0 }} />
                <motion.div className="w-1.5 h-1.5 rounded-full bg-white/60" animate={{ y: [0, -3, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }} />
                <motion.div className="w-1.5 h-1.5 rounded-full bg-white/60" animate={{ y: [0, -3, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0.4 }} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
