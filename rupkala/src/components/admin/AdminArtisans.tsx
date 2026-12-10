import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { Artisan, Product } from '../../types';
import { Users, MapPin, Award, ExternalLink, Search, Sparkles } from 'lucide-react';

export const AdminArtisans: React.FC = () => {
  const { setActiveArtisanId, setCurrentView } = useApp();
  const [artisans, setArtisans] = useState<Artisan[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    Promise.all([
      api.getArtisans(),
      api.getProducts()
    ]).then(([a, p]) => {
      setArtisans(a);
      setProducts(p);
      setLoading(false);
    });
  }, []);

  const filtered = artisans.filter(a =>
    !searchTerm ||
    a.business_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.business_name_hi.includes(searchTerm) ||
    a.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.craft_category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-5 animate-in fade-in">
      
      {/* Header */}
      <div className="bg-white p-5 rounded-3xl border border-[#E8DBC0] shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-black text-indigoCraft-600">
            Artisan Workshop Directory ({artisans.length})
          </h3>
          <p className="text-xs text-gray-500">
            Registered regional craft clusters, subscription statuses, and product catalogs
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search artisan or location..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#DAC59E] text-xs focus:ring-1 focus:ring-terracotta-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Artisans Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(artisan => {
          const artisanProds = products.filter(p => p.artisan_id === artisan.id);

          return (
            <div
              key={artisan.id}
              className="bg-white rounded-3xl border border-[#E8DBC0] p-5 shadow-xs hover:shadow-warm-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start gap-3.5">
                  <img
                    src={artisan.avatar_url}
                    alt={artisan.business_name}
                    className="w-14 h-14 rounded-2xl object-cover border-2 border-amber-300 shadow-xs"
                  />
                  <div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                      {artisan.badge}
                    </span>
                    <h4 className="text-sm font-bold text-indigoCraft-600 mt-1 line-clamp-1">
                      {artisan.business_name}
                    </h4>
                    <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3 text-terracotta-500" />
                      {artisan.location}, {artisan.state}
                    </p>
                  </div>
                </div>

                <div className="my-3 p-3 rounded-2xl bg-gray-50 text-xs space-y-1">
                  <div className="flex items-center justify-between text-gray-600">
                    <span>Craft:</span>
                    <span className="font-bold text-indigoCraft-600">{artisan.craft_category}</span>
                  </div>
                  <div className="flex items-center justify-between text-gray-600">
                    <span>Experience:</span>
                    <span className="font-bold">{artisan.experience_years}+ Years</span>
                  </div>
                  <div className="flex items-center justify-between text-gray-600">
                    <span>Catalogued Items:</span>
                    <span className="font-bold text-terracotta-600">{artisanProds.length} Products</span>
                  </div>
                  <div className="flex items-center justify-between text-gray-600">
                    <span>Rating & Sales:</span>
                    <span className="font-bold text-emerald-600">⭐ {artisan.rating} ({artisan.total_sales} sold)</span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-gray-100 flex items-center gap-2">
                <button
                  onClick={() => {
                    setActiveArtisanId(artisan.id);
                    setCurrentView('ARTISAN_VIEW');
                  }}
                  className="flex-1 py-2 px-3 rounded-xl bg-terracotta-500 hover:bg-terracotta-600 text-white font-bold text-xs shadow-xs transition-colors flex items-center justify-center gap-1.5"
                >
                  <span>Open Artisan Mobile App</span>
                  <ExternalLink className="w-3 h-3" />
                </button>
              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
};
