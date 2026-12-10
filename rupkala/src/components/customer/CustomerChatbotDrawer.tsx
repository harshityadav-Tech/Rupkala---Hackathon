import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { Product, ChatbotResponseResult } from '../../types';
import { 
  MessageSquare, Send, X, Sparkles, CheckCircle2, 
  Briefcase, User, Bot, AlertCircle 
} from 'lucide-react';
import { VoiceInputButton } from '../common/VoiceInputButton';

interface Message {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  leadCreated?: ChatbotResponseResult['lead_created'];
  sources?: string[];
  timestamp: Date;
}

export const CustomerChatbotDrawer: React.FC = () => {
  const { 
    isChatbotOpen, setIsChatbotOpen, 
    chatbotContextProduct, language, addToast, refreshAllData 
  } = useApp();

  const [inputMessage, setInputMessage] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [customerName, setCustomerName] = useState('Ananya Deshmukh');
  const [customerPhone, setCustomerPhone] = useState('+919811223344');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const activeProd = chatbotContextProduct;

  useEffect(() => {
    if (isChatbotOpen && messages.length === 0) {
      const prodName = activeProd ? activeProd.title_en : 'handcrafted artisan items';
      const welcome = language === 'hi'
        ? `नमस्ते! मैं रूपकला AI ग्राहक सहायक हूँ। मैं आपको "${prodName}" के बारे में सामग्री, देखभाल, स्टॉक या थोक खरीद की जानकारी दे सकता हूँ। आप क्या जानना चाहते हैं?`
        : `Namaste! I am the Rupkala AI Customer Assistant. I can answer questions about materials, authentic craft technique, care, and stock availability for "${prodName}". How can I help you today?`;

      setMessages([
        {
          id: 'msg_welcome',
          sender: 'bot',
          text: welcome,
          timestamp: new Date()
        }
      ]);
    }
  }, [isChatbotOpen, activeProd, language]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (!isChatbotOpen) return null;

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputMessage).trim();
    if (!text) return;

    const userMsg: Message = {
      id: `user_${Date.now()}`,
      sender: 'user',
      text,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputMessage('');
    setIsTyping(true);

    try {
      const response = await api.sendCustomerChatMessage({
        message: text,
        product_id: activeProd?.id,
        artisan_id: activeProd?.artisan_id,
        customer_name: customerName,
        customer_phone: customerPhone,
        customer_session_id: 'session_web_demo_101'
      });

      const botMsg: Message = {
        id: `bot_${Date.now()}`,
        sender: 'bot',
        text: response.message,
        leadCreated: response.lead_created,
        sources: response.sources_used,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, botMsg]);

      // If lead was automatically created, trigger real-time notification & toast!
      if (response.lead_created) {
        addToast(
          '💼 New Lead Generated!',
          `Lead #${response.lead_created.lead_code} created for ${response.lead_created.quantity} units (₹${response.lead_created.estimated_value.toLocaleString('en-IN')}). Artisan notified!`,
          'lead'
        );
        refreshAllData();
      }
    } catch (err: any) {
      setMessages(prev => [
        ...prev,
        {
          id: `bot_err_${Date.now()}`,
          sender: 'bot',
          text: 'I apologize, I am temporarily unable to answer. Let me connect you directly with the artisan workshop.',
          timestamp: new Date()
        }
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const presetQuestions = [
    {
      label: '✨ What material is used?',
      text: 'What exact material and craft technique is used to make this?'
    },
    {
      label: '💼 Wholesale for 50 pieces?',
      text: 'I want to purchase 50 pieces for corporate Diwali gifting. Can I get wholesale pricing?'
    },
    {
      label: '📦 Ready stock available?',
      text: 'How many units do you have ready in stock right now?'
    },
    {
      label: '🧼 How to clean & wash?',
      text: 'What are the cleaning and care instructions for this product?'
    }
  ];

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-white shadow-2xl border-l border-[#E8DBC0] flex flex-col animate-in slide-in-from-right duration-300">
      
      {/* Header */}
      <div className="bg-gradient-to-r from-indigoCraft-700 via-indigoCraft-800 to-terracotta-700 text-white p-4 flex items-center justify-between shrink-0 shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center text-lg font-bold shadow-xs">
            🤖
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h3 className="text-sm font-black">Rupkala AI Customer Support</h3>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            </div>
            <p className="text-[11px] text-amber-200 truncate max-w-[240px]">
              {activeProd ? activeProd.title_en : 'Direct Artisan Knowledge Bot'}
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsChatbotOpen(false)}
          className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Customer Info Mini-Bar (Simulates authenticated / session buyer) */}
      <div className="px-4 py-2 bg-amber-50/70 border-b border-amber-200/60 flex items-center justify-between text-[11px] text-amber-900 shrink-0">
        <span className="font-semibold flex items-center gap-1">
          <User className="w-3 h-3 text-amber-700" />
          Buyer: {customerName} ({customerPhone})
        </span>
        <span className="text-[10px] text-gray-500">Live RAG Active</span>
      </div>

      {/* Messages List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-[#FAF5EE]/50">
        {messages.map(msg => (
          <div
            key={msg.id}
            className={`flex items-start gap-2.5 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {msg.sender === 'bot' && (
              <div className="w-7 h-7 rounded-xl bg-indigoCraft-600 text-white flex items-center justify-center text-xs font-bold shrink-0 mt-1">
                🤖
              </div>
            )}

            <div
              className={`max-w-[85%] p-3.5 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                msg.sender === 'user'
                  ? 'bg-terracotta-500 text-white rounded-tr-none shadow-xs font-medium'
                  : 'bg-white text-gray-800 border border-[#E8DBC0] rounded-tl-none shadow-xs'
              }`}
            >
              <div className="whitespace-pre-line">{msg.text}</div>

              {/* Automatic Lead Created Confirmation Box inside Chat! */}
              {msg.leadCreated && (
                <div className="mt-3 p-3 rounded-2xl bg-gradient-to-br from-indigo-900 to-indigoCraft-800 text-white border border-amber-400/40 shadow-md">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-base">💼</span>
                    <span className="text-xs font-black text-amber-300">
                      LEAD GENERATED #{msg.leadCreated.lead_code}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-1 text-[11px] text-gray-200">
                    <div>Quantity: <strong className="text-white">{msg.leadCreated.quantity} units</strong></div>
                    <div>Est. Value: <strong className="text-amber-300">₹{msg.leadCreated.estimated_value.toLocaleString('en-IN')}</strong></div>
                    <div>Type: <strong className="text-white">{msg.leadCreated.lead_type}</strong></div>
                    <div>Status: <strong className="text-emerald-400">NEW</strong></div>
                  </div>
                  <p className="text-[10px] text-gray-300 mt-2 border-t border-white/10 pt-1.5">
                    Artisan has been notified and will contact you at {msg.leadCreated.customer_phone}.
                  </p>
                </div>
              )}

              {msg.sources && msg.sources.length > 0 && (
                <div className="mt-2 text-[10px] text-gray-400 border-t border-gray-100 pt-1 flex items-center gap-1">
                  <span>Sources:</span>
                  <span className="italic">{msg.sources.join(', ')}</span>
                </div>
              )}
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="flex items-center gap-2 text-xs text-indigoCraft-600 font-bold p-3 bg-white rounded-2xl border border-gray-200 max-w-[60%]">
            <Sparkles className="w-4 h-4 animate-spin text-terracotta-500" />
            <span>AI is searching artisan catalogue...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Quick Questions Chips */}
      <div className="p-2.5 bg-white border-t border-gray-100 flex items-center gap-1.5 overflow-x-auto shrink-0">
        {presetQuestions.map((q, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(q.text)}
            className="text-[11px] font-bold px-2.5 py-1.5 rounded-xl bg-[#FAF5EE] border border-[#DAC59E] hover:border-terracotta-400 text-indigoCraft-600 whitespace-nowrap transition-colors"
          >
            {q.label}
          </button>
        ))}
      </div>

      {/* Message Input Bar */}
      <div className="p-3 bg-white border-t border-[#E8DBC0] shrink-0">
        <div className="flex items-center gap-2">
          <div className="shrink-0">
            <VoiceInputButton
              onTranscript={(transcript) => handleSendMessage(transcript)}
              lang={language}
              size="sm"
            />
          </div>

          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSendMessage();
            }}
            placeholder="Ask about this product or order in bulk..."
            className="flex-1 p-2.5 rounded-xl border border-gray-300 text-xs font-medium focus:ring-1 focus:ring-indigoCraft-500 focus:outline-none"
          />

          <button
            onClick={() => handleSendMessage()}
            disabled={!inputMessage.trim() || isTyping}
            className="p-2.5 rounded-xl bg-indigoCraft-600 hover:bg-indigoCraft-700 disabled:opacity-40 text-white transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>

    </div>
  );
};
