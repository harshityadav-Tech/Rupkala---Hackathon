import React, { useState } from 'react';
import { Sparkles, CheckCircle2, Sliders, Maximize2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface ImageEnhanceSliderProps {
  originalUrl: string;
  enhancedUrl?: string;
  qualityScore?: number;
  recommendations?: string[];
  isProcessing?: boolean;
}

export const ImageEnhanceSlider: React.FC<ImageEnhanceSliderProps> = ({
  originalUrl,
  enhancedUrl,
  qualityScore = 95,
  recommendations = [
    'Background clutter isolated and softened',
    'Earthy tones and clay texture vibrance increased (+15%)',
    'Optimized 1:1 e-commerce ratio centered on product focal point'
  ],
  isProcessing = false
}) => {
  const { language } = useApp();
  const [sliderPos, setSliderPos] = useState(50); // 0 - 100%
  const [activeTab, setActiveTab] = useState<'slider' | 'enhanced' | 'original'>('slider');

  const displayEnhanced = enhancedUrl || originalUrl;

  return (
    <div className="w-full rounded-2xl overflow-hidden bg-white border border-[#E8DBC0] shadow-md p-3 sm:p-4">
      
      {/* Top Header & Quality Badge */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-400 to-terracotta-500 text-white flex items-center justify-center shadow-xs">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs sm:text-sm font-bold text-indigoCraft-600">
              {language === 'hi' ? 'AI स्टूडियो फोटो सुधार' : 'AI Studio Image Enhancement'}
            </h4>
            <p className="text-[10px] text-gray-500">
              {language === 'hi' ? 'बैकग्राउंड हटाया • लाइटिंग सुधारी • 1:1 सेंटरिंग' : 'Background Removed • Studio Lighting • Centered'}
            </p>
          </div>
        </div>

        {qualityScore && (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span className="text-[11px] font-bold text-emerald-700">
              {qualityScore}/100 {language === 'hi' ? 'स्कोर' : 'Score'}
            </span>
          </div>
        )}
      </div>

      {/* Main Image Comparison Frame */}
      <div className="relative w-full aspect-square max-h-80 sm:max-h-96 rounded-xl overflow-hidden bg-gray-100 border border-gray-200 select-none">
        {isProcessing ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-indigoCraft-600/90 text-white p-4 backdrop-blur-xs z-20">
            <Sparkles className="w-10 h-10 text-amber-300 animate-spin mb-3" style={{ animationDuration: '4s' }} />
            <p className="text-sm font-bold text-center">
              {language === 'hi' ? 'AI फोटो को स्टूडियो-रेडी बना रहा है...' : 'AI is enhancing photo & removing background...'}
            </p>
            <p className="text-xs text-amber-200 mt-1">
              {language === 'hi' ? 'कृपया प्रतीक्षा करें...' : 'Optimizing light, shadows and clarity...'}
            </p>
          </div>
        ) : activeTab === 'slider' ? (
          <div className="relative w-full h-full">
            {/* Enhanced Image (Base) */}
            <img
              src={displayEnhanced}
              alt="AI Enhanced"
              className="absolute inset-0 w-full h-full object-cover"
            />

            {/* Original Image (Clipped Overlay) */}
            <div
              className="absolute inset-0 overflow-hidden"
              style={{ width: `${sliderPos}%` }}
            >
              <img
                src={originalUrl}
                alt="Original"
                className="absolute inset-0 w-full h-full object-cover max-w-none"
                style={{ width: '100%', height: '100%' }}
              />
              <span className="absolute top-2 left-2 text-[10px] font-bold bg-black/60 text-white px-2 py-0.5 rounded-md backdrop-blur-xs">
                {language === 'hi' ? 'मूल फोटो (Original)' : 'Original'}
              </span>
            </div>

            <span className="absolute top-2 right-2 text-[10px] font-bold bg-terracotta-600 text-white px-2 py-0.5 rounded-md shadow-xs">
              {language === 'hi' ? 'AI सुधारी (Enhanced)' : 'AI Studio'}
            </span>

            {/* Draggable Divider Line */}
            <div
              className="absolute top-0 bottom-0 w-1 bg-white shadow-lg cursor-ew-resize flex items-center justify-center"
              style={{ left: `calc(${sliderPos}% - 2px)` }}
            >
              <div className="w-7 h-7 rounded-full bg-terracotta-500 text-white shadow-md flex items-center justify-center border-2 border-white -ml-0.5">
                <Sliders className="w-3.5 h-3.5" />
              </div>
            </div>

            {/* Range Input for seamless dragging across all browsers */}
            <input
              type="range"
              min="0"
              max="100"
              value={sliderPos}
              onChange={(e) => setSliderPos(Number(e.target.value))}
              className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-10"
              aria-label="Image comparison slider"
            />
          </div>
        ) : activeTab === 'enhanced' ? (
          <div className="relative w-full h-full">
            <img src={displayEnhanced} alt="Enhanced" className="w-full h-full object-cover" />
            <span className="absolute top-2 right-2 text-[10px] font-bold bg-terracotta-600 text-white px-2 py-0.5 rounded-md">
              AI Enhanced
            </span>
          </div>
        ) : (
          <div className="relative w-full h-full">
            <img src={originalUrl} alt="Original" className="w-full h-full object-cover" />
            <span className="absolute top-2 left-2 text-[10px] font-bold bg-black/60 text-white px-2 py-0.5 rounded-md">
              Original
            </span>
          </div>
        )}
      </div>

      {/* View Toggle Tabs */}
      <div className="flex items-center justify-center gap-2 mt-3">
        <button
          type="button"
          onClick={() => setActiveTab('slider')}
          className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'slider'
              ? 'bg-terracotta-500 text-white shadow-xs'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          {language === 'hi' ? 'तुलना स्लाइडर (Compare)' : 'Comparison Slider'}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('enhanced')}
          className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'enhanced'
              ? 'bg-terracotta-500 text-white shadow-xs'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          {language === 'hi' ? 'AI सुधारी देखें' : 'AI Enhanced'}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('original')}
          className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'original'
              ? 'bg-terracotta-500 text-white shadow-xs'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          {language === 'hi' ? 'मूल फोटो देखें' : 'Original Photo'}
        </button>
      </div>

      {/* AI Enhancements bullets */}
      {recommendations.length > 0 && (
        <div className="mt-3 p-2.5 rounded-xl bg-amber-50/70 border border-amber-200/60 text-[11px] text-amber-900 space-y-1">
          <p className="font-bold text-terracotta-800">
            {language === 'hi' ? '✨ AI द्वारा किए गए मुख्य सुधार:' : '✨ AI Optimization Highlights:'}
          </p>
          {recommendations.map((rec, idx) => (
            <div key={idx} className="flex items-start gap-1.5 text-gray-700">
              <span className="text-emerald-600 font-bold mt-0.5">✓</span>
              <span>{rec}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
