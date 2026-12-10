import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { Lead, LeadStatus } from '../../types';
import { 
  Briefcase, Phone, MessageSquare, CheckCircle2, 
  Clock, ArrowUpRight, Search, Filter, Sparkles, MapPin 
} from 'lucide-react';

export const ArtisanLeads: React.FC = () => {
  const { activeArtisan, language, t, addToast } = useApp();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  const loadLeads = async () => {
    if (!activeArtisan) return;
    try {
      setLoading(true);
      const data = await api.getLeads({ artisan_id: activeArtisan.id });
      setLeads(data);
    } catch (err) {
      console.error('Failed loading leads:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLeads();
  }, [activeArtisan?.id]);

  const handleStatusChange = async (leadId: string, newStatus: LeadStatus) => {
    try {
      const updated = await api.updateLeadStatus(leadId, newStatus);
      setLeads(prev => prev.map(l => l.id === leadId ? { ...l, status: newStatus } : l));
      addToast(
        language === 'hi' ? 'स्थिति अपडेट हुई' : 'Lead Status Updated',
        `Lead status changed to ${newStatus}`,
        'success'
      );
    } catch (err: any) {
      addToast('Update Error', err.message, 'warning');
    }
  };

  const openWhatsApp = (lead: Lead) => {
    const prodName = lead.product?.title_en || 'Handcrafted Product';
    const text = encodeURIComponent(
      `Namaste ${lead.customer_name}! This is ${activeArtisan?.business_name} regarding your interest in ${lead.quantity_requested} units of ${prodName} (Ref #${lead.lead_code}). How may I assist you with order confirmation and dispatch?`
    );
    window.open(`https://wa.me/${lead.customer_phone.replace(/[^0-9]/g, '')}?text=${text}`, '_blank');
  };

  const filteredLeads = leads.filter(l => {
    const matchesStatus = filterStatus === 'ALL' || l.status === filterStatus;
    const matchesSearch = !searchTerm || 
      l.customer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.lead_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.customer_phone.includes(searchTerm);
    return matchesStatus && matchesSearch;
  });

  const totalDealValue = leads.reduce((sum, l) => sum + l.estimated_value, 0);
  const convertedValue = leads.filter(l => l.status === 'CONVERTED').reduce((sum, l) => sum + l.estimated_value, 0);

  const statusColors: Record<LeadStatus, string> = {
    NEW: 'bg-blue-100 text-blue-800 border-blue-200',
    CONTACTED: 'bg-amber-100 text-amber-800 border-amber-200',
    INTERESTED: 'bg-purple-100 text-purple-800 border-purple-200',
    NEGOTIATION: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    CONVERTED: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    LOST: 'bg-gray-100 text-gray-700 border-gray-200'
  };

  return (
    <div className="space-y-4 animate-in fade-in pb-12">
      
      {/* Header & Metrics */}
      <div className="bg-white p-5 rounded-3xl border border-[#E8DBC0] shadow-xs">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-lg font-black text-indigoCraft-600">
              {t.leads_title} ({leads.length})
            </h3>
            <p className="text-xs text-gray-500">
              {language === 'hi' ? 'AI चैटबॉट और स्टोर से प्राप्त ग्राहक खरीदार पूछताछ' : 'Buyer inquiries generated automatically from AI chatbot and store discovery'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-gray-500">
              {language === 'hi' ? 'कुल पाइपलाइन मूल्य:' : 'Total Pipeline Value:'}
            </span>
            <span className="text-base font-black text-emerald-600 bg-emerald-50 px-3 py-1 rounded-xl border border-emerald-200">
              ₹{totalDealValue.toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-gray-100">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={language === 'hi' ? 'ग्राहक का नाम, फोन या लीड कोड खोजें...' : 'Search customer name, phone, or lead code...'}
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-200 text-xs focus:ring-1 focus:ring-terracotta-500 focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto">
            {['ALL', 'NEW', 'INTERESTED', 'NEGOTIATION', 'CONVERTED'].map(st => (
              <button
                key={st}
                onClick={() => setFilterStatus(st)}
                className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  filterStatus === st
                    ? 'bg-terracotta-500 text-white shadow-xs'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Leads List */}
      {loading ? (
        <div className="p-12 text-center text-gray-400">
          <p className="text-xs">Loading leads...</p>
        </div>
      ) : filteredLeads.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-dashed border-[#DAC59E] space-y-2">
          <div className="text-4xl">💼</div>
          <h4 className="text-sm font-bold text-indigoCraft-600">
            {language === 'hi' ? 'कोई लीड नहीं मिली' : 'No Leads Found'}
          </h4>
          <p className="text-xs text-gray-500">
            {language === 'hi' ? 'ग्राहक चैटबॉट में पूछताछ करते ही लीड यहाँ दिखाई देगी।' : 'When customers inquire via chatbot or storefront, leads appear here automatically.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredLeads.map(lead => (
            <div
              key={lead.id}
              className="bg-white rounded-3xl border border-[#E8DBC0] p-4 sm:p-5 shadow-2xs hover:shadow-warm-sm transition-all"
            >
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pb-3 border-b border-gray-100">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-xs font-black bg-indigoCraft-50 text-indigoCraft-800 px-2.5 py-1 rounded-xl border border-indigoCraft-200">
                    {lead.lead_code}
                  </span>
                  
                  <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${statusColors[lead.status]}`}>
                    {lead.status}
                  </span>

                  {lead.lead_type === 'B2B' ? (
                    <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                      🏢 B2B Bulk
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700">
                      👤 Direct Buyer
                    </span>
                  )}
                </div>

                <div className="text-right flex items-center gap-2">
                  <span className="text-xs text-gray-400 font-medium">Estimated Value:</span>
                  <span className="text-base font-black text-emerald-600">
                    ₹{lead.estimated_value.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              {/* Customer & Product Info */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 py-3 text-xs">
                <div>
                  <span className="text-[10px] text-gray-400 font-bold block">Customer / Buyer</span>
                  <span className="font-bold text-indigoCraft-600 text-sm block mt-0.5">
                    {lead.customer_name}
                  </span>
                  <span className="text-gray-500 font-mono text-[11px] block mt-0.5">
                    {lead.customer_phone}
                  </span>
                  {lead.customer_location && (
                    <span className="text-[10px] text-gray-400 flex items-center gap-1 mt-1">
                      <MapPin className="w-2.5 h-2.5" /> {lead.customer_location}
                    </span>
                  )}
                </div>

                <div>
                  <span className="text-[10px] text-gray-400 font-bold block">Product & Quantity</span>
                  <span className="font-bold text-gray-800 block mt-0.5 line-clamp-1">
                    {lead.product?.title_en || 'Handcrafted Product'}
                  </span>
                  <span className="text-terracotta-600 font-bold mt-0.5 block">
                    Quantity: {lead.quantity_requested} units
                  </span>
                </div>

                <div>
                  <span className="text-[10px] text-gray-400 font-bold block">Source & Inquiry Note</span>
                  <p className="text-gray-600 text-[11px] leading-relaxed mt-0.5 line-clamp-2">
                    {lead.notes || 'Inquired via AI Customer Chatbot.'}
                  </p>
                </div>
              </div>

              {/* Actions: Change Status & Contact Buyer */}
              <div className="pt-3 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold text-gray-500">
                    {t.update_status}:
                  </span>
                  <select
                    value={lead.status}
                    onChange={(e) => handleStatusChange(lead.id, e.target.value as LeadStatus)}
                    className="p-1.5 rounded-xl border border-gray-300 text-xs font-bold text-indigoCraft-600 bg-white focus:outline-none"
                  >
                    <option value="NEW">NEW</option>
                    <option value="CONTACTED">CONTACTED</option>
                    <option value="INTERESTED">INTERESTED</option>
                    <option value="NEGOTIATION">NEGOTIATION</option>
                    <option value="CONVERTED">CONVERTED (Won)</option>
                    <option value="LOST">LOST</option>
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => openWhatsApp(lead)}
                    className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-2xs transition-colors"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </button>

                  <a
                    href={`tel:${lead.customer_phone}`}
                    className="px-3.5 py-1.5 rounded-xl bg-indigoCraft-600 hover:bg-indigoCraft-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-2xs transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Call</span>
                  </a>
                </div>
              </div>

            </div>
          ))}
        </div>
      )}

    </div>
  );
};
