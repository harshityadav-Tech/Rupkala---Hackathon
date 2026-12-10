import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { Product, InventoryItem } from '../../types';
import { 
  Package, Plus, RefreshCw, AlertTriangle, CheckCircle2, 
  Sparkles, Eye, Trash2, ExternalLink, ShieldCheck, Tag
} from 'lucide-react';

export const ArtisanProducts: React.FC = () => {
  const { 
    activeArtisan, language, t, 
    setIsProductWizardOpen, setIsRestockModalOpen, 
    setRestockTargetProduct, setSelectedProductId,
    setCurrentView, addToast 
  } = useApp();

  const [products, setProducts] = useState<Product[]>([]);
  const [inventory, setInventory] = useState<(InventoryItem & { product?: Product })[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterCategory, setFilterCategory] = useState('ALL');

  const loadProducts = async () => {
    if (!activeArtisan) return;
    try {
      setLoading(true);
      const [prods, inv] = await Promise.all([
        api.getProducts({ artisan_id: activeArtisan.id }),
        api.getInventory(activeArtisan.id)
      ]);
      setProducts(prods);
      setInventory(inv);
    } catch (err) {
      console.error('Failed loading products:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, [activeArtisan?.id]);

  const handleDelete = async (id: string, name: string) => {
    if (confirm(`Are you sure you want to remove "${name}" from catalogue?`)) {
      try {
        await api.deleteProduct(id);
        setProducts(prev => prev.filter(p => p.id !== id));
        addToast('Product Removed', `"${name}" removed from digital catalogue.`, 'info');
      } catch (err: any) {
        addToast('Delete Error', err.message, 'warning');
      }
    }
  };

  const getInventoryForProduct = (prodId: string) => {
    return inventory.find(i => i.product_id === prodId);
  };

  const categories = ['ALL', ...Array.from(new Set(products.map(p => p.category)))];
  const filteredProducts = filterCategory === 'ALL' 
    ? products 
    : products.filter(p => p.category === filterCategory);

  return (
    <div className="space-y-5 animate-in fade-in pb-16">
      
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 heritage-card p-5 rounded-3xl border border-antiqueGold-300">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xl">🧵</span>
            <h2 className="text-lg sm:text-xl font-black font-marcellus text-maroon-900 tracking-wide">
              {t.action_my_products} ({products.length})
            </h2>
          </div>
          <p className="text-xs text-charcoal-600 mt-0.5">
            {language === 'hi' 
              ? 'आपकी पारंपरिक हस्तशिल्प कैटलॉग और लाइव स्टॉक स्थिति' 
              : 'Your handcrafted digital catalogue and workshop inventory'
            }
          </p>
        </div>

        <button
          onClick={() => setIsProductWizardOpen(true)}
          className="w-full sm:w-auto px-5 py-2.5 rounded-2xl bg-gradient-to-r from-maroon-800 to-terracotta-600 text-white font-bold text-xs sm:text-sm shadow-md hover:opacity-95 transition-all flex items-center justify-center gap-2 border border-antiqueGold-400/40 cursor-pointer"
        >
          <Plus className="w-4 h-4 text-antiqueGold-300" />
          <span>{t.action_add_product}</span>
        </button>
      </div>

      {/* Category Pills Filter */}
      {categories.length > 2 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {categories.map((cat, idx) => (
            <button
              key={idx}
              onClick={() => setFilterCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                filterCategory === cat
                  ? 'bg-maroon-800 text-white shadow-xs border border-antiqueGold-400'
                  : 'bg-white/90 border border-antiqueGold-300/80 text-charcoal-700 hover:bg-amber-50'
              }`}
            >
              {cat === 'ALL' ? (language === 'hi' ? 'सभी श्रेणियां' : 'All Categories') : cat}
            </button>
          ))}
        </div>
      )}

      {/* Products Grid */}
      {loading ? (
        <div className="p-12 text-center text-charcoal-400">
          <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-maroon-700" />
          <p className="text-xs">{language === 'hi' ? 'उत्पाद लोड हो रहे हैं...' : 'Loading craft catalogue...'}</p>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-dashed border-antiqueGold-300 space-y-3">
          <div className="text-4xl">🪔</div>
          <h3 className="text-base font-bold text-maroon-900 font-marcellus">
            {language === 'hi' ? 'कोई उत्पाद सूचीबद्ध नहीं है' : 'No products listed yet'}
          </h3>
          <p className="text-xs text-charcoal-600 max-w-sm mx-auto">
            {language === 'hi' ? 'अपना पहला हस्तशिल्प उत्पाद केवल फोटो खींचकर और बोलकर जोड़ें!' : 'Add your first handcrafted item by taking a photo and speaking!'}
          </p>
          <button
            onClick={() => setIsProductWizardOpen(true)}
            className="px-5 py-2.5 rounded-2xl bg-maroon-800 text-white font-bold text-xs shadow-sm cursor-pointer"
          >
            {t.action_add_product}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredProducts.map(product => {
            const inv = getInventoryForProduct(product.id);
            const qty = inv ? inv.available_qty : 0;
            const isLowStock = inv?.status === 'LOW_STOCK' || qty <= (inv?.min_threshold || 5);

            return (
              <div
                key={product.id}
                className="heritage-card rounded-3xl overflow-hidden flex flex-col justify-between group"
              >
                <div>
                  {/* Image Container */}
                  <div className="relative aspect-4/3 w-full bg-parchment-200 overflow-hidden">
                    <img
                      src={product.enhanced_image_url || product.primary_image_url}
                      alt={product.title_en}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />

                    {/* Stock Pill Badge */}
                    <div className="absolute top-3 left-3">
                      {isLowStock ? (
                        <span className="px-2.5 py-1 rounded-full bg-amber-500/95 text-white text-[10px] font-black backdrop-blur-xs flex items-center gap-1 shadow-sm">
                          <AlertTriangle className="w-3 h-3" />
                          <span>{qty} {language === 'hi' ? 'बचे हैं (Low)' : 'left (Low Stock)'}</span>
                        </span>
                      ) : qty > 0 ? (
                        <span className="px-2.5 py-1 rounded-full bg-forestGreen-800/95 text-white text-[10px] font-black backdrop-blur-xs flex items-center gap-1 shadow-sm">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>{qty} {language === 'hi' ? 'उपलब्ध' : 'in stock'}</span>
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full bg-red-700/95 text-white text-[10px] font-black backdrop-blur-xs">
                          {language === 'hi' ? 'स्टॉक समाप्त' : 'Out of Stock'}
                        </span>
                      )}
                    </div>

                    {/* AI Craft Quality Pill */}
                    {product.image_quality_score && (
                      <div className="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-charcoal-900/80 text-antiqueGold-300 text-[10px] font-bold backdrop-blur-xs flex items-center gap-1 border border-antiqueGold-400/30">
                        <Sparkles className="w-2.5 h-2.5 text-antiqueGold-400" />
                        <span>AI {product.image_quality_score}/100</span>
                      </div>
                    )}
                  </div>

                  {/* Body Content */}
                  <div className="p-4 sm:p-5">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10px] font-bold text-terracotta-700 uppercase tracking-wider block">
                        {product.category}
                      </span>
                      <span className="text-[10px] text-forestGreen-800 font-bold bg-forestGreen-50 px-2 py-0.5 rounded-full border border-forestGreen-200">
                        Handmade ✓
                      </span>
                    </div>

                    <h3 className="text-base font-black font-marcellus text-maroon-950 line-clamp-1 group-hover:text-maroon-700 transition-colors">
                      {language === 'hi' ? product.title_hi : product.title_en}
                    </h3>

                    <p className="text-xs text-charcoal-600 mt-1.5 line-clamp-2 leading-relaxed">
                      {language === 'hi' ? product.short_desc_hi : product.short_desc_en}
                    </p>

                    <div className="flex items-baseline justify-between mt-4 pt-3 border-t border-antiqueGold-200/70">
                      <div>
                        <span className="text-[10px] text-charcoal-400 block font-bold uppercase tracking-wider">Selling Price</span>
                        <span className="text-lg font-black font-marcellus text-maroon-900">
                          ₹{product.final_price.toLocaleString('en-IN')}
                        </span>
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

                {/* Footer Actions */}
                <div className="p-3 bg-[#FAF6F0] border-t border-antiqueGold-200/80 flex items-center justify-between gap-2">
                  <button
                    onClick={() => {
                      setRestockTargetProduct(product);
                      setIsRestockModalOpen(true);
                    }}
                    className="flex-1 py-2 px-3 rounded-xl bg-maroon-800 hover:bg-maroon-900 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors shadow-2xs cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>{t.action_restock}</span>
                  </button>

                  <button
                    onClick={() => {
                      setSelectedProductId(product.id);
                      setCurrentView('CUSTOMER_VIEW');
                    }}
                    title="View in Customer Storefront"
                    className="p-2 rounded-xl bg-white border border-antiqueGold-300 text-charcoal-600 hover:text-maroon-800 hover:bg-amber-50 transition-colors cursor-pointer"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => handleDelete(product.id, language === 'hi' ? product.title_hi : product.title_en)}
                    title="Delete product"
                    className="p-2 rounded-xl bg-white border border-antiqueGold-300 text-charcoal-400 hover:text-red-700 hover:bg-red-50 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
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
