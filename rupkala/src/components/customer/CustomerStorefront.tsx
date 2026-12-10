import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { Product, Artisan } from '../../types';
import { 
  Store, Search, Sparkles, MessageSquare, MapPin, 
  Award, Filter, ExternalLink, CheckCircle2, ChevronRight,
  ShieldCheck, Heart
} from 'lucide-react';

interface CustomerStorefrontProps {
  onSelectProduct: (productId: string) => void;
}

export const CustomerStorefront: React.FC<CustomerStorefrontProps> = ({ onSelectProduct }) => {
  const { 
    language, t, setIsChatbotOpen, setChatbotContextProduct, 
    artisans, activeArtisanId, setActiveArtisanId 
  } = useApp();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedArtisanFilter, setSelectedArtisanFilter] = useState('ALL');

  const loadAllProducts = async () => {
    try {
      setLoading(true);
      const data = await api.getProducts({ moderation_status: 'APPROVED' });
      setProducts(data);
    } catch (err) {
      console.error('Failed loading storefront products:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllProducts();
  }, []);

  const categories = ['ALL', 'Kitchen & Dining', 'Apparel & Sarees', 'Home Decor', 'Sculptures & Collectibles', 'Apparel & Kurtas'];

  const filteredProducts = products.filter(p => {
    const matchesCat = selectedCategory === 'ALL' || p.category.toLowerCase().includes(selectedCategory.toLowerCase());
    const matchesArtisan = selectedArtisanFilter === 'ALL' || p.artisan_id === selectedArtisanFilter;
    const matchesSearch = !searchTerm || 
      p.title_en.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.title_hi.includes(searchTerm) ||
      p.material.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.origin.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.craft_technique.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCat && matchesArtisan && matchesSearch;
  });

  return (
    <div className="space-y-6 animate-in fade-in pb-16">
      
      {/* Hero Banner: Indian Palace Arch Aesthetic */}
      <div className="rounded-3xl bg-gradient-to-br from-maroon-900 via-maroon-800 to-charcoal-900 text-white p-6 sm:p-10 shadow-xl border border-antiqueGold-400/40 relative overflow-hidden arch-frame">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-1 bg-gradient-to-r from-transparent via-antiqueGold-400 to-transparent" />
        <div className="absolute right-0 top-0 bottom-0 w-1/2 opacity-10 pointer-events-none bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]" />
        
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/20 text-antiqueGold-300 text-xs font-bold mb-3 backdrop-blur-xs border border-antiqueGold-400/40">
            <span>🪔 100% Authentic Indian Craft Heritage</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-black font-marcellus tracking-wide leading-tight text-parchment-100">
            {language === 'hi' 
              ? 'कारीगरों की कार्यशाला से सीधा आपके द्वार' 
              : 'Direct from the Hands of Master Indian Artisans'
            }
          </h1>

          <p className="text-xs sm:text-sm text-antiqueGold-200/90 mt-2 leading-relaxed">
            {language === 'hi'
              ? 'बिना बिचौलियों के, सीधे स्थानीय शिल्पकारों से प्रामाणिक हस्तशिल्प और कलाकृतियां खरीदें।'
              : 'Empowering generational craftsmen, weavers, and potters through direct digital commerce.'
            }
          </p>

          {/* Search Bar in Hero */}
          <div className="mt-5 relative flex items-center">
            <Search className="w-5 h-5 text-charcoal-400 absolute left-4" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={t.search_placeholder}
              className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-white text-charcoal-900 placeholder-charcoal-400 text-xs sm:text-sm font-medium shadow-lg border border-antiqueGold-300 focus:outline-none focus:ring-2 focus:ring-antiqueGold-400"
            />
          </div>
        </div>
      </div>

      {/* Featured Master Artisans Strip */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="text-lg">🪷</span>
            <h2 className="text-sm sm:text-base font-black font-marcellus text-maroon-900">
              {language === 'hi' ? 'मान्यता प्राप्त शिल्पकार (Master Artisans)' : 'Featured Heritage Artisans'}
            </h2>
          </div>
          <span className="text-xs text-charcoal-500 font-bold">
            {artisans.length} craft regions
          </span>
        </div>

        <div className="flex items-center gap-3 overflow-x-auto pb-2">
          <button
            onClick={() => setSelectedArtisanFilter('ALL')}
            className={`px-4 py-2.5 rounded-2xl text-xs font-bold whitespace-nowrap transition-all border shrink-0 cursor-pointer ${
              selectedArtisanFilter === 'ALL'
                ? 'bg-maroon-800 text-white border-maroon-800 shadow-xs'
                : 'bg-white/90 border-antiqueGold-300 text-charcoal-700 hover:bg-amber-50'
            }`}
          >
            All Workshops
          </button>

          {artisans.map(artisan => (
            <div
              key={artisan.id}
              onClick={() => setSelectedArtisanFilter(selectedArtisanFilter === artisan.id ? 'ALL' : artisan.id)}
              className={`cursor-pointer px-3.5 py-2 rounded-2xl flex items-center gap-2.5 transition-all border shrink-0 ${
                selectedArtisanFilter === artisan.id
                  ? 'bg-amber-100/80 border-maroon-700 shadow-xs'
                  : 'bg-white/90 border-antiqueGold-300/80 hover:border-maroon-600'
              }`}
            >
              <img
                src={artisan.avatar_url}
                alt={artisan.business_name}
                className="w-8 h-8 rounded-xl object-cover border border-antiqueGold-400"
              />
              <div className="text-left">
                <span className="text-xs font-bold text-maroon-900 block">
                  {language === 'hi' 
                    ? (artisan.business_name_hi || artisan.business_name || 'कारीगर').split(' ')[0] 
                    : (artisan.business_name || 'Artisan').split(' ')[0]} Ji ✓
                </span>
                <span className="text-[10px] text-charcoal-500 block">
                  {artisan.location} • {artisan.badge}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Category Pills Filter */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {categories.map((cat, idx) => (
          <button
            key={idx}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3.5 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
              selectedCategory === cat
                ? 'bg-maroon-800 text-white shadow-xs border border-antiqueGold-400'
                : 'bg-white/90 border border-antiqueGold-300/80 text-charcoal-700 hover:bg-amber-50'
            }`}
          >
            {cat === 'ALL' ? (language === 'hi' ? 'सभी श्रेणियां' : 'All Categories') : cat}
          </button>
        ))}
      </div>

      {/* Products Grid */}
      {loading ? (
        <div className="p-12 text-center text-charcoal-400">
          <p className="text-xs">Loading craft treasures...</p>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-dashed border-antiqueGold-300 space-y-2">
          <div className="text-3xl">🏺</div>
          <p className="text-xs text-charcoal-500">No matching craft items found. Try another search keyword.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredProducts.map(product => {
            const artisan = artisans.find(a => a.id === product.artisan_id);

            return (
              <div
                key={product.id}
                className="heritage-card rounded-3xl overflow-hidden flex flex-col justify-between group"
              >
                <div>
                  {/* Image Frame */}
                  <div 
                    onClick={() => onSelectProduct(product.id)}
                    className="relative aspect-4/3 w-full bg-parchment-200 overflow-hidden cursor-pointer"
                  >
                    <img
                      src={product.enhanced_image_url || product.primary_image_url}
                      alt={product.title_en}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />

                    {/* Quality badge */}
                    {product.image_quality_score && (
                      <span className="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-charcoal-900/80 text-antiqueGold-300 text-[10px] font-bold backdrop-blur-xs flex items-center gap-1 border border-antiqueGold-400/30">
                        <Sparkles className="w-2.5 h-2.5 text-antiqueGold-400" />
                        <span>AI Studio Enhanced</span>
                      </span>
                    )}

                    {/* Origin Pin */}
                    <span className="absolute bottom-3 left-3 px-2.5 py-0.5 rounded-full bg-white/95 text-maroon-900 text-[10px] font-bold backdrop-blur-xs flex items-center gap-1 shadow-xs border border-antiqueGold-300">
                      <MapPin className="w-2.5 h-2.5 text-terracotta-600" />
                      <span>{product.origin}</span>
                    </span>
                  </div>

                  {/* Body */}
                  <div className="p-4 sm:p-5">
                    <div className="flex items-center justify-between text-[11px] text-charcoal-500 mb-1">
                      <span className="font-bold text-terracotta-700 uppercase tracking-wider">
                        {product.category}
                      </span>
                      <span className="font-bold text-forestGreen-800">
                        By {(artisan?.business_name || 'Artisan').split(' ')[0]} Ji ✓
                      </span>
                    </div>

                    <h3 
                      onClick={() => onSelectProduct(product.id)}
                      className="text-base font-black font-marcellus text-maroon-950 group-hover:text-maroon-700 transition-colors line-clamp-1 cursor-pointer"
                    >
                      {language === 'hi' ? product.title_hi : product.title_en}
                    </h3>

                    <p className="text-xs text-charcoal-600 mt-1 line-clamp-2 leading-relaxed">
                      {language === 'hi' ? product.short_desc_hi : product.short_desc_en}
                    </p>

                    <div className="flex items-baseline justify-between mt-4 pt-3 border-t border-antiqueGold-200/70">
                      <div>
                        <span className="text-[10px] text-charcoal-400 block font-bold uppercase tracking-wider">Direct Artisan Price</span>
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-lg font-black font-marcellus text-maroon-900">
                            ₹{product.final_price.toLocaleString('en-IN')}
                          </span>
                          <span className="text-xs text-charcoal-400 line-through">
                            ₹{Math.round(product.final_price * 1.3)}
                          </span>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="text-[10px] text-charcoal-400 block font-bold uppercase tracking-wider">Wholesale (B2B)</span>
                        <span className="text-xs font-bold text-forestGreen-800">
                          ₹{product.wholesale_price.toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div className="p-3.5 bg-[#FAF6F0] border-t border-antiqueGold-200/80 flex items-center gap-2">
                  <button
                    onClick={() => {
                      setChatbotContextProduct(product);
                      setIsChatbotOpen(true);
                    }}
                    className="flex-1 py-2 px-3 rounded-xl bg-gradient-to-r from-maroon-800 to-terracotta-700 hover:opacity-95 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-2xs cursor-pointer border border-antiqueGold-400/40"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-antiqueGold-300" />
                    <span>{language === 'hi' ? 'AI से पूछें / खरीदें' : 'Ask AI Chatbot'}</span>
                  </button>

                  <button
                    onClick={() => onSelectProduct(product.id)}
                    className="py-2 px-3.5 rounded-xl bg-white border border-antiqueGold-300 text-maroon-900 hover:bg-amber-50 text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <span>{language === 'hi' ? 'विवरण' : 'Details'}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};
