import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { Product } from '../../types';
import { Briefcase, CheckCircle2, X, Sparkles, Building2, MapPin } from 'lucide-react';

interface B2BQuoteModalProps {
  product: Product;
  onClose: () => void;
  onSuccess?: () => void;
}

export const B2BQuoteModal: React.FC<B2BQuoteModalProps> = ({ product, onClose, onSuccess }) => {
  const { language, addToast, refreshAllData } = useApp();

  const [companyName, setCompanyName] = useState('');
  const [buyerName, setBuyerName] = useState('Vikram Sourcing Group');
  const [buyerPhone, setBuyerPhone] = useState('+919820011223');
  const [buyerEmail, setBuyerEmail] = useState('procurement@vikramgroup.in');
  const [quantity, setQuantity] = useState(product.min_wholesale_qty || 25);
  const [targetBudget, setTargetBudget] = useState(product.wholesale_price);
  const [customizationNotes, setCustomizationNotes] = useState('Custom packaging and artisan authenticity certificate required for Diwali corporate gifting.');
  const [deliveryLocation, setDeliveryLocation] = useState('Mumbai, Maharashtra');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const estimatedTotal = quantity * targetBudget;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      const newLead = await api.createLead({
        product_id: product.id,
        artisan_id: product.artisan_id,
        customer_name: `${buyerName} (${companyName || 'Corporate Buyer'})`,
        customer_phone: buyerPhone,
        customer_email: buyerEmail,
        customer_location: deliveryLocation,
        quantity_requested: quantity,
        estimated_value: estimatedTotal,
        lead_type: 'B2B',
        status: 'NEW',
        notes: `B2B Wholesale Request: ${quantity} units @ ₹${targetBudget}/unit. Customization: "${customizationNotes}". Target Location: ${deliveryLocation}.`,
        source: 'B2B_PORTAL'
      });

      addToast(
        '🏢 B2B Quote Lead Created!',
        `Lead #${newLead.lead_code} generated for ₹${estimatedTotal.toLocaleString('en-IN')}. Artisan notified in real-time.`,
        'lead'
      );

      await refreshAllData();
      if (onSuccess) onSuccess();
      onClose();
    } catch (err: any) {
      addToast('B2B Quote Error', err.message, 'warning');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-[#DAC59E] overflow-hidden">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-indigoCraft-700 via-indigoCraft-800 to-amber-700 text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center text-xl shadow-xs">
              🏢
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black">
                {language === 'hi' ? 'थोक / बल्क B2B कोटेशन अनुरोध' : 'Request Wholesale / B2B Quote'}
              </h3>
              <p className="text-xs text-amber-200">
                Direct artisan workshop pricing for {product.title_en}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-gray-700 block mb-1">Company / Organization</label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="e.g. Taj Hotels / FabIndia"
                className="w-full p-2.5 rounded-xl border border-gray-300 text-xs focus:ring-1 focus:ring-indigoCraft-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="font-bold text-gray-700 block mb-1">Contact Person Name *</label>
              <input
                type="text"
                required
                value={buyerName}
                onChange={(e) => setBuyerName(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-gray-300 text-xs focus:ring-1 focus:ring-indigoCraft-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-gray-700 block mb-1">Phone Number (WhatsApp) *</label>
              <input
                type="tel"
                required
                value={buyerPhone}
                onChange={(e) => setBuyerPhone(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-gray-300 text-xs focus:ring-1 focus:ring-indigoCraft-500 focus:outline-none font-mono"
              />
            </div>

            <div>
              <label className="font-bold text-gray-700 block mb-1">Email Address</label>
              <input
                type="email"
                value={buyerEmail}
                onChange={(e) => setBuyerEmail(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-gray-300 text-xs focus:ring-1 focus:ring-indigoCraft-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200">
            <div>
              <label className="font-bold text-amber-900 block mb-1">Requested Quantity (Units)</label>
              <input
                type="number"
                min="5"
                max="5000"
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="w-full p-2 rounded-xl border border-amber-300 bg-white font-black text-sm text-indigoCraft-600 focus:outline-none"
              />
              <span className="text-[10px] text-amber-700 mt-0.5 block">MOQ: {product.min_wholesale_qty} units</span>
            </div>

            <div>
              <label className="font-bold text-amber-900 block mb-1">Target Budget (₹/unit)</label>
              <input
                type="number"
                min="50"
                value={targetBudget}
                onChange={(e) => setTargetBudget(Number(e.target.value))}
                className="w-full p-2 rounded-xl border border-amber-300 bg-white font-black text-sm text-indigoCraft-600 focus:outline-none"
              />
              <span className="text-[10px] text-amber-700 mt-0.5 block">Base wholesale: ₹{product.wholesale_price}</span>
            </div>
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-gray-200">
            <span className="font-bold text-gray-700">Estimated Total Deal Value:</span>
            <span className="text-base font-black text-emerald-600">₹{estimatedTotal.toLocaleString('en-IN')}</span>
          </div>

          <div>
            <label className="font-bold text-gray-700 block mb-1">Customization Requirements & Branding Notes</label>
            <textarea
              rows={3}
              value={customizationNotes}
              onChange={(e) => setCustomizationNotes(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-gray-300 text-xs focus:ring-1 focus:ring-indigoCraft-500 focus:outline-none leading-relaxed"
            />
          </div>

          <div>
            <label className="font-bold text-gray-700 block mb-1">Delivery City / State</label>
            <input
              type="text"
              value={deliveryLocation}
              onChange={(e) => setDeliveryLocation(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-gray-300 text-xs focus:ring-1 focus:ring-indigoCraft-500 focus:outline-none"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-indigoCraft-600 to-terracotta-500 text-white font-black text-sm shadow-md hover:opacity-95 transition-all flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Submit B2B Inquiry to Master Artisan</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
