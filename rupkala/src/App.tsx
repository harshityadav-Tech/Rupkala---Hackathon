import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { TopNavigation } from './components/common/TopNavigation';
import { ToastContainer } from './components/common/ToastContainer';
import { GuidedDemoModal } from './components/common/GuidedDemoModal';

// Artisan Components
import { ArtisanDashboard } from './components/artisan/ArtisanDashboard';
import { ProductCreationWizard } from './components/artisan/ProductCreationWizard';
import { ArtisanProducts } from './components/artisan/ArtisanProducts';
import { VoiceRestockModal } from './components/artisan/VoiceRestockModal';
import { VoiceBusinessAssistantModal } from './components/artisan/VoiceBusinessAssistantModal';
import { ArtisanLeads } from './components/artisan/ArtisanLeads';
import { ArtisanAnalytics } from './components/artisan/ArtisanAnalytics';
import { ArtisanSubscription } from './components/artisan/ArtisanSubscription';

// Customer Components
import { CustomerStorefront } from './components/customer/CustomerStorefront';
import { ProductDetailPage } from './components/customer/ProductDetailPage';
import { CustomerChatbotDrawer } from './components/customer/CustomerChatbotDrawer';
import { B2BQuoteModal } from './components/customer/B2BQuoteModal';

// Admin Components
import { AdminDashboard } from './components/admin/AdminDashboard';

// Icons
import { 
  Home, Package, RefreshCw, Briefcase, Mic, CreditCard, 
  Store, MessageSquare, Sparkles, Plus, ArrowLeft 
} from 'lucide-react';
import { Product } from './types';

const MainLayout: React.FC = () => {
  const { 
    currentView, language, t, 
    isProductWizardOpen, setIsProductWizardOpen,
    selectedProductId, setSelectedProductId,
    isChatbotOpen, setIsChatbotOpen,
    setIsRestockModalOpen, setIsVoiceAdvisorOpen,
    bgTheme,
    artisanTab, setArtisanTab,
    canGoBack, handleGlobalBack,
    refreshAllData 
  } = useApp();

  const [b2bModalProduct, setB2bModalProduct] = useState<Product | null>(null);

  return (
    <div className="min-h-screen text-charcoal-900 flex flex-col font-sans selection:bg-amber-100 selection:text-maroon-900 relative overflow-x-hidden">
      
      {/* 1. Subtle Handcrafted Paper & Edge Miniature Art Background System */}
      <div 
        className="heritage-bg-system"
        style={{
          opacity: bgTheme === 'vibrant' ? 0.35 : bgTheme === 'royal' ? 0.24 : 0.14
        }}
      />

      {/* 2. Soft Parchment Mask (Ensuring crystal clear central reading space) */}
      <div 
        className="heritage-bg-overlay" 
        style={{
          opacity: bgTheme === 'vibrant' ? 0.65 : bgTheme === 'royal' ? 0.82 : 0.92
        }}
      />

      {/* 3. Top Royal Golden Accent Ribbon */}
      <div className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-maroon-700 via-antiqueGold-400 via-terracotta-500 to-maroon-700 z-50 shadow-xs" />

      {/* 4. Top Universal Navbar */}
      <div className="relative z-40">
        <TopNavigation />
      </div>

      {/* 5. Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-6 relative z-10">

        {/* Contextual Smart Breadcrumb & Back Bar */}
        {canGoBack && (
          <div className="mb-4 flex items-center justify-between glass-panel px-4 py-2.5 rounded-2xl border border-antiqueGold-300/80 shadow-xs animate-in fade-in slide-in-from-top-1">
            <button
              onClick={handleGlobalBack}
              className="flex items-center gap-2 text-xs font-bold text-maroon-800 hover:text-maroon-950 transition-colors group cursor-pointer"
              title={language === 'hi' ? 'पीछे जाएं' : 'Go Back'}
            >
              <div className="w-7 h-7 rounded-xl bg-amber-100/80 flex items-center justify-center group-hover:bg-amber-200 transition-colors">
                <ArrowLeft className="w-4 h-4 text-maroon-800 group-hover:-translate-x-0.5 transition-transform" />
              </div>
              <span>{language === 'hi' ? '← वापस जाएं (Go Back)' : '← Go Back'}</span>
            </button>

            <div className="text-[11px] text-maroon-900/80 font-bold flex items-center gap-1.5">
              <span>🪔</span>
              <span>
                {isProductWizardOpen 
                  ? (language === 'hi' ? 'नया उत्पाद विज़ार्ड' : 'New Product Wizard')
                  : selectedProductId 
                  ? (language === 'hi' ? 'उत्पाद विवरण' : 'Product Details')
                  : currentView === 'CUSTOMER_VIEW'
                  ? (language === 'hi' ? 'ग्राहक स्टोर' : 'Customer Storefront')
                  : currentView === 'ADMIN_VIEW'
                  ? (language === 'hi' ? 'एडमिन हब' : 'Admin Hub')
                  : (language === 'hi' ? `कारीगर अनुभाग: ${artisanTab}` : `Artisan: ${artisanTab}`)}
              </span>
            </div>
          </div>
        )}
        
        {/* ======================================================== */}
        {/* 1. ARTISAN MOBILE EXPERIENCE */}
        {/* ======================================================== */}
        {currentView === 'ARTISAN_VIEW' && (
          <div className="space-y-5 max-w-5xl mx-auto">
            
            {/* If Add Product Wizard is open */}
            {isProductWizardOpen ? (
              <ProductCreationWizard
                onClose={() => setIsProductWizardOpen(false)}
                onSuccess={() => {
                  setIsProductWizardOpen(false);
                  setArtisanTab('products');
                  refreshAllData();
                }}
              />
            ) : (
              <>
                {/* Artisan Sub-Navigation Tabs (Visible on mobile/tablet) */}
                <div className="xl:hidden flex items-center gap-1.5 overflow-x-auto pb-1 glass-panel p-2 rounded-2xl border border-antiqueGold-300/80 shadow-xs">
                  <button
                    onClick={() => setArtisanTab('dashboard')}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                      artisanTab === 'dashboard'
                        ? 'bg-gradient-to-r from-maroon-800 to-maroon-700 text-white shadow-sm'
                        : 'text-charcoal-700 hover:bg-amber-50'
                    }`}
                  >
                    <Home className="w-3.5 h-3.5" />
                    <span>{language === 'hi' ? 'मुख्य पृष्ठ' : 'Dashboard'}</span>
                  </button>

                  <button
                    onClick={() => setArtisanTab('products')}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                      artisanTab === 'products'
                        ? 'bg-gradient-to-r from-maroon-800 to-maroon-700 text-white shadow-sm'
                        : 'text-charcoal-700 hover:bg-amber-50'
                    }`}
                  >
                    <Package className="w-3.5 h-3.5" />
                    <span>{t.action_my_products}</span>
                  </button>

                  <button
                    onClick={() => setArtisanTab('leads')}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                      artisanTab === 'leads'
                        ? 'bg-gradient-to-r from-maroon-800 to-maroon-700 text-white shadow-sm'
                        : 'text-charcoal-700 hover:bg-amber-50'
                    }`}
                  >
                    <Briefcase className="w-3.5 h-3.5" />
                    <span>{t.action_messages}</span>
                  </button>

                  <button
                    onClick={() => setArtisanTab('business')}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                      artisanTab === 'business'
                        ? 'bg-gradient-to-r from-maroon-800 to-maroon-700 text-white shadow-sm'
                        : 'text-charcoal-700 hover:bg-amber-50'
                    }`}
                  >
                    <span>📊 {t.action_my_business}</span>
                  </button>

                  <button
                    onClick={() => setArtisanTab('subscription')}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                      artisanTab === 'subscription'
                        ? 'bg-gradient-to-r from-maroon-800 to-maroon-700 text-white shadow-sm'
                        : 'text-charcoal-700 hover:bg-amber-50'
                    }`}
                  >
                    <CreditCard className="w-3.5 h-3.5" />
                    <span>{language === 'hi' ? 'प्लान' : 'Plan & Quotas'}</span>
                  </button>
                </div>

                {/* Tab Views */}
                {artisanTab === 'dashboard' && (
                  <ArtisanDashboard onNavigateTab={(tab) => setArtisanTab(tab as any)} />
                )}
                {artisanTab === 'products' && <ArtisanProducts />}
                {artisanTab === 'leads' && <ArtisanLeads />}
                {artisanTab === 'business' && <ArtisanAnalytics />}
                {artisanTab === 'subscription' && <ArtisanSubscription />}
              </>
            )}

            {/* Modals for Artisan Actions */}
            <VoiceRestockModal />
            <VoiceBusinessAssistantModal />
          </div>
        )}

        {/* ======================================================== */}
        {/* 2. CUSTOMER MARKETPLACE & STOREFRONT */}
        {/* ======================================================== */}
        {currentView === 'CUSTOMER_VIEW' && (
          <div className="space-y-5">
            {selectedProductId ? (
              <ProductDetailPage
                productId={selectedProductId}
                onBack={() => setSelectedProductId(null)}
                onRequestB2BQuote={(prod) => setB2bModalProduct(prod)}
              />
            ) : (
              <CustomerStorefront
                onSelectProduct={(id) => setSelectedProductId(id)}
              />
            )}

            {/* Customer Floating AI Chatbot Button */}
            {!isChatbotOpen && (
              <button
                onClick={() => setIsChatbotOpen(true)}
                className="fixed bottom-6 right-6 z-40 px-4 py-3 rounded-full bg-gradient-to-r from-maroon-800 via-terracotta-600 to-antiqueGold-600 text-white font-bold text-xs sm:text-sm shadow-xl shadow-maroon-900/30 hover:scale-105 transition-all flex items-center gap-2 animate-bounce cursor-pointer border border-antiqueGold-300"
                style={{ animationDuration: '3s' }}
              >
                <MessageSquare className="w-5 h-5 text-antiqueGold-300" />
                <span>{language === 'hi' ? 'AI ग्राहक सहायता चैट ✨' : 'Ask AI Chatbot ✨'}</span>
              </button>
            )}

            {/* Chatbot Drawer */}
            <CustomerChatbotDrawer />

            {/* B2B Quote Modal */}
            {b2bModalProduct && (
              <B2BQuoteModal
                product={b2bModalProduct}
                onClose={() => setB2bModalProduct(null)}
              />
            )}
          </div>
        )}

        {/* ======================================================== */}
        {/* 3. PLATFORM ADMIN & BUSINESS DASHBOARD */}
        {/* ======================================================== */}
        {currentView === 'ADMIN_VIEW' && (
          <AdminDashboard />
        )}

      </main>

      {/* Global Guided Demo Modal */}
      <GuidedDemoModal />

      {/* Global Real-time Toasts */}
      <ToastContainer />

      {/* Heritage Footer */}
      <footer className="relative z-10 palace-navbar border-t border-antiqueGold-300/70 py-6 mt-auto text-xs text-charcoal-700 text-center shadow-lg">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <img 
              src="/images/rupkala_logo.jpg" 
              alt="Rupkala Logo" 
              className="w-7 h-7 rounded-lg object-cover border border-antiqueGold-400" 
            />
            <span className="font-black font-marcellus text-maroon-900 text-sm tracking-wider uppercase">RUPKALA • रूपकला</span>
            <span className="text-antiqueGold-400 hidden sm:inline">|</span>
            <span className="text-xs text-charcoal-600 font-medium hidden sm:inline">
              {language === 'hi' ? 'आपकी कला, आपकी आवाज़, आपका डिजिटल व्यापार' : 'Your Craft. Your Voice. Your Digital Business.'}
            </span>
          </div>

          <div className="flex items-center gap-2 text-[11px] text-maroon-900/90 font-bold">
            <span className="text-antiqueGold-600">✨</span>
            <span>{language === 'hi' ? 'भारतीय विरासत और आधुनिक AI तकनीक का संगम' : 'Where India’s Heritage meets AI-Powered Commerce'}</span>
            <span>🪷</span>
          </div>
        </div>
      </footer>

    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
}

export default App;
