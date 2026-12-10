import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { Product, InventoryItem } from '../../types';
import { 
  RefreshCw, Mic, CheckCircle2, AlertTriangle, Plus, Minus, X, Sparkles 
} from 'lucide-react';
import { VoiceInputButton } from '../common/VoiceInputButton';

export const VoiceRestockModal: React.FC = () => {
  const { 
    isRestockModalOpen, setIsRestockModalOpen, 
    restockTargetProduct, activeArtisan, language, t, addToast,
    refreshAllData 
  } = useApp();

  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProdId, setSelectedProdId] = useState<string>('');
  const [currentStock, setCurrentStock] = useState<number>(0);
  const [restockQty, setRestockQty] = useState<number>(20);
  const [voiceNote, setVoiceNote] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  useEffect(() => {
    if (activeArtisan) {
      api.getProducts({ artisan_id: activeArtisan.id }).then(prods => {
        setProducts(prods);
        if (restockTargetProduct) {
          setSelectedProdId(restockTargetProduct.id);
        } else if (prods.length > 0) {
          setSelectedProdId(prods[0].id);
        }
      });
    }
  }, [activeArtisan?.id, restockTargetProduct]);

  useEffect(() => {
    if (selectedProdId) {
      api.getInventory(activeArtisan?.id).then(invList => {
        const item = invList.find(i => i.product_id === selectedProdId);
        setCurrentStock(item ? item.available_qty : 0);
      });
    }
  }, [selectedProdId, activeArtisan?.id]);

  if (!isRestockModalOpen) return null;

  const handleVoiceRestock = (transcript: string) => {
    setVoiceNote(transcript);
    const numMatch = transcript.match(/(\d+)/);
    if (numMatch) {
      const parsed = parseInt(numMatch[1], 10);
      if (parsed > 0) {
        setRestockQty(parsed);
        addToast(
          language === 'hi' ? '🎙️ रीस्टॉक मात्रा पहचानी' : '🎙️ Restock Quantity Detected',
          language === 'hi' ? `+${parsed} नग जोड़े जा रहे हैं` : `Adding +${parsed} units from voice: "${transcript}"`,
          'info'
        );
      }
    }
  };

  const handleConfirmRestock = async () => {
    if (!selectedProdId || restockQty <= 0) return;
    try {
      setIsSubmitting(true);
      const res = await api.restockProduct(
        selectedProdId,
        restockQty,
        voiceNote ? `Voice AI Restock: "${voiceNote}"` : `Manual restock +${restockQty} units`,
        voiceNote
      );

      const target = products.find(p => p.id === selectedProdId);
      const targetName = language === 'hi' ? (target?.title_hi || target?.title_en) : target?.title_en;

      addToast(
        language === 'hi' ? '✅ रीस्टॉक सफल!' : '✅ Restock Successful!',
        language === 'hi' 
          ? `+${restockQty} नग जोड़े गए। ${targetName} का नया स्टॉक: ${res.inventory.available_qty} नग।`
          : `Added +${restockQty} units. New available stock for ${targetName} is ${res.inventory.available_qty}.`,
        'success'
      );

      await refreshAllData();
      setIsRestockModalOpen(false);
    } catch (err: any) {
      addToast('Restock Error', err.message, 'warning');
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedProd = products.find(p => p.id === selectedProdId);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
      <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-[#DAC59E] overflow-hidden">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-700 to-teal-700 text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center text-xl shadow-xs">
              🔔
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black">
                {t.restock_modal_title}
              </h3>
              <p className="text-xs text-emerald-200">
                {language === 'hi' ? 'बोलकर या संख्या दर्ज करके स्टॉक बढ़ाएं' : 'Add inventory easily by voice or touch'}
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsRestockModalOpen(false)}
            className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          
          {/* Product Selector */}
          <div>
            <label className="text-xs font-bold text-gray-700 block mb-1.5">
              {language === 'hi' ? 'उत्पाद चुनें' : 'Select Craft Product'}
            </label>
            <select
              value={selectedProdId}
              onChange={(e) => setSelectedProdId(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-[#DAC59E] text-xs font-bold text-indigoCraft-600 bg-white focus:ring-1 focus:ring-emerald-500 focus:outline-none"
            >
              {products.map(p => (
                <option key={p.id} value={p.id}>
                  {language === 'hi' ? p.title_hi : p.title_en}
                </option>
              ))}
            </select>
          </div>

          {/* Current vs New Stock Preview */}
          <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200 grid grid-cols-3 text-center gap-2">
            <div>
              <span className="text-[10px] text-gray-500 font-bold block">
                {language === 'hi' ? 'वर्तमान स्टॉक' : 'Current Stock'}
              </span>
              <span className="text-lg font-black text-gray-700">{currentStock}</span>
            </div>
            <div>
              <span className="text-[10px] text-emerald-700 font-bold block">
                {language === 'hi' ? 'नया जोड़ रहे' : 'Adding Units'}
              </span>
              <span className="text-lg font-black text-emerald-600">+{restockQty}</span>
            </div>
            <div>
              <span className="text-[10px] text-indigoCraft-600 font-bold block">
                {language === 'hi' ? 'कुल नया स्टॉक' : 'New Total'}
              </span>
              <span className="text-lg font-black text-indigoCraft-600">{currentStock + restockQty}</span>
            </div>
          </div>

          {/* Voice Input Section */}
          <div className="p-4 rounded-2xl bg-[#FAF5EE] border border-[#E8DBC0] flex flex-col items-center justify-center text-center">
            <VoiceInputButton
              onTranscript={handleVoiceRestock}
              lang={language}
              size="md"
              label={language === 'hi' ? 'माइक दबाकर बोलें "20 और बना दिए"' : 'Tap mic and say "Restock 20 units"'}
              presetSamples={[
                { label: '+10 और बनाए', text: '10 aur bana diye' },
                { label: '+20 और बनाए', text: '20 piece aur bana diye' },
                { label: '+50 बल्क बैच', text: '50 units ready for wholesale' }
              ]}
            />
          </div>

          {/* Manual Quantity Stepper & Quick Increment Pills */}
          <div>
            <label className="text-xs font-bold text-gray-700 block mb-1.5">
              {language === 'hi' ? 'या हाथ से मात्रा चुनें:' : 'Or adjust quantity manually:'}
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setRestockQty(Math.max(1, restockQty - 5))}
                className="p-2.5 rounded-xl border border-gray-300 text-gray-700 hover:bg-gray-100"
              >
                <Minus className="w-4 h-4" />
              </button>

              <input
                type="number"
                min="1"
                max="1000"
                value={restockQty}
                onChange={(e) => setRestockQty(Math.max(1, parseInt(e.target.value, 10) || 1))}
                className="flex-1 p-2 rounded-xl border border-gray-300 text-center font-black text-base text-indigoCraft-600 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />

              <button
                type="button"
                onClick={() => setRestockQty(restockQty + 5)}
                className="p-2.5 rounded-xl border border-gray-300 text-gray-700 hover:bg-gray-100"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center justify-center gap-1.5 mt-2">
              {[5, 10, 20, 50, 100].map(amt => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setRestockQty(amt)}
                  className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border transition-all ${
                    restockQty === amt
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  +{amt}
                </button>
              ))}
            </div>
          </div>

          {/* Confirm Button */}
          <div className="pt-2">
            <button
              onClick={handleConfirmRestock}
              disabled={isSubmitting || restockQty <= 0}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-black text-sm shadow-md shadow-emerald-600/20 hover:opacity-95 transition-all flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Updating stock...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{t.confirm_restock} (+{restockQty} {language === 'hi' ? 'नग' : 'units'})</span>
                </>
              )}
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
