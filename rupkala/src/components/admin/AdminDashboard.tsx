import React, { useState } from 'react';
import { 
  BarChart3, Briefcase, Users, Package, Sparkles, 
  CreditCard, ShieldCheck 
} from 'lucide-react';
import { AdminOverview } from './AdminOverview';
import { AdminLeadCRM } from './AdminLeadCRM';
import { AdminArtisans } from './AdminArtisans';
import { AdminProducts } from './AdminProducts';
import { AdminAIControlCenter } from './AdminAIControlCenter';
import { AdminSubscriptionPlans } from './AdminSubscriptionPlans';

export const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'leads' | 'artisans' | 'products' | 'ai' | 'plans'>('overview');

  const navItems = [
    { id: 'overview', label: 'Business Overview', icon: BarChart3 },
    { id: 'leads', label: 'Global Leads CRM', icon: Briefcase },
    { id: 'artisans', label: 'Artisan Directory', icon: Users },
    { id: 'products', label: 'Products & Moderation', icon: Package },
    { id: 'ai', label: 'AI Control Center & Logs', icon: Sparkles },
    { id: 'plans', label: 'Subscriptions & Quotas', icon: CreditCard },
  ];

  return (
    <div className="space-y-6 animate-in fade-in pb-16">
      
      {/* Admin Sub-Navigation Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 bg-white p-2 rounded-2xl border border-[#E8DBC0] shadow-xs">
        {navItems.map(item => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as any)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                isActive
                  ? 'bg-amber-700 text-white shadow-xs'
                  : 'text-indigoCraft-600 hover:bg-gray-100'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Render Active Tab */}
      <div>
        {activeTab === 'overview' && <AdminOverview />}
        {activeTab === 'leads' && <AdminLeadCRM />}
        {activeTab === 'artisans' && <AdminArtisans />}
        {activeTab === 'products' && <AdminProducts />}
        {activeTab === 'ai' && <AdminAIControlCenter />}
        {activeTab === 'plans' && <AdminSubscriptionPlans />}
      </div>

    </div>
  );
};
