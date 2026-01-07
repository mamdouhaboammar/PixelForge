/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React, { useState, useEffect, useRef } from 'react';
import { ChatMessage, Language } from '../types';
import { Send, Sparkles, Bot, User, X, Zap } from 'lucide-react';
import { Button } from '../ui/components';
import { StreamingText } from './StreamingText';
import { motion } from 'framer-motion';
import { streamFromGemini } from '../utils/ai';

interface AssistantPanelProps {
  toolId: string;
  image?: string;
  settings?: any;
  analysis?: any;
  language: Language;
  onClose: () => void;
}

export const AssistantPanel: React.FC<AssistantPanelProps> = ({ toolId, image, settings, analysis, language, onClose }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: language === 'en'
        ? "Hi! I'm your PixelForge Assistant. How can I help you refine your design today?"
        : "مرحباً! أنا مساعد PixelForge الذكي. كيف يمكنني مساعدتك في تحسين تصميمك اليوم؟",
      timestamp: Date.now()
    }
  ]);
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingText, setStreamingText] = useState('');
  const [streamingMessageId, setStreamingMessageId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const isEn = language === 'en';

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, streamingText]);

  const handleSend = async (text: string = input) => {
    if (!text.trim() || isStreaming) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: text,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsStreaming(true);
    setStreamingText('');

    const aiMessageId = (Date.now() + 1).toString();
    setStreamingMessageId(aiMessageId);

    // Build context-aware system prompt
    const systemPrompt = `You are PixelForge AI Assistant, helping users with image processing tasks.
Current tool: ${toolId}
${settings ? `User settings: ${JSON.stringify(settings)}` : ''}
${analysis ? `Image analysis: ${JSON.stringify(analysis)}` : ''}
${image ? 'User has uploaded an image.' : 'No image uploaded yet.'}
Respond concisely and helpfully in ${isEn ? 'English' : 'Arabic'}.`;

    try {
      await streamFromGemini(
        text,
        {
          onToken: (token) => {
            setStreamingText(prev => prev + token);
          },
          onComplete: (fullText) => {
            const aiMsg: ChatMessage = {
              id: aiMessageId,
              role: 'assistant',
              text: fullText,
              timestamp: Date.now()
            };
            setMessages(prev => [...prev, aiMsg]);
            setIsStreaming(false);
            setStreamingText('');
            setStreamingMessageId(null);
          },
          onError: (error) => {
            console.error('[AssistantPanel] Streaming error:', error);
            const errorMsg: ChatMessage = {
              id: aiMessageId,
              role: 'system',
              text: isEn
                ? "Sorry, I couldn't process that. Please try again."
                : "عذراً، لم أتمكن من معالجة ذلك. يرجى المحاولة مرة أخرى.",
              timestamp: Date.now()
            };
            setMessages(prev => [...prev, errorMsg]);
            setIsStreaming(false);
            setStreamingText('');
            setStreamingMessageId(null);
          },
        },
        { systemPrompt }
      );
    } catch (error) {
      console.error('[AssistantPanel] Error:', error);
      setIsStreaming(false);
      setStreamingText('');
      setStreamingMessageId(null);
    }
  };

  const handleQuickAction = () => {
    const prompt = toolId === 'generate'
      ? (isEn ? "Analyze my prompt and suggest improvements." : "حلل وصفي واقترح تحسينات.")
      : (isEn ? "Analyze the image and suggest best settings." : "حلل الصورة واقترح أفضل الإعدادات.");
    handleSend(prompt);
  };

  return (
    <div className="flex flex-col h-full bg-white border-l border-gray-200 shadow-xl w-full md:w-96 rounded-l-3xl overflow-hidden">
      <div className="p-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white flex items-center justify-between shadow-md z-10">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-white/20 rounded-lg backdrop-blur-sm">
            <Bot size={20} />
          </div>
          <div>
            <h3 className="font-bold text-sm flex items-center gap-1.5">
              AI Assistant
              {isStreaming && (
                <span className="flex items-center gap-1 text-xs font-normal bg-white/20 px-2 py-0.5 rounded-full">
                  <Zap size={10} className="animate-pulse" />
                  {isEn ? 'Streaming' : 'بث مباشر'}
                </span>
              )}
            </h3>
            <p className="text-xs text-blue-100 opacity-90">{isEn ? 'Powered by Gemini' : 'مدعوم بـ Gemini'}</p>
          </div>
        </div>
        <button onClick={onClose} className="p-1 hover:bg-white/10 rounded-full transition-colors">
          <X size={20} />
        </button>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/50">
        {messages.map((msg) => (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            key={msg.id}
            className={`flex items-start gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
          >
            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${msg.role === 'user' ? 'bg-gray-200 text-gray-600' : 'bg-gradient-to-br from-blue-500 to-purple-500 text-white shadow-sm'
              }`}>
              {msg.role === 'user' ? <User size={14} /> : <Bot size={14} />}
            </div>
            <div className={`max-w-[80%] p-3 rounded-2xl text-sm leading-relaxed shadow-sm ${msg.role === 'user'
              ? 'bg-white text-gray-800 rounded-tr-none border border-gray-100'
              : msg.role === 'system'
                ? 'bg-red-50 text-red-700 rounded-tl-none border border-red-100'
                : 'bg-white text-gray-800 rounded-tl-none border border-blue-100'
              }`}>
              {msg.text}
            </div>
          </motion.div>
        ))}

        {/* Streaming Message */}
        {isStreaming && streamingText && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-start gap-2"
          >
            <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 bg-gradient-to-br from-blue-500 to-purple-500 text-white shadow-sm">
              <Bot size={14} />
            </div>
            <div className="max-w-[80%] p-3 rounded-2xl text-sm leading-relaxed shadow-sm bg-white text-gray-800 rounded-tl-none border border-blue-100">
              <StreamingText
                text={streamingText}
                isStreaming={true}
                dir={isEn ? 'ltr' : 'rtl'}
              />
            </div>
          </motion.div>
        )}

        {/* Loading indicator when waiting for first token */}
        {isStreaming && !streamingText && (
          <div className="flex items-start gap-2">
            <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 bg-gradient-to-br from-blue-500 to-purple-500 text-white shadow-sm">
              <Bot size={14} />
            </div>
            <div className="flex items-center gap-2 text-gray-400 text-xs p-3">
              <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        )}
      </div>

      <div className="p-3 bg-white border-t border-gray-100 flex gap-2 overflow-x-auto scrollbar-hide">
        <Button
          type="button"
          variant="ghost"
          className="text-xs py-1.5 px-3 h-auto whitespace-nowrap bg-blue-50 text-blue-600 hover:bg-blue-100 border-blue-100"
          onClick={handleQuickAction}
          disabled={isStreaming}
        >
          <Sparkles size={12} className="mr-1" />
          {toolId === 'generate' ? (isEn ? 'Improve Prompt' : 'حسّن النص') : (isEn ? 'Analyze Image' : 'حلل الصورة')}
        </Button>
      </div>

      <form
        onSubmit={(e) => { e.preventDefault(); handleSend(); }}
        className="p-3 bg-white border-t border-gray-200 flex gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={isEn ? "Ask me anything..." : "اسألني أي شيء..."}
          className="flex-1 bg-gray-100 border-none rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-200 outline-none transition-all"
          disabled={isStreaming}
        />
        <button
          type="submit"
          disabled={!input.trim() || isStreaming}
          className="bg-blue-600 text-white p-2.5 rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-md shadow-blue-500/20"
        >
          <Send size={18} />
        </button>
      </form>
    </div>
  );
};