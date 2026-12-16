import React from 'react';
import {
  LayoutDashboard,
  Truck,
  Users,
  TableProperties,
  ClipboardCheck,
  LucideIcon,
} from 'lucide-react';
import scentpackLogo from '../assets/logo.png';
import { ActiveTab } from '../types/fulfillment';

export interface NavigationProps {
  activeTab: ActiveTab | 'sop';
  onTabChange: (tab: ActiveTab | 'sop') => void;
  daysInMonth?: number;
}

interface TabItem {
  id: ActiveTab | 'sop';
  label: string;
  shortLabel: string;
  icon: LucideIcon;
}

export const Navigation: React.FC<NavigationProps> = ({
  activeTab,
  onTabChange,
  daysInMonth = 31,
}) => {
  const tabs: TabItem[] = [
    { id: 'overview', label: 'Ringkasan & Tren', shortLabel: 'Ringkasan', icon: LayoutDashboard },
    { id: 'ekspedisi', label: 'Ekspedisi (18 Kurir)', shortLabel: 'Ekspedisi', icon: Truck },
    { id: 'staff', label: 'Produktivitas Staff', shortLabel: 'Staff', icon: Users },
    {
      id: 'matrix',
      label: `Spreadsheet Matrix (${daysInMonth} Hari)`,
      shortLabel: `Matrix (${daysInMonth}h)`,
      icon: TableProperties,
    },
    { id: 'sop', label: 'SOP & Regulasi Gudang', shortLabel: 'SOP', icon: ClipboardCheck },
  ];

  return (
    <>
      {/* Desktop: Hover-expand left sidebar (collapsed 60px -> expands to 236px on hover) */}
      <aside
        aria-label="Sidebar Navigasi ScentPack"
        className="hidden md:flex flex-col fixed inset-y-0 left-0 z-40 w-[60px] hover:w-[236px] group bg-white dark:bg-zinc-900 border-r border-zinc-200 dark:border-zinc-800 hover:shadow-2xl transition-[width,box-shadow] duration-200 ease-out overflow-hidden select-none"
      >
        {/* Brand Row */}
        <div className="h-[60px] px-3 flex items-center gap-3 border-b border-zinc-100 dark:border-zinc-800 shrink-0">
          <img
            src={scentpackLogo}
            alt="ScentPack Logo"
            className="h-9 w-9 rounded-lg object-cover shrink-0"
          />
          <div className="min-w-0 opacity-0 group-hover:opacity-100 transition-opacity duration-150 whitespace-nowrap">
            <div className="text-sm font-bold text-zinc-900 dark:text-zinc-50 leading-tight">
              ScentPack
            </div>
            <div className="text-[10px] font-medium text-emerald-700 dark:text-emerald-400">
              Fulfillment & Ekspedisi
            </div>
          </div>
        </div>

        {/* Navigation Links */}
        <nav
          role="tablist"
          aria-label="Menu Utama"
          className="flex-1 py-3 px-2 space-y-1 overflow-y-auto overflow-x-hidden"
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
                title={tab.label}
                onClick={() => onTabChange(tab.id)}
                className={`w-full flex items-center gap-3 px-2.5 py-2.5 rounded-xl text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-emerald-700 text-white dark:bg-emerald-600 shadow-xs'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                }`}
              >
                <Icon
                  className={`w-[18px] h-[18px] shrink-0 ${
                    isActive ? 'text-white' : 'text-zinc-500 dark:text-zinc-400'
                  }`}
                />
                <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-150 truncate">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Bottom hint */}
        <div className="p-3 border-t border-zinc-100 dark:border-zinc-800 text-[10px] text-zinc-400 dark:text-zinc-500 whitespace-nowrap overflow-hidden">
          <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-150">
            SCENTPLUS Fulfillment
          </span>
        </div>
      </aside>

      {/* Mobile: Compact horizontal tab strip */}
      <div className="md:hidden border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 transition-colors">
        <div className="px-4">
          <nav
            role="tablist"
            aria-label="Navigasi Mobile ScentPack"
            className="flex items-center gap-1.5 overflow-x-auto py-2 -mb-px"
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
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-emerald-700 text-white shadow-xs'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{tab.shortLabel}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>
    </>
  );
};
