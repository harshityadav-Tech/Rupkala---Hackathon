import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { Lead, LeadStatus, LeadType } from '../../types';
import { 
  Briefcase, Search, Download, Filter, Phone, 
  Mail, MapPin, CheckCircle2, ArrowUpDown 
} from 'lucide-react';

export const AdminLeadCRM: React.FC = () => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState('ALL');

  const loadLeads = async () => {
    try {
      setLoading(true);
      const data = await api.getLeads();
      setLeads(data);
    } catch (err) {
      console.error('Failed loading admin leads:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLeads();
  }, []);

  const handleStatusChange = async (id: string, newStatus: LeadStatus) => {
    try {
      await api.updateLeadStatus(id, newStatus);
      setLeads(prev => prev.map(l => l.id === id ? { ...l, status: newStatus } : l));
    } catch (err) {
      console.error('Failed updating lead status:', err);
    }
  };

  const exportCSV = () => {
    const headers = ['Lead Code,Customer Name,Phone,Email,Product,Artisan,Qty,Est Value,Type,Status,Date\n'];
    const rows = filteredLeads.map(l => 
      `"${l.lead_code}","${l.customer_name}","${l.customer_phone}","${l.customer_email || ''}","${l.product?.title_en || ''}","${l.artisan?.business_name || ''}",${l.quantity_requested},${l.estimated_value},"${l.lead_type}","${l.status}","${l.created_at}"\n`
    );
    const blob = new Blob([...headers, ...rows], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rupkala_leads_export_${Date.now()}.csv`;
    a.click();
  };

  const filteredLeads = leads.filter(l => {
    const matchesStatus = statusFilter === 'ALL' || l.status === statusFilter;
    const matchesType = typeFilter === 'ALL' || l.lead_type === typeFilter;
    const matchesSearch = !searchTerm || 
      l.customer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.lead_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.customer_phone.includes(searchTerm) ||
      (l.artisan?.business_name && l.artisan.business_name.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesStatus && matchesType && matchesSearch;
  });

  return (
    <div className="space-y-5 animate-in fade-in">
      
      {/* Header & Controls */}
      <div className="bg-white p-5 rounded-3xl border border-[#E8DBC0] shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-black text-indigoCraft-600">
            Global Lead Management CRM
          </h3>
          <p className="text-xs text-gray-500">
            Centralized buyer inquiry tracking, B2B deal pipelines, and artisan follow-ups
          </p>
        </div>

        <button
          onClick={exportCSV}
          className="px-4 py-2.5 rounded-2xl bg-indigoCraft-600 hover:bg-indigoCraft-700 text-white font-bold text-xs flex items-center gap-2 shadow-xs transition-colors"
        >
          <Download className="w-4 h-4" />
          <span>Export CSV</span>
        </button>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by buyer name, phone, artisan, or lead code..."
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white border border-[#DAC59E] text-xs focus:ring-1 focus:ring-terracotta-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="p-2.5 rounded-2xl bg-white border border-[#DAC59E] text-xs font-bold text-indigoCraft-600 focus:outline-none cursor-pointer"
          >
            <option value="ALL">All Deal Types</option>
            <option value="B2B">🏢 B2B Bulk Only</option>
            <option value="B2C">👤 B2C Direct Only</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="p-2.5 rounded-2xl bg-white border border-[#DAC59E] text-xs font-bold text-indigoCraft-600 focus:outline-none cursor-pointer"
          >
            <option value="ALL">All Statuses</option>
            <option value="NEW">NEW</option>
            <option value="CONTACTED">CONTACTED</option>
            <option value="INTERESTED">INTERESTED</option>
            <option value="NEGOTIATION">NEGOTIATION</option>
            <option value="CONVERTED">CONVERTED</option>
            <option value="LOST">LOST</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-3xl border border-[#E8DBC0] shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF5EE] text-gray-500 font-bold border-b border-[#E8DBC0]">
              <tr>
                <th className="p-4">Lead #</th>
                <th className="p-4">Customer & Contact</th>
                <th className="p-4">Product & Artisan</th>
                <th className="p-4">Qty & Est. Value</th>
                <th className="p-4">Type</th>
                <th className="p-4">Status</th>
                <th className="p-4">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredLeads.map(lead => (
                <tr key={lead.id} className="hover:bg-amber-50/30 transition-colors">
                  <td className="p-4 font-mono font-black text-indigoCraft-600">
                    {lead.lead_code}
                  </td>
                  
                  <td className="p-4">
                    <span className="font-bold text-gray-800 block">{lead.customer_name}</span>
                    <span className="text-[11px] text-gray-500 font-mono block">{lead.customer_phone}</span>
                    {lead.customer_location && (
                      <span className="text-[10px] text-gray-400 block">{lead.customer_location}</span>
                    )}
                  </td>

                  <td className="p-4 max-w-xs">
                    <span className="font-bold text-indigoCraft-600 block line-clamp-1">
                      {lead.product?.title_en || 'Handcrafted Item'}
                    </span>
                    <span className="text-[10px] text-terracotta-600 font-semibold block">
                      Artisan: {lead.artisan?.business_name || 'Master Artisan'}
                    </span>
                  </td>

                  <td className="p-4">
                    <span className="font-black text-emerald-600 block text-sm">
                      ₹{lead.estimated_value.toLocaleString('en-IN')}
                    </span>
                    <span className="text-[10px] text-gray-400 block">
                      {lead.quantity_requested} units
                    </span>
                  </td>

                  <td className="p-4">
                    {lead.lead_type === 'B2B' ? (
                      <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                        B2B Bulk
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700">
                        B2C
                      </span>
                    )}
                  </td>

                  <td className="p-4">
                    <select
                      value={lead.status}
                      onChange={(e) => handleStatusChange(lead.id, e.target.value as LeadStatus)}
                      className="p-1 rounded-xl border border-gray-200 text-xs font-bold text-indigoCraft-600 bg-white"
                    >
                      <option value="NEW">NEW</option>
                      <option value="CONTACTED">CONTACTED</option>
                      <option value="INTERESTED">INTERESTED</option>
                      <option value="NEGOTIATION">NEGOTIATION</option>
                      <option value="CONVERTED">CONVERTED</option>
                      <option value="LOST">LOST</option>
                    </select>
                  </td>

                  <td className="p-4 text-gray-400 text-[11px]">
                    {new Date(lead.created_at).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
