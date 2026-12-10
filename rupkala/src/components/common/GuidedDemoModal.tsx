import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  Sparkles, CheckCircle2, ArrowRight, Play, RefreshCw, 
  Smartphone, Store, ShieldCheck, X, Award, ChevronRight 
} from 'lucide-react';

export const GuidedDemoModal: React.FC = () => {
  const { 
    isGuidedDemoOpen, setIsGuidedDemoOpen, 
    setCurrentView, language, setLanguage,
    setIsProductWizardOpen, setIsVoiceAdvisorOpen,
    setIsChatbotOpen, setSelectedProductId,
    addToast
  } = useApp();

  const [currentStep, setCurrentStep] = useState(1);

  if (!isGuidedDemoOpen) return null;

  const steps = [
    {
      step: 1,
      title_en: '1. Artisan Mobile Experience',
      title_hi: '1. कारीगर मोबाइल इंटरफेस',
      desc_en: 'Open the Artisan View. Experience the warm, vernacular 6-card dashboard designed specifically for low digital literacy artisans.',
      desc_hi: 'कारीगर मोबाइल ऐप देखें। 6 बड़े टच कार्ड्स, सरल हिंदी भाषा और न्यूनतम जटिलता का अनुभव करें।',
      action_label_en: 'Go to Artisan Home',
      action_label_hi: 'कारीगर होम पर जाएं',
      onTrigger: () => {
        setCurrentView('ARTISAN_VIEW');
        setIsProductWizardOpen(false);
      }
    },
    {
      step: 2,
      title_en: '2. Take Photo → Speak → AI Does the Work',
      title_hi: '2. फोटो लें → बोलें → AI तैयार करेगा',
      desc_en: 'Launch the Product Creation Wizard. Select a photo to see real-time AI background removal & studio lighting enhancement, then tap mic to speak in Hindi.',
      desc_hi: 'नया उत्पाद विज़ार्ड खोलें। फोटो चुनें (AI बैकग्राउंड हटाएगा व लाइटिंग सुधारेगा) और माइक दबाकर हिंदी में बोलें।',
      action_label_en: 'Open Add Product Wizard',
      action_label_hi: 'विज़ार्ड शुरू करें',
      onTrigger: () => {
        setCurrentView('ARTISAN_VIEW');
        setIsProductWizardOpen(true);
      }
    },
    {
      step: 3,
      title_en: '3. AI Multilingual Catalogue & Explainable Pricing',
      title_hi: '3. बहुभाषी कैटलॉग एवं उचित मूल्य सहायक',
      desc_en: 'Review the generated English & Hindi copy, search tags, care instructions, and explainable cost-based pricing engine with wholesale margins.',
      desc_hi: 'AI द्वारा निर्मित हिंदी/अंग्रेजी विवरण, सर्च टैग्स और लागत के आधार पर तय किए गए उचित मूल्य व मुनाफे की समीक्षा करें।',
      action_label_en: 'Explore Catalogue & Pricing',
      action_label_hi: 'कैटलॉग देखें',
      onTrigger: () => {
        setCurrentView('ARTISAN_VIEW');
        setIsProductWizardOpen(true);
      }
    },
    {
      step: 4,
      title_en: '4. Customer Discovery & AI Support Chatbot',
      title_hi: '4. ग्राहक स्टोरफ्रंट एवं AI चैटबॉट',
      desc_en: 'Switch to the Customer Storefront. Open any handcrafted product and interact with the AI Chatbot powered by live RAG knowledge retrieval.',
      desc_hi: 'ग्राहक बाज़ार पर जाएं। उत्पाद खोलें और AI ग्राहक चैटबॉट से सीधे उत्पाद, सामग्री या स्टॉक के बारे में पूछें।',
      action_label_en: 'Go to Customer Storefront',
      action_label_hi: 'ग्राहक स्टोर पर जाएं',
      onTrigger: () => {
        setCurrentView('CUSTOMER_VIEW');
        setIsChatbotOpen(true);
      }
    },
    {
      step: 5,
      title_en: '5. Automated Lead Generation on Buying Intent',
      title_hi: '5. खरीदार रुचि पर स्वतः लीड निर्माण',
      desc_en: 'In customer chat, ask: "I want 50 pieces for wedding gifting". Watch the AI automatically extract deal value, create Lead #LEAD-..., and notify the artisan!',
      desc_hi: 'चैटबॉट में पूछें: "I want 50 pieces for wholesale". AI तुरंत लीड बनाएगा और कारीगर को तत्काल अलर्ट भेजेगा!',
      action_label_en: 'Simulate Bulk Lead Inquiry',
      action_label_hi: 'लीड पूछताछ टेस्ट करें',
      onTrigger: () => {
        setCurrentView('CUSTOMER_VIEW');
        setIsChatbotOpen(true);
        addToast('🤖 Customer Chatbot Active', 'Try asking "I want 50 pieces for Diwali gifting" in chat!', 'info');
      }
    },
    {
      step: 6,
      title_en: '6. Artisan Leads CRM & 1-Tap Voice Restock',
      title_hi: '6. कारीगर लीड्स CRM और बोलकर रीस्टॉक',
      desc_en: 'Switch back to Artisan view. Open Leads to view buyer inquiries, and use Voice Restock ("20 aur bana diye") to increment workshop inventory.',
      desc_hi: 'कारीगर ऐप पर लौटें। नई लीड देखें और बोलकर रीस्टॉक करें ("20 और बना दिए") जिससे स्टॉक तुरंत बढ़ जाता है।',
      action_label_en: 'View Leads & Restock',
      action_label_hi: 'लीड्स व रीस्टॉक देखें',
      onTrigger: () => {
        setCurrentView('ARTISAN_VIEW');
        setIsChatbotOpen(false);
      }
    },
    {
      step: 7,
      title_en: '7. Admin AI Control Center & Business Observability',
      title_hi: '7. एडमिन AI नियंत्रण केंद्र एवं लागत विश्लेषण',
      desc_en: 'Open Admin Hub to monitor platform-wide KPIs, Lead pipelines, dynamic subscription quotas, and real-time AI latency & ₹ INR cost tracking.',
      desc_hi: 'एडमिन हब खोलें और सभी कारीगरों, उत्पादों, लीड्स, तथा AI अनुरोधों की वास्तविक लेटेंसी व ₹ लागत ट्रैकिंग देखें।',
      action_label_en: 'Open Admin Dashboard',
      action_label_hi: 'एडमिन डैशबोर्ड खोलें',
      onTrigger: () => {
        setCurrentView('ADMIN_VIEW');
      }
    }
  ];

  const activeStepObj = steps[currentStep - 1];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-[#DAC59E] overflow-hidden">
        
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-maroon-900 via-maroon-800 to-terracotta-700 p-5 text-white flex items-center justify-between border-b border-antiqueGold-400/40">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl overflow-hidden shadow-md border border-antiqueGold-400/60 bg-[#FAF6F0] shrink-0">
              <img 
                src="/images/rupkala_logo.jpg" 
                alt="Rupkala Logo" 
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <h3 className="text-lg font-bold font-marcellus">
                {language === 'hi' ? 'रूपकला लाइव डेमो गाइड' : 'Rupkala End-to-End Guided Tour'}
              </h3>
              <p className="text-xs text-antiqueGold-300">
                {language === 'hi' ? 'आपकी कला • आपकी आवाज़ • आपका डिजिटल व्यापार' : 'Your Craft. Your Voice. Your Digital Business.'}
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsGuidedDemoOpen(false)}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Progress Pills */}
        <div className="px-5 pt-4 flex items-center justify-between gap-1 overflow-x-auto pb-2 border-b border-gray-100">
          {steps.map((s, idx) => (
            <button
              key={s.step}
              onClick={() => {
                setCurrentStep(s.step);
                s.onTrigger();
              }}
              className={`flex-1 min-w-[32px] py-1.5 px-2 rounded-xl text-xs font-bold transition-all text-center ${
                currentStep === s.step
                  ? 'bg-terracotta-500 text-white shadow-xs'
                  : currentStep > s.step
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
              }`}
            >
              {currentStep > s.step ? '✓' : s.step}
            </button>
          ))}
        </div>

        {/* Active Step Content */}
        <div className="p-6">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-terracotta-100 text-terracotta-800">
              {language === 'hi' ? `चरण ${activeStepObj.step} / ${steps.length}` : `Step ${activeStepObj.step} of ${steps.length}`}
            </span>
            <span className="text-xs text-gray-400">•</span>
            <span className="text-xs font-semibold text-gray-500">
              {activeStepObj.step <= 3 ? 'Artisan Journey' : activeStepObj.step <= 5 ? 'Customer & RAG' : 'Admin & Business'}
            </span>
          </div>

          <h4 className="text-lg font-black text-indigoCraft-600 mb-2">
            {language === 'hi' ? activeStepObj.title_hi : activeStepObj.title_en}
          </h4>

          <p className="text-sm text-gray-600 leading-relaxed mb-6">
            {language === 'hi' ? activeStepObj.desc_hi : activeStepObj.desc_en}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-gray-100">
            <button
              onClick={() => {
                activeStepObj.onTrigger();
                addToast('Tour Action Executed', language === 'hi' ? activeStepObj.title_hi : activeStepObj.title_en, 'success');
              }}
              className="w-full sm:w-auto px-5 py-2.5 rounded-2xl bg-gradient-to-r from-amber-500 to-terracotta-500 text-white font-bold text-xs sm:text-sm shadow-md hover:opacity-95 transition-all flex items-center justify-center gap-2"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>{language === 'hi' ? activeStepObj.action_label_hi : activeStepObj.action_label_en}</span>
            </button>

            <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
              {currentStep > 1 && (
                <button
                  onClick={() => {
                    const prev = currentStep - 1;
                    setCurrentStep(prev);
                    steps[prev - 1].onTrigger();
                  }}
                  className="px-4 py-2 rounded-xl border border-gray-300 text-xs font-bold text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  {language === 'hi' ? 'पिछला' : 'Previous'}
                </button>
              )}

              {currentStep < steps.length ? (
                <button
                  onClick={() => {
                    const next = currentStep + 1;
                    setCurrentStep(next);
                    steps[next - 1].onTrigger();
                  }}
                  className="px-5 py-2 rounded-xl bg-indigoCraft-600 text-white text-xs font-bold hover:bg-indigoCraft-700 transition-colors flex items-center gap-1.5"
                >
                  <span>{language === 'hi' ? 'अगला चरण' : 'Next Step'}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  onClick={() => setIsGuidedDemoOpen(false)}
                  className="px-5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition-colors flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{language === 'hi' ? 'डेमो समाप्त करें' : 'Finish Tour'}</span>
                </button>
              )}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
