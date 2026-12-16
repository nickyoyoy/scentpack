import React from 'react';
import {
  LayoutDashboard,
  Truck,
  Users,
  TableProperties,
  ClipboardCheck,
  LucideIcon,
} from 'lucide-react';
import { ActiveTab } from '../types/fulfillment';

export interface NavigationProps {
  activeTab: ActiveTab | 'sop';
  onTabChange: (tab: ActiveTab | 'sop') => void;
  daysInMonth?: number;
}

interface TabItem {
  id: ActiveTab | 'sop';
  label: string;
  icon: LucideIcon;
}

export const Navigation: React.FC<NavigationProps> = ({
  activeTab,
  onTabChange,
  daysInMonth = 31,
}) => {
  const tabs: TabItem[] = [
    { id: 'overview', label: 'Ringkasan & Tren', icon: LayoutDashboard },
    { id: 'ekspedisi', label: 'Ekspedisi (18 Kurir)', icon: Truck },
    { id: 'staff', label: 'Produktivitas Staff', icon: Users },
    { id: 'matrix', label: `Spreadsheet Matrix (${daysInMonth} Hari)`, icon: TableProperties },
    { id: 'sop', label: 'SOP & Regulasi Gudang', icon: ClipboardCheck },
  ];

  return (
    <div className="border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <nav
          role="tablist"
          aria-label="Navigasi Dashboard ScentPack"
          className="flex items-center gap-1 sm:gap-2 overflow-x-auto py-2 -mb-px"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onTabChange(tab.id)}
                className={`flex items-center gap-2 px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 shadow-xs'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive
                      ? 'text-emerald-400 dark:text-emerald-600'
                      : 'text-zinc-400 dark:text-zinc-500'
                  }`}
                />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
};
