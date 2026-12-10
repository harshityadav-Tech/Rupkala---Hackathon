import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { Product, ModerationStatus } from '../../types';
import { Package, Search, CheckCircle2, AlertTriangle, XCircle, Sparkles } from 'lucide-react';

export const AdminProducts: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const loadProducts = async () => {
    try {
      setLoading(true);
      const data = await api.getProducts();
      setProducts(data);
    } catch (err) {
      console.error('Failed loading admin products:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleModerationChange = async (id: string, newStatus: ModerationStatus) => {
    try {
      await api.updateProduct(id, { moderation_status: newStatus });
      setProducts(prev => prev.map(p => p.id === id ? { ...p, moderation_status: newStatus } : p));
    } catch (err) {
      console.error('Failed updating product moderation:', err);
    }
  };

  const filtered = products.filter(p => {
    const matchesStatus = statusFilter === 'ALL' || p.moderation_status === statusFilter;
    const matchesSearch = !searchTerm ||
      p.title_en.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.title_hi.includes(searchTerm) ||
      p.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.origin.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-5 animate-in fade-in">
      
      {/* Header */}
      <div className="bg-white p-5 rounded-3xl border border-[#E8DBC0] shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-black text-indigoCraft-600">
            Product Moderation & Catalog Management ({products.length})
          </h3>
          <p className="text-xs text-gray-500">
            Review AI-generated listings, quality scores, and approve storefront publishing
          </p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search product or craft..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#DAC59E] text-xs focus:ring-1 focus:ring-terracotta-500 focus:outline-none"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="p-2 rounded-xl border border-[#DAC59E] text-xs font-bold text-indigoCraft-600 bg-white"
          >
            <option value="ALL">All Moderation</option>
            <option value="APPROVED">Approved</option>
            <option value="PENDING">Pending Review</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-3xl border border-[#E8DBC0] shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF5EE] text-gray-500 font-bold border-b border-[#E8DBC0]">
              <tr>
                <th className="p-4">Product & Craft</th>
                <th className="p-4">Category & Origin</th>
                <th className="p-4">Retail / Wholesale</th>
                <th className="p-4">AI Score</th>
                <th className="p-4">Moderation</th>
                <th className="p-4">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map(prod => (
                <tr key={prod.id} className="hover:bg-amber-50/20 transition-colors">
                  <td className="p-4 flex items-center gap-3">
                    <img
                      src={prod.enhanced_image_url || prod.primary_image_url}
                      alt={prod.title_en}
                      className="w-12 h-12 rounded-xl object-cover border border-gray-200"
                    />
                    <div>
                      <span className="font-bold text-indigoCraft-600 block line-clamp-1">
                        {prod.title_en}
                      </span>
                      <span className="text-[10px] text-gray-400 block font-devanagari">
                        {prod.title_hi}
                      </span>
                    </div>
                  </td>

                  <td className="p-4">
                    <span className="font-bold text-gray-700 block">{prod.category}</span>
                    <span className="text-[11px] text-gray-400 block">{prod.origin}</span>
                  </td>

                  <td className="p-4">
                    <span className="font-black text-indigoCraft-600 block">₹{prod.final_price}</span>
                    <span className="text-[10px] text-amber-700 block">B2B: ₹{prod.wholesale_price}</span>
                  </td>

                  <td className="p-4">
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold text-[10px] border border-emerald-200">
                      {prod.image_quality_score || 95}/100
                    </span>
                  </td>

                  <td className="p-4">
                    <select
                      value={prod.moderation_status}
                      onChange={(e) => handleModerationChange(prod.id, e.target.value as ModerationStatus)}
                      className={`p-1.5 rounded-xl border text-xs font-bold ${
                        prod.moderation_status === 'APPROVED'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                          : prod.moderation_status === 'REJECTED'
                          ? 'bg-red-50 text-red-800 border-red-300'
                          : 'bg-amber-50 text-amber-800 border-amber-300'
                      }`}
                    >
                      <option value="APPROVED">APPROVED</option>
                      <option value="PENDING">PENDING</option>
                      <option value="REJECTED">REJECTED</option>
                    </select>
                  </td>

                  <td className="p-4 text-gray-400 text-[11px]">
                    {new Date(prod.created_at).toLocaleDateString()}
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
