import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, Loader2, User, Bot, Sparkles, FastForward, BrainCircuit } from 'lucide-react';
import Markdown from 'react-markdown';
import { getGeminiChat } from '../services/gemini';
import { cn } from '../lib/utils';

type Message = {
  role: 'user' | 'model';
  text: string;
};

type ModelType = 'gemini-3.1-flash-lite-preview' | 'gemini-3-flash-preview' | 'gemini-3.1-pro-preview';

export function ChatAssistant({ onBack }: { onBack: () => void }) {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', text: "Hello! I'm FloraGuide. How can I help you with your plants today?" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [modelType, setModelType] = useState<ModelType>('gemini-3-flash-preview');
  const chatRef = useRef<any>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Initialize chat session
    chatRef.current = getGeminiChat(modelType);
  }, [modelType]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsLoading(true);

    try {
      const response = await chatRef.current.sendMessage({ message: userMessage });
      const botText = response.text;
      setMessages(prev => [...prev, { role: 'model', text: botText }]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { role: 'model', text: "I'm sorry, I encountered an error. Please try again." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="flex flex-col h-[calc(100vh-220px)]"
    >
      <div className="mb-6 flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-serif text-brand-olive">Chat <span className="italic underline decoration-1 underline-offset-4">Expert</span></h2>
          <p className="text-brand-olive/60 mt-1">Get instant answers for any garden query.</p>
        </div>
        <div className="flex bg-brand-olive/10 p-1 rounded-full gap-1">
          <ModelButton 
            active={modelType === 'gemini-3.1-flash-lite-preview'} 
            onClick={() => setModelType('gemini-3.1-flash-lite-preview')} 
            icon={<FastForward className="w-3 h-3" />} 
          />
          <ModelButton 
            active={modelType === 'gemini-3-flash-preview'} 
            onClick={() => setModelType('gemini-3-flash-preview')} 
            icon={<Sparkles className="w-3 h-3" />} 
          />
          <ModelButton 
            active={modelType === 'gemini-3.1-pro-preview'} 
            onClick={() => setModelType('gemini-3.1-pro-preview')} 
            icon={<BrainCircuit className="w-3 h-3" />} 
          />
        </div>
      </div>

      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto space-y-4 pr-2 no-scrollbar"
      >
        {messages.map((msg, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(
              "flex gap-3 max-w-[85%]",
              msg.role === 'user' ? "ml-auto flex-row-reverse" : "mr-auto"
            )}
          >
            <div className={cn(
              "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 botanical-shadow",
              msg.role === 'user' ? "bg-brand-olive text-brand-cream" : "bg-brand-paper text-brand-olive"
            )}>
              {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>
            <div className={cn(
              "p-4 rounded-2xl botanical-shadow",
              msg.role === 'user' ? "bg-brand-olive text-brand-cream rounded-tr-none" : "bg-brand-paper text-brand-olive rounded-tl-none"
            )}>
              <div className="markdown-body prose prose-sm max-w-none">
                <Markdown>{msg.text}</Markdown>
              </div>
            </div>
          </motion.div>
        ))}
        {isLoading && (
          <div className="flex gap-3 mr-auto max-w-[85%]">
            <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 bg-brand-paper text-brand-olive botanical-shadow">
              <Bot className="w-4 h-4" />
            </div>
            <div className="bg-brand-paper/50 p-4 rounded-2xl rounded-tl-none botanical-shadow">
              <Loader2 className="w-4 h-4 animate-spin text-brand-olive" />
            </div>
          </div>
        )}
      </div>

      <div className="mt-6 relative">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Ask anything..."
          className="w-full bg-brand-paper botanical-shadow rounded-full py-4 pl-6 pr-14 focus:outline-none focus:ring-2 focus:ring-brand-olive/20 text-brand-olive transition-all"
        />
        <button
          onClick={handleSend}
          disabled={!input.trim() || isLoading}
          className="absolute right-2 top-2 p-3 rounded-full bg-brand-olive text-brand-cream disabled:opacity-50 active:scale-90 transition-transform"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  );
}

function ModelButton({ active, onClick, icon }: { active: boolean; onClick: () => void; icon: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "p-2 rounded-full transition-all duration-300",
        active ? "bg-brand-olive text-brand-cream shadow-sm" : "text-brand-olive/40 hover:text-brand-olive/60 hover:bg-white/50"
      )}
    >
      {icon}
    </button>
  );
}
