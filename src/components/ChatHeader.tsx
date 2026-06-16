import React, { useState } from 'react';
import { ArrowLeft, Video, Phone, MoreVertical, Flame } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Theme, Mood } from '../types';
import { SparkFlowData } from '../lib/sparkFlowEngine';
import { SparkFlowIcon } from './SparkFlowIcon';

interface Props {
  name: string;
  avatar: string;
  isOnline: boolean;
  isTyping: boolean;
  currentMood: Mood;
  currentTheme: Theme;
  onThemeChange: (theme: Theme) => void;
  onBack: () => void;
  sparkFlow?: SparkFlowData;
  onSparkFlowClick?: () => void;
}

const moodEmojis: Record<Mood, string> = {
  chill: '😌',
  happy: '😊',
  hype: '🔥',
  sad: '😢',
  love: '🥰',
  savage: '😤',
};

const themes: { id: Theme; label: string; emoji: string }[] = [
  { id: 'dark', label: 'Dark', emoji: '🌌' },
  { id: 'pink', label: 'Soft Pink', emoji: '🌸' },
  { id: 'forest', label: 'Forest', emoji: '🌿' },
  { id: 'ocean', label: 'Ocean', emoji: '🌊' },
  { id: 'fire', label: 'Fire', emoji: '🔥' },
  { id: 'midnight', label: 'Midnight', emoji: '🌙' },
];

export function ChatHeader({
  name,
  avatar,
  isOnline,
  isTyping,
  currentMood,
  currentTheme,
  onThemeChange,
  onBack,
  sparkFlow,
  onSparkFlowClick
}: Props) {
  const [showMenu, setShowMenu] = useState(false);

  return (
    <div className="relative z-50">
      <header className="flex items-center justify-between px-4 py-3 bg-[rgba(10,10,18,0.95)] backdrop-blur-md border-b border-white/5">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="p-2 -ml-2 rounded-full text-white/80 hover:text-white hover:bg-white/10 transition-colors">
            <ArrowLeft size={24} />
          </button>
          
          <div className="flex items-center gap-3">
            <img 
              src={avatar} 
              alt={name} 
              className="w-9 h-9 rounded-full object-cover border border-white/10"
            />
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5 ">
                <span className="font-bold text-white text-[16px] leading-tight flex items-center gap-1">
                  {name} <span className="text-sm">{moodEmojis[currentMood]}</span>
                </span>
              </div>
              <div className="text-[12px] leading-tight h-[15px]">
                {isTyping ? (
                  <span className="text-neon-purple flex items-center gap-1">
                    Typing
                    <motion.span
                      animate={{ opacity: [0, 1, 0] }}
                      transition={{ duration: 1.5, repeat: Infinity, times: [0, 0.5, 1] }}
                    >
                      ...
                    </motion.span>
                  </span>
                ) : isOnline ? (
                  <span className="text-green-400">Online now</span>
                ) : (
                  <span className="text-white/50">Last seen 2 mins ago</span>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {sparkFlow && sparkFlow.count > 0 && (
            <button onClick={onSparkFlowClick} className="bg-white/5 px-2.5 py-1 rounded-full border border-orange-500/30 hover:bg-white/10 transition-colors">
              <SparkFlowIcon flow={sparkFlow} />
            </button>
          )}
          
          <button className="p-2 rounded-full text-white/80 hover:text-white hover:bg-white/10 transition-colors">
            <Video size={20} />
          </button>
          <button className="p-2 rounded-full text-white/80 hover:text-white hover:bg-white/10 transition-colors">
            <Phone size={20} />
          </button>
          
          <div className="relative">
            <button 
              className="p-2 rounded-full text-white/80 hover:text-white hover:bg-white/10 transition-colors"
              onClick={() => setShowMenu(!showMenu)}
            >
              <MoreVertical size={20} />
            </button>
            
            <AnimatePresence>
              {showMenu && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)} />
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 10 }}
                    className="absolute right-0 top-full mt-2 w-48 bg-[#1A1A24] border border-white/10 rounded-xl shadow-2xl overflow-hidden z-50 origin-top-right"
                  >
                    <div className="px-3 py-2 text-xs font-semibold text-white/50 uppercase tracking-wider border-b border-white/5">
                      Chat Theme
                    </div>
                    {themes.map(theme => (
                      <button
                        key={theme.id}
                        className={`w-full flex items-center justify-between px-3 py-2.5 text-sm transition-colors ${
                          currentTheme === theme.id ? 'bg-white/10 text-white' : 'text-white/70 hover:bg-white/5'
                        }`}
                        onClick={() => {
                          onThemeChange(theme.id);
                          setShowMenu(false);
                        }}
                      >
                        <span className="flex items-center gap-2">
                          <span>{theme.emoji}</span>
                          <span>{theme.label}</span>
                        </span>
                        {currentTheme === theme.id && (
                          <div className="w-1.5 h-1.5 rounded-full bg-neon-blue" />
                        )}
                      </button>
                    ))}
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>
    </div>
  );
}
