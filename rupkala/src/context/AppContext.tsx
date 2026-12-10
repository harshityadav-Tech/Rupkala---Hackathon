import React, { createContext, useContext, useState, useEffect } from 'react';
import { ViewMode, AppLanguage, Artisan, Notification, Product } from '../types';
import { api } from '../services/api';
import { translations } from '../i18n/translations';

export interface ToastMessage {
  id: string;
  title: string;
  message: string;
  type: 'success' | 'info' | 'warning' | 'lead';
  icon?: string;
  timestamp: Date;
}

interface AppContextType {
  currentView: ViewMode;
  setCurrentView: (view: ViewMode) => void;
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
  t: typeof translations['en'];
  
  artisans: Artisan[];
  activeArtisanId: string;
  setActiveArtisanId: (id: string) => void;
  activeArtisan?: Artisan;
  
  notifications: Notification[];
  unreadNotificationCount: number;
  markNotificationRead: (id: string) => Promise<void>;
  refreshNotifications: () => Promise<void>;

  toasts: ToastMessage[];
  addToast: (title: string, message: string, type?: ToastMessage['type'], icon?: string) => void;
  removeToast: (id: string) => void;

  selectedProductId: string | null;
  setSelectedProductId: (id: string | null) => void;

  isChatbotOpen: boolean;
  setIsChatbotOpen: (open: boolean) => void;
  chatbotContextProduct: Product | null;
  setChatbotContextProduct: (prod: Product | null) => void;

  isGuidedDemoOpen: boolean;
  setIsGuidedDemoOpen: (open: boolean) => void;

  isRestockModalOpen: boolean;
  setIsRestockModalOpen: (open: boolean) => void;
  restockTargetProduct: Product | null;
  setRestockTargetProduct: (prod: Product | null) => void;

  isVoiceAdvisorOpen: boolean;
  setIsVoiceAdvisorOpen: (open: boolean) => void;

  isProductWizardOpen: boolean;
  setIsProductWizardOpen: (open: boolean) => void;
  bgTheme: 'royal' | 'vibrant' | 'parchment';
  setBgTheme: (theme: 'royal' | 'vibrant' | 'parchment') => void;

  artisanTab: 'dashboard' | 'products' | 'leads' | 'business' | 'subscription';
  setArtisanTab: (tab: 'dashboard' | 'products' | 'leads' | 'business' | 'subscription') => void;
  canGoBack: boolean;
  handleGlobalBack: () => void;

  refreshAllData: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentView, setCurrentView] = useState<ViewMode>('ARTISAN_VIEW');
  const [language, setLanguage] = useState<AppLanguage>('hi'); // Default Hindi for artisan warmth
  const [artisans, setArtisans] = useState<Artisan[]>([]);
  const [activeArtisanId, setActiveArtisanId] = useState<string>('artisan_1');
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  
  const [isChatbotOpen, setIsChatbotOpen] = useState<boolean>(false);
  const [chatbotContextProduct, setChatbotContextProduct] = useState<Product | null>(null);
  
  const [isGuidedDemoOpen, setIsGuidedDemoOpen] = useState<boolean>(false);
  const [isRestockModalOpen, setIsRestockModalOpen] = useState<boolean>(false);
  const [restockTargetProduct, setRestockTargetProduct] = useState<Product | null>(null);
  const [isVoiceAdvisorOpen, setIsVoiceAdvisorOpen] = useState<boolean>(false);
  const [isProductWizardOpen, setIsProductWizardOpen] = useState<boolean>(false);
  const [artisanTab, setArtisanTab] = useState<'dashboard' | 'products' | 'leads' | 'business' | 'subscription'>('dashboard');
  const [bgTheme, setBgThemeState] = useState<'royal' | 'vibrant' | 'parchment'>(() => {
    return (localStorage.getItem('rupkala_bg_theme') as any) || 'royal';
  });

  const setBgTheme = (theme: 'royal' | 'vibrant' | 'parchment') => {
    setBgThemeState(theme);
    localStorage.setItem('rupkala_bg_theme', theme);
  };

  const canGoBack = 
    isProductWizardOpen || 
    !!selectedProductId || 
    isVoiceAdvisorOpen || 
    isRestockModalOpen || 
    isChatbotOpen || 
    isGuidedDemoOpen || 
    (currentView === 'ARTISAN_VIEW' && artisanTab !== 'dashboard') || 
    currentView !== 'ARTISAN_VIEW';

  const handleGlobalBack = () => {
    if (isVoiceAdvisorOpen) {
      setIsVoiceAdvisorOpen(false);
      return;
    }
    if (isRestockModalOpen) {
      setIsRestockModalOpen(false);
      return;
    }
    if (isChatbotOpen) {
      setIsChatbotOpen(false);
      return;
    }
    if (isGuidedDemoOpen) {
      setIsGuidedDemoOpen(false);
      return;
    }
    if (isProductWizardOpen) {
      setIsProductWizardOpen(false);
      return;
    }
    if (selectedProductId) {
      setSelectedProductId(null);
      return;
    }
    if (currentView === 'ARTISAN_VIEW' && artisanTab !== 'dashboard') {
      setArtisanTab('dashboard');
      return;
    }
    if (currentView !== 'ARTISAN_VIEW') {
      setCurrentView('ARTISAN_VIEW');
      return;
    }
    if (window.history.length > 1) {
      window.history.back();
    }
  };

  const t = translations[language] || translations['hi'];

  const addToast = (title: string, message: string, type: ToastMessage['type'] = 'info', icon?: string) => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`;
    const newToast: ToastMessage = { id, title, message, type, icon, timestamp: new Date() };
    setToasts(prev => [newToast, ...prev.slice(0, 4)]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 5500);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const loadArtisans = async () => {
    try {
      const data = await api.getArtisans();
      setArtisans(data);
    } catch (err) {
      console.error('Failed loading artisans:', err);
    }
  };

  const refreshNotifications = async () => {
    try {
      const data = await api.getNotifications(activeArtisanId);
      setNotifications(data);
    } catch (err) {
      console.error('Failed loading notifications:', err);
    }
  };

  const markNotificationRead = async (id: string) => {
    try {
      await api.markNotificationRead(id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
    } catch (err) {
      console.error('Failed marking notification as read:', err);
    }
  };

  const refreshAllData = async () => {
    await Promise.all([loadArtisans(), refreshNotifications()]);
  };

  useEffect(() => {
    loadArtisans();
  }, []);

  useEffect(() => {
    refreshNotifications();
  }, [activeArtisanId]);

  const activeArtisan = artisans.find(a => a.id === activeArtisanId) || artisans[0];
  const unreadNotificationCount = notifications.filter(n => !n.is_read).length;

  return (
    <AppContext.Provider value={{
      currentView,
      setCurrentView,
      language,
      setLanguage,
      t,
      artisans,
      activeArtisanId,
      setActiveArtisanId,
      activeArtisan,
      notifications,
      unreadNotificationCount,
      markNotificationRead,
      refreshNotifications,
      toasts,
      addToast,
      removeToast,
      selectedProductId,
      setSelectedProductId,
      isChatbotOpen,
      setIsChatbotOpen,
      chatbotContextProduct,
      setChatbotContextProduct,
      isGuidedDemoOpen,
      setIsGuidedDemoOpen,
      isRestockModalOpen,
      setIsRestockModalOpen,
      restockTargetProduct,
      setRestockTargetProduct,
      isVoiceAdvisorOpen,
      setIsVoiceAdvisorOpen,
      isProductWizardOpen,
      setIsProductWizardOpen,
      bgTheme,
      setBgTheme,
      artisanTab,
      setArtisanTab,
      canGoBack,
      handleGlobalBack,
      refreshAllData
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};
