import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  Sparkles, Smartphone, Store, ShieldCheck, Languages, 
  Bell, HelpCircle, User, CheckCircle2, AlertTriangle, ArrowRight,
  Palette, ArrowLeft, Home, Package, Briefcase, BarChart3, CreditCard,
  ChevronDown, MapPin, Award
} from 'lucide-react';

export const TopNavigation: React.FC = () => {
  const { 
    currentView, setCurrentView, 
    language, setLanguage, t,
    artisans, activeArtisanId, setActiveArtisanId, activeArtisan,
    notifications, unreadNotificationCount, markNotificationRead,
    setIsGuidedDemoOpen, setIsVoiceAdvisorOpen,
    bgTheme, setBgTheme,
    artisanTab, setArtisanTab,
    canGoBack, handleGlobalBack
  } = useApp();

  const [showNotifMenu, setShowNotifMenu] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showThemeMenu, setShowThemeMenu] = useState(false);

  const toggleLanguage = () => {
    setLanguage(language === 'hi' ? 'en' : 'hi');
  };

  const navItems = [
    { id: 'dashboard', label: language === 'hi' ? 'मुख्य पृष्ठ' : 'Dashboard', icon: Home, emoji: '🏠' },
    { id: 'products', label: language === 'hi' ? 'मेरे उत्पाद' : 'My Products', icon: Package, emoji: '🧵' },
    { id: 'leads', label: language === 'hi' ? 'ग्राहक लीड्स' : 'Buyer Leads', icon: Briefcase, emoji: '🎯' },
    { id: 'business', label: language === 'hi' ? 'व्यापार' : 'My Business', icon: BarChart3, emoji: '📊' },
    { id: 'subscription', label: language === 'hi' ? 'प्लान' : 'Plan & Quotas', icon: CreditCard, emoji: '💳' },
  ];

  return (
    <header className="sticky top-0 z-40 palace-navbar">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-3">
          
          {/* ========================================================= */}
          {/* LEFT: Logo & Brand Identity */}
          {/* ========================================================= */}
          <div className="flex items-center gap-2 sm:gap-3">
            
            {/* Universal Smart Back Button */}
            {canGoBack && (
              <button
                onClick={handleGlobalBack}
                title={language === 'hi' ? 'पीछे जाएं / Go Back' : 'Go Back'}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#FAF6F0] hover:bg-maroon-50 border border-antiqueGold-300 hover:border-maroon-600 text-maroon-800 text-xs font-bold transition-all shadow-xs active:scale-95 group cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 text-maroon-700 group-hover:-translate-x-0.5 transition-transform" />
                <span className="hidden sm:inline font-sans">{language === 'hi' ? 'पीछे' : 'Back'}</span>
              </button>
            )}

            {/* Rupkala Official Logo & Brand */}
            <div 
              onClick={() => {
                setCurrentView('ARTISAN_VIEW');
                setArtisanTab('dashboard');
              }}
              className="flex items-center gap-2.5 sm:gap-3 cursor-pointer group select-none"
            >
              {/* Official Rupkala Logo Image */}
              <div className="relative w-11 h-11 sm:w-13 sm:h-13 rounded-2xl overflow-hidden shadow-md shadow-maroon-900/10 border border-antiqueGold-400/60 bg-[#FAF6F0] shrink-0 group-hover:scale-105 transition-transform duration-300">
                <img 
                  src="/images/rupkala_logo.jpg" 
                  alt="Rupkala Logo" 
                  className="w-full h-full object-cover object-center"
                />
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xl sm:text-2xl font-black tracking-wider text-maroon-950 font-marcellus uppercase">
                    RUP<span className="text-terracotta-600">KALA</span>
                  </span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-amber-100/90 border border-antiqueGold-300/80 text-maroon-900 font-bold font-devanagari">
                    रूपकला
                  </span>
                </div>
                <p className="text-[10px] text-charcoal-600 font-medium tracking-tight hidden sm:block">
                  {language === 'hi' 
                    ? 'आपकी कला • आपकी आवाज़ • आपका डिजिटल व्यापार' 
                    : 'Your Craft. Your Voice. Your Digital Business.'
                  }
                </p>
              </div>
            </div>
          </div>

          {/* ========================================================= */}
          {/* CENTER: Clean Navigation System (Artisan / Store / Admin) */}
          {/* ========================================================= */}
          <nav className="hidden xl:flex items-center gap-1 bg-[#FAF6F0]/90 p-1.5 rounded-2xl border border-antiqueGold-300/60 shadow-inner">
            {currentView === 'ARTISAN_VIEW' ? (
              navItems.map(item => {
                const isActive = artisanTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setArtisanTab(item.id as any)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      isActive
                        ? 'bg-gradient-to-r from-maroon-800 to-maroon-700 text-white shadow-sm shadow-maroon-900/30'
                        : 'text-charcoal-700 hover:text-maroon-800 hover:bg-amber-100/40'
                    }`}
                  >
                    <span>{item.emoji}</span>
                    <span>{item.label}</span>
                  </button>
                );
              })
            ) : (
              <button
                onClick={() => setCurrentView('ARTISAN_VIEW')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-maroon-800 bg-amber-100/60"
              >
                <span>🏠</span>
                <span>{language === 'hi' ? 'कारीगर कार्यशाला' : 'Return to Artisan Hub'}</span>
              </button>
            )}

            <div className="h-4 w-[1px] bg-antiqueGold-300 mx-1" />

            {/* Storefront & Admin Quick Switchers */}
            <button
              onClick={() => setCurrentView(currentView === 'CUSTOMER_VIEW' ? 'ARTISAN_VIEW' : 'CUSTOMER_VIEW')}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                currentView === 'CUSTOMER_VIEW'
                  ? 'bg-forestGreen-700 text-white shadow-xs'
                  : 'text-forestGreen-800 hover:bg-forestGreen-50'
              }`}
              title="View Customer Storefront"
            >
              <span>🏪 {language === 'hi' ? 'स्टोर' : 'Store'}</span>
            </button>

            <button
              onClick={() => setCurrentView(currentView === 'ADMIN_VIEW' ? 'ARTISAN_VIEW' : 'ADMIN_VIEW')}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                currentView === 'ADMIN_VIEW'
                  ? 'bg-charcoal-800 text-white shadow-xs'
                  : 'text-charcoal-700 hover:bg-gray-100'
              }`}
              title="Platform Admin Overview"
            >
              <span>🛡️ {language === 'hi' ? 'एडमिन' : 'Admin'}</span>
            </button>
          </nav>

          {/* ========================================================= */}
          {/* RIGHT: AI Advisor, Language, Notifications, Artisan Profile */}
          {/* ========================================================= */}
          <div className="flex items-center gap-2">
            
            {/* Ask AI Advisor Button (Primary Header Action) */}
            <button
              onClick={() => setIsVoiceAdvisorOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl bg-gradient-to-r from-antiqueGold-500 via-antiqueGold-400 to-amber-400 text-maroon-950 text-xs font-black shadow-sm shadow-amber-500/20 hover:opacity-95 transition-all active:scale-95 border border-antiqueGold-300 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-maroon-900 animate-spin" style={{ animationDuration: '6s' }} />
              <span className="hidden sm:inline">
                {language === 'hi' ? 'AI सहायक ✨' : 'Ask AI Advisor ✨'}
              </span>
              <span className="sm:hidden">AI ✨</span>
            </button>

            {/* Language Switcher */}
            <button
              onClick={toggleLanguage}
              title="Switch Language / भाषा बदलें"
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#FAF6F0] border border-antiqueGold-300 hover:border-maroon-600 text-xs font-bold text-maroon-900 transition-colors shadow-2xs cursor-pointer"
            >
              <Languages className="w-3.5 h-3.5 text-maroon-700" />
              <span>{language === 'hi' ? 'EN' : 'हिन्दी'}</span>
            </button>

            {/* Notification Bell with Dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowNotifMenu(!showNotifMenu)}
                className="relative p-2 rounded-xl bg-[#FAF6F0] border border-antiqueGold-300/80 text-maroon-900 hover:bg-maroon-50 transition-colors cursor-pointer"
                title="Notifications"
              >
                <Bell className="w-4 h-4 text-maroon-800" />
                {unreadNotificationCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-maroon-700 text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse shadow-xs">
                    {unreadNotificationCount}
                  </span>
                )}
              </button>

              {/* Notifications Dropdown */}
              {showNotifMenu && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-xl border border-antiqueGold-300 p-2 z-50 animate-in fade-in slide-in-from-top-2">
                  <div className="px-3 py-2 border-b border-gray-100 flex items-center justify-between">
                    <span className="font-black text-xs text-maroon-900 uppercase tracking-wider">
                      {language === 'hi' ? 'सूचनाएं एवं अलर्ट' : 'Notifications & Alerts'}
                    </span>
                    <span className="text-[10px] text-maroon-700 bg-maroon-50 px-2 py-0.5 rounded-full font-bold">
                      {unreadNotificationCount} {language === 'hi' ? 'नई' : 'new'}
                    </span>
                  </div>

                  <div className="max-h-72 overflow-y-auto divide-y divide-gray-50">
                    {notifications.length === 0 ? (
                      <div className="p-4 text-center text-xs text-gray-400">
                        {language === 'hi' ? 'कोई नई सूचना नहीं' : 'No notifications'}
                      </div>
                    ) : (
                      notifications.map(n => (
                        <div 
                          key={n.id} 
                          onClick={() => markNotificationRead(n.id)}
                          className={`p-3 text-xs cursor-pointer hover:bg-amber-50/50 transition-colors rounded-xl ${!n.is_read ? 'bg-amber-50/40' : ''}`}
                        >
                          <div className="flex items-start gap-2.5">
                            <span className="text-base mt-0.5">
                              {n.type === 'NEW_LEAD' ? '🎯' : n.type === 'LOW_STOCK' ? '⚠️' : n.type === 'RESTOCK_CONFIRMED' ? '✅' : '💡'}
                            </span>
                            <div className="flex-1">
                              <p className="font-bold text-maroon-900">
                                {language === 'hi' ? n.title_hi : n.title_en}
                              </p>
                              <p className="text-charcoal-700 mt-0.5 text-[11px] leading-relaxed">
                                {language === 'hi' ? n.message_hi : n.message_en}
                              </p>
                              <span className="text-[10px] text-charcoal-400 mt-1 block">
                                {new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Artisan Profile Pill */}
            <div className="relative">
              <button
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="flex items-center gap-2 p-1 sm:px-2.5 sm:py-1.5 rounded-2xl bg-[#FAF6F0] border border-antiqueGold-300 hover:border-maroon-600 transition-all cursor-pointer shadow-2xs"
              >
                <img
                  src={activeArtisan?.avatar_url || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80'}
                  alt={activeArtisan?.business_name}
                  className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl object-cover border border-antiqueGold-400"
                />
                <div className="text-left hidden lg:block">
                  <div className="flex items-center gap-1">
                    <span className="text-xs font-bold text-maroon-900 line-clamp-1">
                      {activeArtisan?.business_name ? activeArtisan.business_name.split(' ')[0] : 'Mitti'} Ji
                    </span>
                    <span className="text-[10px] text-forestGreen-700 font-bold">✓</span>
                  </div>
                  <span className="text-[10px] text-charcoal-500 block">
                    {activeArtisan?.location || 'Khurja'}
                  </span>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-charcoal-400 hidden sm:block" />
              </button>

              {/* Profile Dropdown (Switch Artisan or View Details) */}
              {showProfileMenu && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-antiqueGold-300 p-2.5 z-50 animate-in fade-in slide-in-from-top-2">
                  <div className="px-2 py-2 border-b border-gray-100 flex items-center gap-3">
                    <img
                      src={activeArtisan?.avatar_url}
                      alt={activeArtisan?.business_name}
                      className="w-10 h-10 rounded-xl object-cover border border-antiqueGold-400"
                    />
                    <div>
                      <p className="text-xs font-black text-maroon-900">
                        {language === 'hi' ? activeArtisan?.business_name_hi : activeArtisan?.business_name}
                      </p>
                      <div className="flex items-center gap-1 text-[10px] text-forestGreen-700 font-bold mt-0.5">
                        <span>🛡️ Verified Artisan ✓</span>
                      </div>
                    </div>
                  </div>

                  <div className="py-2">
                    <p className="text-[10px] font-bold text-charcoal-400 uppercase tracking-wider px-2 mb-1.5">
                      {language === 'hi' ? 'कारीगर प्रोफ़ाइल बदलें:' : 'Switch Artisan Workshop:'}
                    </p>
                    {artisans.map(a => (
                      <button
                        key={a.id}
                        onClick={() => {
                          setActiveArtisanId(a.id);
                          setShowProfileMenu(false);
                        }}
                        className={`w-full text-left px-2.5 py-1.5 rounded-xl text-xs flex items-center justify-between transition-colors ${
                          a.id === activeArtisanId ? 'bg-amber-100/70 text-maroon-900 font-bold' : 'text-charcoal-700 hover:bg-gray-50'
                        }`}
                      >
                        <span className="truncate">{a.business_name} ({a.location})</span>
                        {a.id === activeArtisanId && <CheckCircle2 className="w-3.5 h-3.5 text-maroon-700 shrink-0" />}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

          </div>

        </div>
      </div>
    </header>
  );
};
