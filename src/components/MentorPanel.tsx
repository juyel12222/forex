import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Volume2, VolumeX, MessageSquare, Sparkles, GraduationCap, Brain, UserCheck, Zap, BookOpen, Construction, Shield, FileText } from 'lucide-react';
import Markdown from 'react-markdown';
import { speakAdvice, MentorVoice } from '../services/ai';
import { cn } from '../lib/utils';

interface MentorPanelProps {
  advice: string;
  isThinking: boolean;
  onSignal?: () => void;
  onLesson?: () => void;
  onAnalysis?: () => void;
  onStrategy?: () => void;
}

export const MentorPanel: React.FC<MentorPanelProps> = ({ 
  advice, 
  isThinking,
  onSignal,
  onLesson,
  onAnalysis,
  onStrategy
}) => {
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [selectedVoice, setSelectedVoice] = useState<MentorVoice>('Zephyr');

  const voices: { name: MentorVoice, label: string }[] = [
    { name: 'Zephyr', label: 'Mentor' },
    { name: 'Puck', label: 'Fast' },
    { name: 'Kore', label: 'Pro' },
    { name: 'Charon', label: 'Deep' }
  ];

  const b64toBlob = (b64Data: string, contentType = '', sliceSize = 512) => {
    try {
      const byteCharacters = atob(b64Data);
      const byteArrays = [];
      for (let offset = 0; offset < byteCharacters.length; offset += sliceSize) {
        const slice = byteCharacters.slice(offset, offset + sliceSize);
        const byteNumbers = new Array(slice.length);
        for (let i = 0; i < slice.length; i++) byteNumbers[i] = slice.charCodeAt(i);
        const byteArray = new Uint8Array(byteNumbers);
        byteArrays.push(byteArray);
      }
      return new Blob(byteArrays, { type: contentType });
    } catch (e) {
      console.error("Base64 conversion failed:", e);
      return null;
    }
  };

  const handleSpeak = async () => {
    if (!advice || isSpeaking || isMuted) return;
    
    try {
      setIsSpeaking(true);
      const base64 = await speakAdvice(advice, selectedVoice);
      if (base64) {
        const audioBlob = b64toBlob(base64, 'audio/mpeg');
        if (!audioBlob) {
          setIsSpeaking(false);
          return;
        }
        const url = URL.createObjectURL(audioBlob);
        const audio = new Audio(url);
        setAudioUrl(url);
        audio.onended = () => {
          setIsSpeaking(false);
          URL.revokeObjectURL(url);
        };
        audio.onerror = (e) => {
          console.error("Audio element error:", e);
          setIsSpeaking(false);
          URL.revokeObjectURL(url);
        };
        audio.play().catch(e => {
          console.error("Playback error:", e);
          setIsSpeaking(false);
        });
      } else {
        setIsSpeaking(false);
      }
    } catch (error) {
      console.error("Speak error:", error);
      setIsSpeaking(false);
    }
  };

  useEffect(() => {
    if (advice && !isThinking && !isMuted) {
      handleSpeak();
    }
  }, [advice, isThinking]);

  return (
    <div className="bg-brand-surface border border-brand-border rounded-xl p-5 relative overflow-hidden botanical-shadow group">
      {/* Decorative accent */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-brand-accent/20 to-transparent" />
      
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="relative">
            <div className={cn(
              "w-2 h-2 rounded-full absolute -top-1 -right-1 z-10",
              isThinking ? "bg-amber-400 animate-pulse" : "bg-brand-accent shadow-[0_0_8px_rgba(0,255,136,0.6)]"
            )} />
            <Brain size={18} className="text-brand-text-dim" />
          </div>
          <div>
            <h3 className="text-[10px] uppercase tracking-widest font-bold text-white leading-none">AI Mentor Neural Net</h3>
            <span className="text-[9px] text-brand-text-dim font-mono uppercase tracking-tighter">Sagor Elite Beta v2.4</span>
          </div>
        </div>

        <div className="flex gap-2">
          <button 
            onClick={() => setIsMuted(!isMuted)} 
            className={cn(
               "p-2 rounded-lg border border-brand-border transition-all hover:border-brand-accent/50",
               isMuted ? "text-brand-danger bg-brand-danger/5" : "text-brand-text-dim hover:text-white"
            )}
            title={isMuted ? "Unmute" : "Mute"}
          >
            {isMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
          </button>
          
          <div className="flex bg-brand-bg border border-brand-border rounded-lg p-0.5">
            {voices.map(v => (
              <button
                key={v.name}
                onClick={() => setSelectedVoice(v.name)}
                className={cn(
                  "px-2 py-1 rounded text-[8px] font-bold tracking-wider uppercase transition-all",
                  selectedVoice === v.name ? "bg-brand-accent text-brand-bg" : "text-brand-text-dim hover:text-brand-text-main"
                )}
              >
                {v.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Terminal Area */}
      <div className="bg-brand-bg/50 border border-brand-border/50 rounded-lg p-4 min-h-[160px] relative">
        {isThinking ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
             <div className="flex gap-1.5">
                {[0, 1, 2].map(i => (
                  <motion.div
                    key={i}
                    animate={{ scale: [1, 1.5, 1], opacity: [0.3, 1, 0.3] }}
                    transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
                    className="w-1.5 h-1.5 rounded-full bg-brand-accent"
                  />
                ))}
             </div>
             <span className="text-[9px] uppercase tracking-[0.2em] text-brand-accent/60 font-bold">Analyzing Liquidity...</span>
          </div>
        ) : (
          <div className="markdown-body max-w-none text-[11px] leading-relaxed">
            {advice ? (
              <Markdown>{advice}</Markdown>
            ) : (
              <p className="text-brand-text-dim/40 italic">আসসালামু আলাইকুম! মার্কেট এনালাইসিস বা সিগন্যাল জেনারেট করে ট্রেডিং শুরু করুন।</p>
            )}
          </div>
        )}
        
        {isSpeaking && (
          <div className="absolute bottom-3 right-3 flex items-center gap-1.5 bg-brand-accent/10 border border-brand-accent/20 px-2 py-1 rounded-full">
            <motion.div animate={{ height: [4, 10, 4] }} transition={{ repeat: Infinity, duration: 0.5 }} className="w-0.5 bg-brand-accent" />
            <motion.div animate={{ height: [6, 12, 6] }} transition={{ repeat: Infinity, duration: 0.7 }} className="w-0.5 bg-brand-accent" />
            <motion.div animate={{ height: [4, 10, 4] }} transition={{ repeat: Infinity, duration: 0.6 }} className="w-0.5 bg-brand-accent" />
            <span className="text-[9px] text-brand-accent font-bold uppercase tracking-wider">Transmitting Audio</span>
          </div>
        )}
      </div>

      {/* Action Grid */}
      <div className="grid grid-cols-2 gap-2 mt-4">
        <ActionButton onClick={onAnalysis} icon={<Shield size={12} />} label="Security Analysis" />
        <ActionButton onClick={onSignal} icon={<Zap size={12} />} label="Alpha Signal" />
        <ActionButton onClick={onLesson} icon={<BookOpen size={12} />} label="Elite Academy" />
        <ActionButton onClick={onStrategy} icon={<Construction size={12} />} label="Strategy Forge" />
      </div>
    </div>
  );
};

const ActionButton = ({ onClick, icon, label }: any) => (
  <button 
    onClick={onClick}
    className="flex items-center justify-center gap-2 p-3 bg-brand-bg border border-brand-border rounded-lg text-xs font-bold uppercase tracking-widest text-brand-text-dim hover:text-brand-accent hover:border-brand-accent/50 hover:bg-brand-accent/5 transition-all group active:scale-95"
  >
    <span className="text-brand-text-dim group-hover:text-brand-accent transition-colors">{icon}</span>
    <span className="text-[9px]">{label}</span>
  </button>
);
