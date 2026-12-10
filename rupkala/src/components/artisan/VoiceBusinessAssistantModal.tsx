import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { 
  Mic, Sparkles, X, MessageSquare, Send, Volume2, 
  TrendingUp, AlertTriangle, Briefcase, CheckCircle2,
  CornerDownLeft, Trash2, Edit3, Type
} from 'lucide-react';
import { VoiceInputButton } from '../common/VoiceInputButton';

export const VoiceBusinessAssistantModal: React.FC = () => {
  const { 
    isVoiceAdvisorOpen, setIsVoiceAdvisorOpen, 
    activeArtisan, language, t, addToast, refreshAllData 
  } = useApp();

  const [queryText, setQueryText] = useState('');
  const [inputMode, setInputMode] = useState<'keyboard' | 'voice'>('keyboard');
  const [messages, setMessages] = useState<Array<{ sender: 'artisan' | 'ai'; text: string; action_type?: string }>>([
    {
      sender: 'ai',
      text: language === 'hi' 
        ? 'नमस्ते! मैं आपका रूपकला AI व्यापार सहायक हूँ। आप मुझसे कम स्टॉक, नई ग्राहक लीड्स, या बिक्री के बारे में टाइप करके या बोलकर पूछ सकते हैं ("20 और बना दिए")।'
        : 'Namaste! I am your Rupkala AI Business Advisor. Ask me about low stock, customer leads, sales trends, or speak to restock ("20 aur bana diye").'
    }
  ]);
  const [isProcessing, setIsProcessing] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isVoiceAdvisorOpen && inputMode === 'keyboard') {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    }
  }, [isVoiceAdvisorOpen, inputMode]);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isProcessing]);

  if (!isVoiceAdvisorOpen) return null;

  const handleAsk = async (text: string) => {
    if (!text.trim()) return;
    const userMsg = text.trim();
    setQueryText('');
    setMessages(prev => [...prev, { sender: 'artisan', text: userMsg }]);

    try {
      setIsProcessing(true);
      const res = await api.askBusinessQuery(userMsg, activeArtisan?.id);
      
      const answer = language === 'hi' ? res.answer_hi : res.answer_en;
      setMessages(prev => [...prev, { 
        sender: 'ai', 
        text: answer, 
        action_type: res.action_type 
      }]);

      if (res.action_type === 'RESTOCK_ACTION') {
        addToast(
          language === 'hi' ? '✅ स्टॉक अपडेट हुआ' : '✅ Stock Updated',
          answer,
          'success'
        );
        refreshAllData();
      }

      // Optional text-to-speech audio feedback
      if ('speechSynthesis' in window) {
        const cleanSpeech = answer.replace(/[#*`_]/g, '');
        const utter = new SpeechSynthesisUtterance(cleanSpeech);
        utter.lang = language === 'hi' ? 'hi-IN' : 'en-IN';
        window.speechSynthesis.speak(utter);
      }
    } catch (err: any) {
      setMessages(prev => [...prev, { 
        sender: 'ai', 
        text: language === 'hi' ? 'क्षमा करें, समझने में त्रुटि हुई। कृपया पुनः प्रयास करें।' : 'Sorry, could not process request. Please try again.' 
      }]);
    } finally {
      setIsProcessing(false);
    }
  };

  const insertWord = (word: string) => {
    setQueryText(prev => {
      const space = prev.length > 0 && !prev.endsWith(' ') ? ' ' : '';
      return prev + space + word;
    });
    inputRef.current?.focus();
  };

  const quickVocabulary = [
    { label: language === 'hi' ? '📦 स्टॉक' : '📦 Stock', text: language === 'hi' ? 'स्टॉक' : 'Stock' },
    { label: language === 'hi' ? '💼 लीड्स' : '💼 Leads', text: language === 'hi' ? 'लीड्स' : 'Leads' },
    { label: language === 'hi' ? '📈 बिक्री' : '📈 Sales', text: language === 'hi' ? 'बिक्री' : 'Sales' },
    { label: language === 'hi' ? '⚡ +20 रीस्टॉक' : '⚡ +20 Restock', text: language === 'hi' ? '20 और बना दिए' : 'Restock 20 units' },
    { label: language === 'hi' ? '💰 कीमत' : '💰 Pricing', text: language === 'hi' ? 'कीमत' : 'Price' },
    { label: language === 'hi' ? '⚠️ कम माल' : '⚠️ Low Stock', text: language === 'hi' ? 'कम स्टॉक' : 'Low stock' },
  ];

  const promptChips = [
    {
      label: language === 'hi' ? '⚠️ कम स्टॉक वाले उत्पाद?' : '⚠️ Low Stock Products?',
      query: 'Kaunsa product khatam hone wala hai?'
    },
    {
      label: language === 'hi' ? '📦 कुल स्टॉक और मूल्य?' : '📦 Total Stock Value?',
      query: 'Mere paas kitna stock hai?'
    },
    {
      label: language === 'hi' ? '🔥 सबसे ज्यादा बिकने वाला माल?' : '🔥 Top Selling Product?',
      query: 'Kaunsa product sabse zyada bik raha hai?'
    },
    {
      label: language === 'hi' ? '💼 नई ग्राहक लीड्स?' : '💼 Show Buyer Leads?',
      query: 'Meri nayi leads dikhao'
    },
    {
      label: language === 'hi' ? '⚡ 20 और बना दिए (रीस्टॉक)' : '⚡ Restock 20 Units',
      query: '20 aur bana diye'
    }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-[#DAC59E] overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header with Mode Badges */}
        <div className="bg-gradient-to-r from-maroon-900 via-maroon-800 to-terracotta-700 text-white p-4 sm:p-5 flex items-center justify-between shrink-0 shadow-md border-b border-antiqueGold-400/40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl overflow-hidden shadow-xs border border-antiqueGold-400/60 bg-[#FAF6F0] shrink-0">
              <img 
                src="/images/rupkala_logo.jpg" 
                alt="Rupkala Logo" 
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <h3 className="text-base font-black flex items-center gap-2 font-marcellus">
                <span>{language === 'hi' ? 'AI व्यापार सहायक' : 'Rupkala AI Advisor'}</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-antiqueGold-500/30 text-antiqueGold-200 font-bold uppercase tracking-wider border border-antiqueGold-400/30">
                  {inputMode === 'keyboard' ? (language === 'hi' ? 'कीबोर्ड' : 'Keyboard') : (language === 'hi' ? 'आवाज़' : 'Voice')}
                </span>
              </h3>
              <p className="text-[11px] text-antiqueGold-300 font-medium">
                {language === 'hi' ? 'आपकी कला • आपकी आवाज़ • आपका डिजिटल व्यापार' : 'Your Craft. Your Voice. Your Digital Business.'}
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsVoiceAdvisorOpen(false)}
            className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Switcher Tabs: Keyboard vs Voice */}
        <div className="flex items-center bg-[#FAF5EE] border-b border-[#DAC59E]/70 p-1.5 gap-1.5 shrink-0">
          <button
            onClick={() => {
              setInputMode('keyboard');
              setTimeout(() => inputRef.current?.focus(), 50);
            }}
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-bold transition-all ${
              inputMode === 'keyboard'
                ? 'bg-indigoCraft-600 text-white shadow-sm shadow-indigoCraft-600/30'
                : 'text-indigoCraft-700 hover:bg-amber-100/60'
            }`}
          >
            <span className="text-sm">⌨️</span>
            <span>{language === 'hi' ? 'कीबोर्ड से लिखें (Type)' : 'Type with Keyboard'}</span>
          </button>

          <button
            onClick={() => setInputMode('voice')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-bold transition-all ${
              inputMode === 'voice'
                ? 'bg-terracotta-500 text-white shadow-sm shadow-terracotta-500/30'
                : 'text-indigoCraft-700 hover:bg-amber-100/60'
            }`}
          >
            <Mic className="w-3.5 h-3.5" />
            <span>{language === 'hi' ? 'माइक से बोलें (Voice)' : 'Speak with Mic'}</span>
          </button>
        </div>

        {/* Chat History Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#FAF5EE]/50">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex items-start gap-2.5 ${msg.sender === 'artisan' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.sender === 'ai' && (
                <div className="w-7 h-7 rounded-xl bg-gradient-to-br from-indigoCraft-600 to-terracotta-600 text-white flex items-center justify-center text-xs font-bold shrink-0 mt-1 shadow-xs">
                  AI
                </div>
              )}

              <div
                className={`max-w-[85%] p-3.5 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                  msg.sender === 'artisan'
                    ? 'bg-gradient-to-r from-terracotta-500 to-terracotta-600 text-white rounded-tr-none shadow-md font-medium'
                    : 'bg-white text-gray-800 border border-[#E8DBC0] rounded-tl-none shadow-sm'
                }`}
              >
                <div className="whitespace-pre-line">{msg.text}</div>
              </div>
            </div>
          ))}

          {isProcessing && (
            <div className="flex items-center gap-2 text-xs text-indigoCraft-600 font-bold p-3 bg-white rounded-2xl border border-amber-200/80 max-w-[65%] shadow-xs">
              <Sparkles className="w-4 h-4 animate-spin text-terracotta-500" />
              <span>{language === 'hi' ? 'AI विश्लेषण कर रहा है...' : 'AI is analyzing workshop data...'}</span>
            </div>
          )}
          <div ref={chatBottomRef} />
        </div>

        {/* Quick Suggestion Chips */}
        <div className="px-3 py-2 bg-white/95 border-t border-amber-100 flex items-center gap-1.5 overflow-x-auto shrink-0">
          {promptChips.map((chip, idx) => (
            <button
              key={idx}
              onClick={() => handleAsk(chip.query)}
              className="text-[11px] font-bold px-2.5 py-1.5 rounded-xl bg-[#FAF5EE] border border-[#DAC59E] hover:border-terracotta-400 text-indigoCraft-600 whitespace-nowrap transition-colors shadow-2xs"
            >
              {chip.label}
            </button>
          ))}
        </div>

        {/* ========================================================= */}
        {/* INPUT CONSOLE: KEYBOARD MODE VS VOICE MODE */}
        {/* ========================================================= */}
        {inputMode === 'keyboard' ? (
          <div className="p-3.5 bg-white border-t border-[#E8DBC0] shrink-0 space-y-2">
            
            {/* Quick Word Helper Bar for Easy Typing */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              <span className="text-[10px] font-bold text-gray-400 whitespace-nowrap uppercase tracking-wider">
                {language === 'hi' ? 'त्वरित शब्द:' : 'Quick words:'}
              </span>
              {quickVocabulary.map((v, i) => (
                <button
                  key={i}
                  onClick={() => insertWord(v.text)}
                  className="text-[11px] font-semibold px-2 py-0.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200/60 whitespace-nowrap transition-colors"
                >
                  {v.label}
                </button>
              ))}
            </div>

            {/* Keyboard Typing Form */}
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <input
                  ref={inputRef}
                  type="text"
                  value={queryText}
                  onChange={(e) => setQueryText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleAsk(queryText);
                  }}
                  placeholder={
                    language === 'hi' 
                      ? 'कीबोर्ड से यहाँ लिखें... (उदा: कम स्टॉक बताओ)' 
                      : 'Type your question here... (e.g., Show low stock)'
                  }
                  className="w-full pl-3.5 pr-8 py-3 rounded-2xl border-2 border-indigoCraft-200 focus:border-indigoCraft-600 text-xs sm:text-sm font-medium focus:outline-none shadow-inner bg-[#FAF5EE]/30"
                />

                {queryText && (
                  <button
                    onClick={() => setQueryText('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1"
                    title="Clear text"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Quick Switch to Voice */}
              <button
                onClick={() => setInputMode('voice')}
                title="Switch to Voice / बोलें"
                className="p-3 rounded-2xl bg-amber-100 hover:bg-amber-200 text-amber-800 border border-amber-300 transition-all active:scale-95"
              >
                <Mic className="w-4 h-4" />
              </button>

              {/* Send Button */}
              <button
                onClick={() => handleAsk(queryText)}
                disabled={!queryText.trim()}
                className={`flex items-center gap-1.5 px-4 py-3 rounded-2xl text-white font-bold text-xs transition-all shadow-md active:scale-95 ${
                  queryText.trim()
                    ? 'bg-gradient-to-r from-indigoCraft-600 to-terracotta-500 hover:opacity-95 shadow-indigoCraft-600/30 cursor-pointer'
                    : 'bg-gray-300 opacity-60 cursor-not-allowed'
                }`}
              >
                <span>{language === 'hi' ? 'भेजें' : 'Send'}</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
            
            <div className="flex items-center justify-between text-[10px] text-gray-400 px-1">
              <span>⌨️ Press <kbd className="px-1 py-0.5 bg-gray-100 border border-gray-200 rounded font-mono">Enter ↵</kbd> to ask</span>
              <span>{queryText.length} characters</span>
            </div>
          </div>
        ) : (
          /* Voice Mode Dedicated Screen */
          <div className="p-4 bg-gradient-to-b from-amber-50/50 to-white border-t border-[#E8DBC0] shrink-0 text-center space-y-3">
            <div className="flex items-center justify-center">
              <VoiceInputButton
                onTranscript={(transcript) => {
                  handleAsk(transcript);
                }}
                lang={language}
                size="lg"
              />
            </div>
            <p className="text-xs text-indigoCraft-700 font-medium">
              {language === 'hi' ? 'माइक पर दबाकर हिंदी या अंग्रेजी में बोलें' : 'Tap microphone and speak in Hindi or English'}
            </p>
            <button
              onClick={() => {
                setInputMode('keyboard');
                setTimeout(() => inputRef.current?.focus(), 50);
              }}
              className="inline-flex items-center gap-1.5 text-xs text-terracotta-600 hover:text-terracotta-700 font-bold underline cursor-pointer"
            >
              <span>⌨️ {language === 'hi' ? 'या कीबोर्ड से लिखकर पूछें' : 'Or switch to Keyboard typing'}</span>
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
