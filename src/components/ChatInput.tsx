import React, { useState, useRef, useEffect } from 'react';
import { EmojiPicker } from './EmojiPicker';
import { AttachmentPicker } from './AttachmentPicker';
import { Smile, Plus, Zap, Mic, Lock, Image as ImageIcon, Video, Folder, Gamepad2, Music, MapPin, X, ArrowUp, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Mood } from '../types';

interface Props {
  currentMood: Mood;
  onSetMood: (mood: Mood) => void;
  onSendMessage: (text: string, isPulsed?: boolean) => void;
  onSendVoice: (duration: number, waveform: number[]) => void;
  onSendGif: (gif: any) => void;
  onSendSticker: (sticker: any) => void;
  onSendAttachment?: (type: string, data: any) => void;
  onTyping: (isTyping: boolean) => void;
  replyingTo?: { senderName: string; text: string } | null;
  onCancelReply?: () => void;
}

const generateWaveform = (barCount = 40) => {
  return Array.from({ length: barCount }, () => {
    const base = 0.2 + Math.random() * 0.4;
    const spike = Math.random() > 0.8 ? Math.random() * 0.4 : 0;
    return Math.min(base + spike, 1.0);
  });
};

const moodEmojis: { id: Mood; emoji: string; label: string }[] = [
  { id: 'happy', emoji: '😊', label: 'Happy' },
  { id: 'hype', emoji: '🔥', label: 'Hype' },
  { id: 'chill', emoji: '😌', label: 'Chill' },
  { id: 'sad', emoji: '😢', label: 'Sad' },
  { id: 'love', emoji: '🥰', label: 'Love' },
  { id: 'savage', emoji: '😤', label: 'Savage' },
];

const emojis = ['😀','😂','🔥','❤️','👍','🎉','🥰','😭','😤','🤔','🤝','🎭','🌍','🍕','☺️','😊','😇','🙂','🙃','😉','😌','😍','😘','😗','😙','😚','😋','😛','😝'];

export function ChatInput({ currentMood, onSetMood, onSendMessage, onSendVoice, onSendGif, onSendSticker, onSendAttachment, onTyping, replyingTo, onCancelReply }: Props) {
  const [text, setText] = useState('');
  const [showMoodMenu, setShowMoodMenu] = useState(false);
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  
  const [isRecording, setIsRecording] = useState(false);
  const [isRecordingLocked, setIsRecordingLocked] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [liveWaveform, setLiveWaveform] = useState<number[]>(Array(20).fill(0.1));
  const recordStartTime = useRef<number>(0);
  const recordInterval = useRef<any>(null);
  const waveformInterval = useRef<any>(null);
  
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const pulseTimeoutRef = useRef<any>(null);
  
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      // max 4 lines approx ~ 96px
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 96) + 'px';
    }
  }, [text]);

  const handleSend = (isPulsed = false) => {
    if (text.trim()) {
      onSendMessage(text, isPulsed);
      setText('');
      onTyping(false);
    }
  };

  const currentMoodObj = moodEmojis.find(m => m.id === currentMood);

  const startRecording = () => {
    if (text.length > 0) return;
    setIsRecording(true);
    setIsRecordingLocked(false);
    setRecordingTime(0);
    setLiveWaveform(Array(20).fill(0.1));
    recordStartTime.current = Date.now();
    recordInterval.current = setInterval(() => {
      setRecordingTime(Math.floor((Date.now() - recordStartTime.current) / 1000));
    }, 1000);
    waveformInterval.current = setInterval(() => {
      setLiveWaveform(prev => {
        const newBar = Math.random() * 0.8 + 0.2;
        return [...prev.slice(1), newBar];
      });
    }, 100);
  };

  const stopRecording = (cancel = false) => {
    if (!isRecording) return;
    setIsRecording(false);
    setIsRecordingLocked(false);
    clearInterval(recordInterval.current);
    clearInterval(waveformInterval.current);
    if (!cancel && recordingTime > 0) {
      onSendVoice(recordingTime, generateWaveform(40));
    }
    setRecordingTime(0);
  };

  const handlePulsePressStart = () => {
    pulseTimeoutRef.current = setTimeout(() => {
      handleSend(true);
    }, 600); // 600ms for long press
  };

  const handlePulsePressEnd = () => {
    if (pulseTimeoutRef.current) {
      clearTimeout(pulseTimeoutRef.current);
      // If it didn't trigger pulse, send normal
      if (text.trim()) {
        handleSend(false);
      }
    }
  };

  return (
    <div className="relative px-4 pb-6 pt-2 bg-[rgba(10,10,18,0.98)] border-t border-white/5 z-40">
      
      {/* Attachments Menu */}
      <AnimatePresence>
        {showAttachMenu && (
          <AttachmentPicker 
            onClose={() => setShowAttachMenu(false)}
            onSendPhoto={(data) => { onSendAttachment?.('photo', data); setShowAttachMenu(false); }}
            onSendVideo={(data) => { onSendAttachment?.('video', data); setShowAttachMenu(false); }}
            onSendFile={(data) => { onSendAttachment?.('file', data); setShowAttachMenu(false); }}
            onSendSong={(data) => { onSendAttachment?.('song', data); setShowAttachMenu(false); }}
            onSendLocation={(data) => { onSendAttachment?.('location', data); setShowAttachMenu(false); }}
          />
        )}
      </AnimatePresence>

      {/* Emoji Picker */}
      <AnimatePresence>
        {showEmojiPicker && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm" 
              onClick={() => setShowEmojiPicker(false)} 
            />
            <motion.div
              initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="absolute left-0 right-0 bottom-[85px] z-50 flex flex-col"
            >
              <EmojiPicker 
                 onSelectEmoji={(emoji) => {
                   setText(text + emoji);
                   onTyping(text.length + emoji.length > 0);
                 }}
                 onSelectGif={(gif) => {
                   onSendGif(gif);
                   setShowEmojiPicker(false);
                 }}
                 onSelectSticker={(sticker) => {
                   onSendSticker(sticker);
                   setShowEmojiPicker(false);
                 }}
              />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Mood Picker */}
      <AnimatePresence>
        {showMoodMenu && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setShowMoodMenu(false)} />
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.9 }}
              className="absolute left-4 bottom-full mb-2 bg-[#1A1A24] border border-white/10 rounded-2xl p-2 flex gap-2 shadow-2xl z-50 origin-bottom-left"
            >
              {moodEmojis.map(mood => (
                <button
                  key={mood.id}
                  onClick={() => {
                    onSetMood(mood.id);
                    setShowMoodMenu(false);
                  }}
                  className={`w-10 h-10 flex flex-col items-center justify-center rounded-xl transition-all ${
                    currentMood === mood.id ? 'bg-white/20 scale-110' : 'hover:bg-white/10'
                  }`}
                >
                  <span className="text-lg leading-none">{mood.emoji}</span>
                </button>
              ))}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <div className="flex flex-col gap-2 relative z-50">
        <AnimatePresence>
          {replyingTo && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}
              className="bg-white/10 backdrop-blur-md rounded-xl p-3 border-l-4 border-l-neon-purple flex flex-col relative"
            >
              <button 
                onClick={onCancelReply}
                className="absolute top-2 right-2 w-6 h-6 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/70 hover:text-white transition-colors"
               >
                 <X size={14} />
               </button>
               <span className="text-neon-purple font-semibold text-[13px] flex items-center gap-1.5 mb-1">
                 <ArrowUp size={12} className="rotate-[-45deg]" /> Replying to {replyingTo.senderName}
               </span>
               <span className="text-white/70 text-[13px] truncate pr-6">{replyingTo.text || "Voice/Media message"}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {!isRecording && (
          <div className="flex">
            <button 
              onClick={() => setShowMoodMenu(!showMoodMenu)}
              className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 border border-white/5 transition-colors text-[11px] text-white/80"
            >
              <span className="text-[14px] leading-none">{currentMoodObj?.emoji}</span>
              <span className="font-medium">{currentMoodObj?.label} Mode ▾</span>
            </button>
          </div>
        )}

        <div className="flex items-end gap-2">
          {!isRecording && (
            <button 
              onClick={() => setShowAttachMenu(!showAttachMenu)}
              className="w-10 h-10 mb-0.5 rounded-full bg-white/10 flex items-center justify-center text-white/80 hover:text-white hover:bg-white/20 transition-colors shrink-0"
            >
              <Plus size={20} />
            </button>
          )}

          {isRecording ? (
            <div className="flex-1 h-11 bg-white/10 rounded-full border border-white/10 flex items-center px-4 overflow-hidden justify-between">
              <div className="flex items-center gap-3 shrink-0">
                <motion.div 
                  animate={{ opacity: [1, 0, 1] }} 
                  transition={{ duration: 1.5, repeat: Infinity }}
                  className="w-2.5 h-2.5 rounded-full bg-red-500"
                />
                <span className="text-white font-mono text-sm max-w-[40px]">
                  {Math.floor(recordingTime / 60)}:{Math.floor(recordingTime % 60).toString().padStart(2, '0')}
                </span>
              </div>
              
              <div className="flex-1 flex items-center justify-center gap-1 px-4 h-full mx-2 overflow-hidden opacity-80 mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)">
                {liveWaveform.map((val, i) => (
                  <motion.div 
                    key={i} 
                    className="w-[3px] bg-white rounded-full shrink-0" 
                    animate={{ height: `${val * 100}%` }}
                    transition={{ type: 'tween', duration: 0.1 }}
                    style={{ minHeight: '4px', maxHeight: '60%' }}
                  />
                ))}
              </div>
              
              {!isRecordingLocked ? (
                <div className="flex items-center justify-end shrink-0" 
                     onTouchMove={(e) => {
                        const touch = e.touches[0];
                        if (touch.clientX < window.innerWidth / 2) {
                           stopRecording(true);
                        }
                        if (touch.clientY < window.innerHeight - 150) {
                           setIsRecordingLocked(true);
                        }
                     }}
                >
                  <motion.div 
                    initial={{ opacity: 0.5, x: 5 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ repeat: Infinity, duration: 1.5, repeatType: "reverse" }}
                    className="text-white/50 text-[11px] whitespace-nowrap flex items-center gap-1 cursor-ew-resize"
                  >
                     <span>← Cancel</span>
                     <Lock size={12} className="ml-2" />
                  </motion.div>
                </div>
              ) : (
                <div className="flex items-center gap-2 shrink-0">
                   <Lock size={12} className="text-white/50 mr-1" />
                  <button onClick={() => stopRecording(true)} className="p-1.5 text-red-400 hover:text-red-300 transition-colors">
                    <Trash2 size={16} />
                  </button>
                  <button onClick={() => stopRecording(false)} className="w-7 h-7 bg-[#B026FF] rounded-full text-white shadow-[0_0_10px_rgba(176,38,255,0.6)] flex items-center justify-center">
                    <ArrowUp size={14} className="stroke-[3px]" />
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex-1 bg-white/[0.06] rounded-[24px] border border-white/10 flex items-end p-1 transition-all focus-within:border-neon-purple/50 focus-within:shadow-[0_0_10px_rgba(176,38,255,0.15)]">
              <textarea 
                ref={textareaRef}
                value={text}
                onChange={(e) => {
                  setText(e.target.value);
                  onTyping(e.target.value.length > 0);
                }}
                placeholder="Message..."
                className="flex-1 bg-transparent text-white placeholder-white/35 outline-none text-[15px] resize-none py-2 px-3 self-center"
                rows={1}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
              />
              <button 
                className="p-2 mb-0.5 text-white/60 hover:text-white rounded-full hover:bg-white/10 transition-colors shrink-0"
                onClick={() => setShowEmojiPicker(!showEmojiPicker)}
              >
                <Smile size={20} />
              </button>
            </div>
          )}

          {!isRecordingLocked && (
            <button 
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                if (text.trim()) handlePulsePressStart();
                else startRecording();
              }}
              onPointerUp={(e) => {
                e.currentTarget.releasePointerCapture(e.pointerId);
                if (text.trim()) handlePulsePressEnd();
                else stopRecording(false);
              }}
              onPointerCancel={(e) => {
                if (text.trim()) handlePulsePressEnd();
                else stopRecording(true);
              }}
              onPointerMove={(e) => {
                if (isRecording && !isRecordingLocked) {
                  if (e.clientX < window.innerWidth / 2 || e.clientX < e.currentTarget.getBoundingClientRect().left - 100) {
                    stopRecording(true);
                  } else if (e.clientY < window.innerHeight - 150 || e.clientY < e.currentTarget.getBoundingClientRect().top - 80) {
                    setIsRecordingLocked(true);
                  }
                }
              }}
              className={`w-11 h-11 mb-0.5 rounded-full flex items-center justify-center transition-all shrink-0 ${
                text.trim() 
                  ? 'bg-gradient-to-br from-[#7B2FF7] to-[#B026FF] text-white shadow-[0_0_15px_rgba(176,38,255,0.4)] hover:scale-105 active:scale-95' 
                  : 'bg-white/10 text-white/80 hover:bg-white/20'
              }`}
            >
              <AnimatePresence mode="popLayout">
                {text.trim() ? (
                  <motion.div key="send" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={{ type: 'spring' }}>
                    <Zap size={20} className="fill-white drop-shadow-md" />
                  </motion.div>
                ) : (
                  <motion.div key="mic" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={{ type: 'spring' }}>
                    <Mic size={20} />
                  </motion.div>
                )}
              </AnimatePresence>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
