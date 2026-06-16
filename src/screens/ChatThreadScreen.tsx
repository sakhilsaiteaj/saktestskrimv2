import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Heart, MessageCircle, Zap, Share2 } from 'lucide-react';
import { ChatBackground } from '../components/ChatBackground';
import { ChatHeader } from '../components/ChatHeader';
import { MessageList } from '../components/MessageList';
import { ChatInput } from '../components/ChatInput';
import { Message, Theme, Mood } from '../types';

import { SparkFlowDetailModal } from '../components/SparkFlowDetailModal';
import { SparkFlowMilestoneModal, BrokenSparkFlowScreen } from '../components/SparkFlowScreens';
import { getSparkFlow, updateSparkFlow, SparkFlowData } from '../lib/sparkFlowEngine';

const generateWaveform = (barCount = 40) => {
  return Array.from({ length: barCount }, () => {
    const base = 0.2 + Math.random() * 0.4;
    const spike = Math.random() > 0.8 ? Math.random() * 0.4 : 0;
    return Math.min(base + spike, 1.0);
  });
};

const MOCK_MESSAGES: Message[] = [
  { id: "1", sender: "them", text: "Hey! Did you watch that new video? 🔥", time: "10:32 AM", type: "text" },
  { id: "2", sender: "me", text: "Yes!! It was so good 😂😂", time: "10:33 AM", type: "text", status: "read" },
  { id: "3", sender: "them", time: "10:34 AM", type: "voice", duration: 24, waveform: generateWaveform() },
  { id: "v2", sender: "me", time: "10:35 AM", type: "voice", duration: 8, waveform: generateWaveform(), status: "read" },
  { id: "4", sender: "me", text: "Sending you something 👀", time: "10:35 AM", type: "text", status: "delivered" },
  { id: "v3", sender: "them", time: "10:38 AM", type: "voice", duration: 47, waveform: generateWaveform() },
  { id: "6", sender: "me", text: "HAHA this is amazing 😭🔥", time: "10:39 AM", type: "text", status: "read" }
];

export default function ChatThreadScreen() {
  const navigate = useNavigate();
  const { id: chatId } = useParams();
  
  // mock users 
  const recipientUser = { displayName: 'Priya Sharma', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200&h=200' };

  const [messages, setMessages] = useState<Message[]>(MOCK_MESSAGES);
  const [theme, setTheme] = useState<Theme>('dark');
  const [mood, setMood] = useState<Mood>('hype');
  const [isOtherTyping, setIsOtherTyping] = useState(false);

  const [replyingTo, setReplyingTo] = useState<Message | null>(null);
  const [pinnedMessage, setPinnedMessage] = useState<Message | null>(null);
  const [actionMessage, setActionMessage] = useState<Message | null>(null);
  const [reactionSheetMessage, setReactionSheetMessage] = useState<Message | null>(null);
  const [mediaViewer, setMediaViewer] = useState<any>(null);

  const [sparkFlow, setSparkFlow] = useState<SparkFlowData | null>(null);
  const [showSparkDetail, setShowSparkDetail] = useState(false);
  const [showMilestone, setShowMilestone] = useState<number | null>(null);
  const [showBrokenFlow, setShowBrokenFlow] = useState<number | null>(null);

  useEffect(() => {
    if (chatId) {
      const flow = getSparkFlow(chatId);
      // Simulate broken flow display if count logic applies (mock check for today)
      const yesterday = new Date(Date.now() - 86400000).toDateString();
      const today = new Date().toDateString();
      if (flow && flow.lastDate !== today && flow.lastDate !== yesterday && flow.count > 1 && !flow.isFrozen) {
         setShowBrokenFlow(flow.bestSparkFlow);
         // It will be reset via updateSparkFlow on next message
      } else {
         setSparkFlow(flow);
      }
    }
    
    const handleOpenMediaViewer = (e: any) => {
      setMediaViewer(e.detail);
    };
    window.addEventListener('open-media-viewer', handleOpenMediaViewer as EventListener);
    return () => {
      window.removeEventListener('open-media-viewer', handleOpenMediaViewer as EventListener);
    }
  }, []);
  
  // Calculate energy level based on messages
  const energyLevel = Math.min(messages.length / 20, 1) + 0.1; 

  const triggerSparkFlowUpdate = () => {
    if (chatId) {
      const { sparkFlow: newFlow, milestoneReached } = updateSparkFlow(chatId);
      setSparkFlow(newFlow);
      if (milestoneReached) {
         setShowMilestone(milestoneReached);
      }
    }
  };

  const handleSendMessage = (text: string, isPulsed: boolean = false) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      sender: 'me',
      text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: 'text',
      status: 'sending',
      isPulsed,
      replyTo: replyingTo ? {
        id: replyingTo.id,
        senderName: replyingTo.sender === 'me' ? 'You' : 'Priya Sharma',
        text: replyingTo.type === 'text' ? replyingTo.text : 'Attachment'
      } : undefined
    };
    
    setMessages(prev => [...prev, newMessage]);
    setReplyingTo(null);

    triggerSparkFlowUpdate();

    // Simulate sending flow
    setTimeout(() => {
      setMessages(prev => 
        prev.map(m => m.id === newMessage.id ? { ...m, status: 'sent' } : m)
      );
      
      setTimeout(() => {
        setMessages(prev => 
          prev.map(m => m.id === newMessage.id ? { ...m, status: 'delivered' } : m)
        );
      }, 1000);
    }, 800);
    
    // Simulate auto reply
    if (messages.length % 2 === 0) {
      setTimeout(() => {
        setIsOtherTyping(true);
        setTimeout(() => {
          setIsOtherTyping(false);
          const reply: Message = {
             id: Date.now().toString(),
             sender: 'them',
             type: 'text',
             text: 'I know right?! 🤯 So crazy',
             time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          };
          setMessages(prev => [...prev, reply]);
          
          // Mark mine as read
          setMessages(prev => 
            prev.map(m => m.id === newMessage.id ? { ...m, status: 'read' } : m)
          );
        }, 2000);
      }, 2000);
    }
  };

  const handleSendVoice = (duration: number, waveform: number[]) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      sender: 'me',
      type: 'voice',
      duration,
      waveform,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'sending'
    };
    
    setMessages(prev => [...prev, newMessage]);

    triggerSparkFlowUpdate();

    // Simulate sending flow
    setTimeout(() => {
      setMessages(prev => 
        prev.map(m => m.id === newMessage.id ? { ...m, status: 'sent' } : m)
      );
      
      setTimeout(() => {
        setMessages(prev => 
          prev.map(m => m.id === newMessage.id ? { ...m, status: 'delivered' } : m)
        );
      }, 1000);
    }, 800);
  };

  const handleSendGif = (gif: any) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      sender: 'me',
      type: 'gif',
      gif,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'sending'
    };
    setMessages(prev => [...prev, newMessage]);
    
    // Simulate sending flow
    setTimeout(() => {
      setMessages(prev => prev.map(m => m.id === newMessage.id ? { ...m, status: 'sent' } : m));
    }, 500);
  };

  const handleSendSticker = (sticker: any) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      sender: 'me',
      type: 'sticker',
      sticker,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'sending'
    };
    setMessages(prev => [...prev, newMessage]);
    
    // Simulate sending flow
    setTimeout(() => {
      setMessages(prev => prev.map(m => m.id === newMessage.id ? { ...m, status: 'sent' } : m));
    }, 500);
  };

  const handleSendAttachment = (type: string, data: any) => {
    const newMessageId = Date.now().toString();
    const baseMessage = {
      id: newMessageId,
      sender: 'me' as const,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'sending' as const,
      uploadProgress: 0
    };

    let appendedMessage: Message | null = null;

    if (type === 'photo') {
      appendedMessage = { ...baseMessage, type: 'photo', photo: data } as any;
    } else if (type === 'video') {
      appendedMessage = { ...baseMessage, type: 'video', video: data } as any;
    } else if (type === 'file') {
      appendedMessage = { ...baseMessage, type: 'file', file: data } as any;
    } else if (type === 'song') {
      appendedMessage = { ...baseMessage, type: 'song', song: data } as any;
      delete appendedMessage?.uploadProgress; // songs send instantly
    } else if (type === 'location') {
      appendedMessage = { ...baseMessage, type: 'location', location: data } as any;
      delete appendedMessage?.uploadProgress;
    }

    if (appendedMessage) {
      setMessages(prev => [...prev, appendedMessage!]);
      
      triggerSparkFlowUpdate();

      if (appendedMessage.uploadProgress !== undefined) {
        let progress = 0;
        const interval = setInterval(() => {
          progress += Math.random() * 15 + 5;
          if (progress >= 100) {
            clearInterval(interval);
            setMessages(prev => prev.map(m => m.id === newMessageId ? { ...m, uploadProgress: undefined, status: 'sent' } : m));
          } else {
            setMessages(prev => prev.map(m => m.id === newMessageId ? { ...m, uploadProgress: Math.min(progress, 99) } : m));
          }
        }, 200);
      } else {
        setTimeout(() => {
          setMessages(prev => prev.map(m => m.id === newMessageId ? { ...m, status: 'sent' } : m));
        }, 500);
      }
    }
  };

  const handleForwardMessage = (msg: Message) => {
    const forwardedMsg: Message = {
      ...msg,
      id: Date.now().toString(),
      sender: 'me',
      status: 'sending',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages(prev => [...prev, forwardedMsg]);
    setTimeout(() => {
      setMessages(prev => prev.map(m => m.id === forwardedMsg.id ? { ...m, status: 'sent' } : m));
    }, 500);
  };

  const handleReact = (messageId: string, emoji: string) => {
    setMessages(prev => prev.map(m => {
      if (m.id === messageId) {
        const reactions = m.reactions ? { ...m.reactions } : {};
        const isPulse = emoji === '⚡';
        const currentUsers = reactions[emoji] || [];
        // Toggle reaction
        if (currentUsers.includes('me')) {
          reactions[emoji] = currentUsers.filter(u => u !== 'me');
          if (reactions[emoji].length === 0) delete reactions[emoji];
        } else {
          reactions[emoji] = [...currentUsers, 'me'];
          if (isPulse && m.sender === 'me') {
              // Notification for self test pulse?
          }
        }
        
        return { ...m, reactions };
      }
      return m;
    }));
    setActionMessage(null);
  };

  return (
    <div className="w-full h-full flex flex-col relative z-[999] bg-black">
      <ChatBackground theme={theme} energyLevel={energyLevel} />
      
      <ChatHeader 
        name={recipientUser?.displayName || "Priya Sharma"}
        avatar={recipientUser?.avatar || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200&h=200"}
        isOnline={true}
        isTyping={isOtherTyping}
        currentMood={mood}
        currentTheme={theme}
        onThemeChange={setTheme}
        onBack={() => navigate(-1)}
        sparkFlow={sparkFlow!}
        onSparkFlowClick={() => sparkFlow && setShowSparkDetail(true)}
      />

      {sparkFlow?.atRisk && (
        <div className="absolute top-[60px] inset-x-0 z-40 px-4 pt-2">
           <div className="bg-gradient-to-r from-orange-500 to-red-500 rounded-xl p-3 flex justify-between items-center shadow-lg">
              <span className="text-white font-medium text-sm">⚠️ Your {sparkFlow.count}-day flow ends at midnight! Message now 🔥</span>
              <button className="text-white/70 hover:text-white"><Zap size={16}/></button>
           </div>
        </div>
      )}

      {pinnedMessage && (
        <div className="bg-purple-900/30 border-b border-purple-500/20 px-4 py-2 flex items-center gap-3 relative z-[50]">
           <div className="text-purple-400">📌</div>
           <div className="flex-1 overflow-hidden">
              <p className="text-white/90 text-sm font-medium truncate">"{pinnedMessage.type === 'text' ? pinnedMessage.text : 'Media Message'}"</p>
              <p className="text-white/50 text-xs">Tap to view</p>
           </div>
           <button onClick={() => setPinnedMessage(null)} className="text-white/50 hover:text-white">✕</button>
        </div>
      )}

      <MessageList 
        messages={messages}
        myMood={mood}
        theme={theme}
        isOtherTyping={isOtherTyping}
        onLongPress={(msg) => setActionMessage(msg)}
        onReactionClick={(msg) => setReactionSheetMessage(msg)}
      />

      <ChatInput 
        currentMood={mood}
        onSetMood={setMood}
        onSendMessage={handleSendMessage}
        onSendVoice={handleSendVoice}
        onSendGif={handleSendGif}
        onSendSticker={handleSendSticker}
        onSendAttachment={handleSendAttachment}
        onTyping={() => {}}
        replyingTo={replyingTo ? {
          senderName: replyingTo.sender === 'me' ? 'You' : 'Priya Sharma',
          text: replyingTo.type === 'text' ? (replyingTo.text || '') : 'Attachment'
        } : null}
        onCancelReply={() => setReplyingTo(null)}
      />

      {showSparkDetail && sparkFlow && (
        <SparkFlowDetailModal 
          chatId={chatId!}
          contactName={recipientUser?.displayName || "Priya Sharma"}
          flow={sparkFlow}
          onClose={() => setShowSparkDetail(false)}
          onUpdate={(f) => setSparkFlow(f)}
        />
      )}

      {showMilestone && (
        <SparkFlowMilestoneModal 
          milestone={showMilestone}
          contactName={recipientUser?.displayName || "Priya Sharma"}
          onDismiss={() => setShowMilestone(null)}
        />
      )}

      {showBrokenFlow && (
        <BrokenSparkFlowScreen 
          contactName={recipientUser?.displayName || "Priya Sharma"}
          bestScore={showBrokenFlow}
          onDismiss={() => {
            setShowBrokenFlow(null);
            if (chatId) {
               updateSparkFlow(chatId);
               setSparkFlow(getSparkFlow(chatId));
            }
          }}
        />
      )}

      {mediaViewer && (
        <AnimatePresence>
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[10000] bg-black/95 flex flex-col"
          >
            {/* Header */}
            <div className="flex justify-between items-center p-4 bg-gradient-to-b from-black/50 to-transparent z-10 absolute top-0 inset-x-0">
               <div className="flex items-center gap-4">
                 <button onClick={() => setMediaViewer(null)} className="text-white hover:text-white/70">
                   <span className="text-2xl leading-none">✕</span>
                 </button>
                 <span className="text-white font-medium">{mediaViewer.sender === 'me' ? 'You' : 'Priya Sharma'}</span>
               </div>
               <div className="flex items-center gap-4 text-xl">
                 <button className="text-white hover:opacity-70">⬇️</button>
                 <button className="text-white hover:opacity-70">📤</button>
               </div>
            </div>
            
            {/* Media Content */}
            <div className="flex-1 overflow-hidden relative flex items-center justify-center">
               {mediaViewer.type === 'photo' && (
                 <div 
                   className="w-full flex-1 flex items-center justify-center text-[150px] relative"
                   style={{ backgroundColor: mediaViewer.photo.color, filter: mediaViewer.photo.filter === 'Vivid' ? 'saturate(200%)' : mediaViewer.photo.filter === 'Cool' ? 'hue-rotate(90deg)' : mediaViewer.photo.filter === 'Warm' ? 'sepia(50%)' : 'none' }}
                 >
                   {mediaViewer.photo.emoji}
                 </div>
               )}
               {mediaViewer.type === 'video' && (
                 <div 
                   className="w-full flex-1 flex items-center justify-center text-[150px] relative"
                   style={{ backgroundColor: mediaViewer.video.color }}
                 >
                   {mediaViewer.video.emoji}
                   <div className="absolute inset-0 bg-black/20 flex items-center justify-center pointer-events-none">
                     <Play fill="white" size={80} className="text-white opacity-80" />
                   </div>
                 </div>
               )}
            </div>
            
            {/* Footer */}
            <div className="p-4 bg-gradient-to-t from-black/80 to-transparent absolute bottom-0 inset-x-0 text-center pointer-events-none transition-opacity">
               <span className="text-white/70 text-sm">Today, {mediaViewer.time}</span>
               {mediaViewer.type === 'photo' && mediaViewer.photo.caption && (
                 <div className="text-white mt-2 font-medium">{mediaViewer.photo.caption}</div>
               )}
            </div>
          </motion.div>
        </AnimatePresence>
      )}

      {actionMessage && (
        <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center p-4">
           {/* Backdrop */}
           <div 
             className="absolute inset-0 bg-black/40 backdrop-blur-sm" 
             onClick={() => setActionMessage(null)} 
           />
           
           {/* Floating Reaction Bar */}
           <div className="relative bottom-8 bg-white/10 backdrop-blur-xl border border-white/20 p-2 rounded-full flex gap-1 shadow-2xl">
             {['❤️', '😂', '😮', '😢', '😤', '👑', '⚡'].map(emoji => (
               <button 
                 key={emoji}
                 className={`w-10 h-10 flex items-center justify-center text-2xl hover:scale-125 transition-transform origin-bottom ${emoji === '⚡' ? 'text-yellow-400 drop-shadow-[0_0_8px_rgba(255,215,0,0.8)]' : ''}`}
                 onClick={() => handleReact(actionMessage.id, emoji)}
               >
                 {emoji}
               </button>
             ))}
           </div>
           
           {/* Action Menu */}
           <div className="relative top-4 w-64 bg-[#1A1A24]/90 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
             <button className="w-full flex items-center gap-3 px-4 py-3 text-white/90 hover:bg-white/10 transition-colors border-b border-white/5" onClick={() => { setReplyingTo(actionMessage); setActionMessage(null); }}>
               <span>↩️</span> Reply
             </button>
             <button className="w-full flex items-center gap-3 px-4 py-3 text-white/90 hover:bg-white/10 transition-colors border-b border-white/5" onClick={() => {
                if (actionMessage.type === 'voice') {
                  alert("Voice message transcript unavailable");
                }
                setActionMessage(null);
             }}>
               <span>📋</span> {actionMessage.type === 'voice' ? 'Copy transcript' : 'Copy'}
             </button>
             <button className="w-full flex items-center gap-3 px-4 py-3 text-white/90 hover:bg-white/10 transition-colors border-b border-white/5" onClick={() => { handleForwardMessage(actionMessage); setActionMessage(null); }}>
               <span>↪️</span> Forward
             </button>
             <button className="w-full flex items-center gap-3 px-4 py-3 text-white/90 hover:bg-white/10 transition-colors border-b border-white/5" onClick={() => { setPinnedMessage(actionMessage); setActionMessage(null); }}>
               <span>📌</span> Pin Message
             </button>
             {actionMessage.sender === 'me' ? (
                <button className="w-full flex items-center gap-3 px-4 py-3 text-red-500 hover:bg-white/10 transition-colors" onClick={() => { setMessages(prev => prev.filter(m => m.id !== actionMessage.id)); setActionMessage(null); }}>
                  <span>🗑️</span> Delete
                </button>
             ) : (
                <button className="w-full flex items-center gap-3 px-4 py-3 text-orange-500 hover:bg-white/10 transition-colors" onClick={() => setActionMessage(null)}>
                  <span>⚠️</span> Report
                </button>
             )}
           </div>
        </div>
      )}

      {/* Reaction Summary Sheet */}
      {reactionSheetMessage && (
        <div className="fixed inset-0 z-[9999] flex flex-col justify-end">
           <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setReactionSheetMessage(null)} />
           <div className="relative bg-[#1A1A24] border-t border-white/10 rounded-t-3xl p-4 min-h-[50vh] max-h-[80vh] flex flex-col">
              <div className="flex justify-between items-center mb-6">
                 <h2 className="text-white text-lg font-bold">Reactions</h2>
                 <button onClick={() => setReactionSheetMessage(null)} className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white/70 hover:text-white">✕</button>
              </div>
              <div className="flex gap-2 mb-6 overflow-x-auto no-scrollbar">
                 <button className="px-4 py-1.5 rounded-full bg-white/10 text-white text-sm font-medium whitespace-nowrap border border-white/5">
                   All {Object.values(reactionSheetMessage.reactions || {}).reduce((acc: number, arr) => acc + (arr as string[]).length, 0)}
                 </button>
                 {Object.entries(reactionSheetMessage.reactions || {}).map(([emoji, users]) => (
                   <button key={emoji} className={`px-4 py-1.5 rounded-full bg-white/5 hover:bg-white/10 text-white text-sm font-medium whitespace-nowrap border border-white/5 flex items-center gap-1.5 ${emoji === '⚡' ? 'text-yellow-400' : ''}`}>
                     {emoji} <span>{(users as string[]).length}</span>
                   </button>
                 ))}
              </div>
              <div className="flex flex-col gap-4 overflow-y-auto">
                 {Object.entries(reactionSheetMessage.reactions || {}).flatMap(([emoji, users]) => 
                    (users as string[]).map((userId, idx) => (
                      <div key={`${emoji}-${idx}`} className="flex items-center justify-between">
                         <div className="flex items-center gap-3">
                           <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white font-bold">
                             {userId === 'me' ? 'Y' : 'U'}
                           </div>
                           <span className="text-white font-medium">{userId === 'me' ? 'You' : 'Priya Sharma'}</span>
                         </div>
                         <span className="text-2xl">{emoji}</span>
                      </div>
                    ))
                 )}
              </div>
           </div>
        </div>
      )}
    </div>
  );
}
