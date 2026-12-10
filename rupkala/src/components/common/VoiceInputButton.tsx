import React, { useState, useEffect } from 'react';
import { Mic, MicOff, Volume2, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface VoiceInputButtonProps {
  onTranscript: (transcript: string) => void;
  lang?: 'hi' | 'en';
  size?: 'lg' | 'md' | 'sm';
  label?: string;
  presetSamples?: { text: string; label: string }[];
}

export const VoiceInputButton: React.FC<VoiceInputButtonProps> = ({
  onTranscript,
  lang = 'hi',
  size = 'lg',
  label,
  presetSamples
}) => {
  const { language } = useApp();
  const [isListening, setIsListening] = useState(false);
  const [recognition, setRecognition] = useState<any>(null);
  const [interimText, setInterimText] = useState('');

  useEffect(() => {
    // Check Web Speech API support
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recog = new SpeechRecognition();
      recog.continuous = false;
      recog.interimResults = true;
      recog.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';

      recog.onresult = (event: any) => {
        let current = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          current += event.results[i][0].transcript;
        }
        setInterimText(current);
        if (event.results[0].isFinal) {
          onTranscript(current);
          setIsListening(false);
          setInterimText('');
        }
      };

      recog.onerror = (event: any) => {
        console.warn('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recog.onend = () => {
        setIsListening(false);
      };

      setRecognition(recog);
    }
  }, [lang]);

  const toggleListen = () => {
    if (isListening) {
      if (recognition) recognition.stop();
      setIsListening(false);
    } else {
      if (recognition) {
        try {
          recognition.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
          recognition.start();
          setIsListening(true);
        } catch (e) {
          console.warn('Speech start error:', e);
        }
      } else {
        // Fallback simulation if browser does not support Web Speech API
        simulateVoiceInput();
      }
    }
  };

  const simulateVoiceInput = (customText?: string) => {
    setIsListening(true);
    const sample = customText || (lang === 'hi'
      ? 'यह हाथ से बनाया हुआ टेराकोटा चाय सेट है। इसमें 6 कुल्हड़ और 1 केतली है। हमने खुर्जा की शुद्ध मिट्टी से बनाया है। 20 नग तैयार हैं।'
      : 'This is a handcrafted terracotta tea kettle set with 6 kulhad cups made in Khurja with organic river clay. 20 sets ready in workshop.');
    
    setInterimText(lang === 'hi' ? 'आवाज़ रिकॉर्ड हो रही है...' : 'Recording voice...');
    setTimeout(() => {
      setInterimText(sample);
      setTimeout(() => {
        onTranscript(sample);
        setIsListening(false);
        setInterimText('');
      }, 700);
    }, 1000);
  };

  const defaultPresets = presetSamples || [
    {
      label: '☕ Khurja Chai Kulhad Set',
      text: 'यह हाथ से बनाया हुआ शुद्ध टेराकोटा चाय सेट है। इसमें 6 कुल्हड़ और 1 केतली है। हमने खुर्जा की दोमट मिट्टी से चाक पर बनाया है। 20 नग तैयार हैं।'
    },
    {
      label: '🏺 8L Water Dispenser Matka',
      text: 'Yeh Khurja ka 8 liter ka terracotta water matka hai jisme brass ki tap lagi hai. Natural cooling karta hai. 15 pieces banaye hain.'
    },
    {
      label: '🥻 Chanderi Zari Silk Saree',
      text: 'This is an authentic handloom pure Chanderi silk saree with gold zari peacock motifs and matching blouse. Handcrafted on traditional pit loom.'
    }
  ];

  return (
    <div className="flex flex-col items-center gap-3 w-full">
      {/* Mic Button */}
      <div className="relative flex items-center justify-center">
        {isListening && (
          <div className="absolute w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-terracotta-400/30 animate-ping pointer-events-none" />
        )}

        <button
          type="button"
          onClick={toggleListen}
          className={`relative z-10 flex items-center justify-center rounded-full transition-all transform active:scale-95 shadow-xl ${
            isListening
              ? 'bg-red-600 text-white shadow-red-600/40 scale-105'
              : 'bg-gradient-to-tr from-terracotta-600 via-terracotta-500 to-amber-500 text-white hover:shadow-terracotta-500/40 hover:scale-105'
          } ${size === 'lg' ? 'w-20 h-20 sm:w-24 sm:h-24' : size === 'md' ? 'w-16 h-16' : 'w-12 h-12'}`}
        >
          {isListening ? (
            <div className="flex items-center gap-1">
              <span className="w-1.5 h-6 bg-white rounded-full sound-bar" />
              <span className="w-1.5 h-8 bg-white rounded-full sound-bar" />
              <span className="w-1.5 h-10 bg-white rounded-full sound-bar" />
              <span className="w-1.5 h-7 bg-white rounded-full sound-bar" />
              <span className="w-1.5 h-5 bg-white rounded-full sound-bar" />
            </div>
          ) : (
            <Mic className={`${size === 'lg' ? 'w-10 h-10' : size === 'md' ? 'w-7 h-7' : 'w-5 h-5'}`} />
          )}
        </button>
      </div>

      {/* Label and Listening Status */}
      <div className="text-center">
        <p className="text-sm font-bold text-indigoCraft-600">
          {isListening 
            ? (language === 'hi' ? '🎤 आपकी आवाज़ सुनी जा रही है... बोलिए' : '🎤 Listening to your voice... Speak now')
            : (label || (language === 'hi' ? 'माइक दबाकर उत्पाद के बारे में बताएं' : 'Tap mic and describe your product'))}
        </p>
        <p className="text-xs text-gray-500 mt-0.5">
          {language === 'hi' ? 'हिंदी या अंग्रेजी में खुलकर बोलें' : 'Speak naturally in Hindi or English'}
        </p>

        {interimText && (
          <div className="mt-2.5 p-3 rounded-2xl bg-amber-50 border border-amber-200 text-xs font-medium text-amber-900 max-w-md mx-auto shadow-inner animate-pulse">
            "{interimText}"
          </div>
        )}
      </div>

      {/* Quick Voice Demo Presets */}
      <div className="w-full mt-2">
        <div className="flex items-center justify-center gap-1 text-[11px] font-semibold text-terracotta-700 mb-1.5">
          <Sparkles className="w-3 h-3 text-terracotta-500" />
          <span>{language === 'hi' ? 'या तुरंत परीक्षण हेतु नमूना चुनें:' : 'Or tap a voice simulation sample:'}</span>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-1.5">
          {defaultPresets.map((preset, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => simulateVoiceInput(preset.text)}
              className="text-xs px-2.5 py-1.5 rounded-xl bg-white hover:bg-terracotta-50 border border-[#DAC59E] hover:border-terracotta-400 text-indigoCraft-600 font-medium transition-all shadow-2xs hover:scale-[1.02] active:scale-95"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
