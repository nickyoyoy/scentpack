import React from 'react';
import {
  LayoutDashboard,
  Truck,
  Users,
  TableProperties,
  ClipboardCheck,
  ScanBarcode,
  History,
  FileText,
} from 'lucide-react';
import scentpackLogo from '../assets/logo.png';
import { ActiveTab } from '../types/fulfillment';

type IconComponent = React.ComponentType<{ className?: string }>;

// Ikon meja (menyerupai table_restaurant di gudang-sortir)
const TableMejaIcon: IconComponent = ({ className = '' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M4 7h16l-1.5 4h-13L4 7z" />
    <path d="M7 11l-1.5 8" />
    <path d="M17 11l1.5 8" />
    <path d="M6.3 15h11.4" />
  </svg>
);

// Ikon checklist kotak (menyerupai fact_check di gudang-sortir)
const FactCheckIcon: IconComponent = ({ className = '' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <path d="M7 9h4" />
    <path d="M7 13h4" />
    <path d="M7 17h3" />
    <path d="M13.5 12.5l2 2 3.5-4" />
  </svg>
);

export interface NavigationProps {
  activeTab: ActiveTab | 'sop';
  onTabChange: (tab: ActiveTab | 'sop') => void;
  daysInMonth?: number;
}

interface TabItem {
  id: ActiveTab | 'sop';
  label: string;
  shortLabel: string;
  icon: IconComponent;
  group: 'operasional' | 'analitik';
}

export const Navigation: React.FC<NavigationProps> = ({
  activeTab,
  onTabChange,
  daysInMonth = 31,
}) => {
  const tabs: TabItem[] = [
    { id: 'scan', label: 'Scan Station', shortLabel: 'Scan', icon: ScanBarcode, group: 'operasional' },
    { id: 'history', label: 'History Scan', shortLabel: 'History', icon: History, group: 'operasional' },
    { id: 'meja', label: 'Daftar Meja', shortLabel: 'Meja', icon: TableMejaIcon, group: 'operasional' },
    { id: 'daftar-ekspedisi', label: 'Daftar Ekspedisi', shortLabel: 'Ekspedisi', icon: Truck, group: 'operasional' },
    { id: 'laporan', label: 'Laporan', shortLabel: 'Laporan', icon: FileText, group: 'operasional' },
    { id: 'monitoring', label: 'Monitoring Sortir', shortLabel: 'Monitoring', icon: FactCheckIcon, group: 'operasional' },
    { id: 'overview', label: 'Ringkasan & Tren', shortLabel: 'Ringkasan', icon: LayoutDashboard, group: 'analitik' },
    { id: 'ekspedisi', label: 'Ekspedisi (18 Kurir)', shortLabel: 'Ekspedisi', icon: Truck, group: 'analitik' },
    { id: 'staff', label: 'Produktivitas Staff', shortLabel: 'Staff', icon: Users, group: 'analitik' },
    {
      id: 'matrix',
      label: `Spreadsheet Matrix (${daysInMonth} Hari)`,
      shortLabel: `Matrix (${daysInMonth}h)`,
      icon: TableProperties,
      group: 'analitik',
    },
    { id: 'sop', label: 'SOP & Regulasi Gudang', shortLabel: 'SOP', icon: ClipboardCheck, group: 'analitik' },
  ];

  const operasionalTabs = tabs.filter((t) => t.group === 'operasional');
  const analitikTabs = tabs.filter((t) => t.group === 'analitik');

  const renderDesktopButton = (tab: TabItem) => {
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
        className={`w-full flex items-center gap-3 px-2.5 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
          isActive
            ? 'bg-blue-700 text-white dark:bg-blue-600 shadow-xs'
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
  };

  return (
    <>
      {/* Desktop: Hover-expand left sidebar */}
      <aside
        aria-label="Sidebar Navigasi ScentPack"
        className="hidden md:flex flex-col fixed inset-y-0 left-0 z-40 w-[60px] hover:w-[240px] group bg-white dark:bg-zinc-900 border-r border-zinc-200 dark:border-zinc-800 hover:shadow-2xl transition-[width,box-shadow] duration-200 ease-out overflow-hidden select-none"
      >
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
            <div className="text-[10px] font-medium text-blue-700 dark:text-blue-400">
              Sortir &amp; Fulfillment
            </div>
          </div>
        </div>

        <nav
          role="tablist"
          aria-label="Menu Utama"
          className="flex-1 py-3 px-2 space-y-4 overflow-y-auto overflow-x-hidden"
        >
          <div className="space-y-1">
            <div className="px-2.5 text-[10px] font-bold tracking-wider uppercase text-zinc-400 dark:text-zinc-500 opacity-0 group-hover:opacity-100 transition-opacity duration-150 whitespace-nowrap">
              Operasional Sortir
            </div>
            {operasionalTabs.map(renderDesktopButton)}
          </div>

          <div className="border-t border-zinc-100 dark:border-zinc-800 pt-3 space-y-1">
            <div className="px-2.5 text-[10px] font-bold tracking-wider uppercase text-zinc-400 dark:text-zinc-500 opacity-0 group-hover:opacity-100 transition-opacity duration-150 whitespace-nowrap">
              Analitik &amp; Laporan
            </div>
            {analitikTabs.map(renderDesktopButton)}
          </div>
        </nav>

        <div className="p-3 border-t border-zinc-100 dark:border-zinc-800 text-[10px] text-zinc-400 dark:text-zinc-500 whitespace-nowrap overflow-hidden">
          <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-150">
            SCENTPLUS Warehouse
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
                      ? 'bg-blue-700 text-white shadow-xs'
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
