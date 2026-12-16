import React, { useState } from 'react';
import {
  LayoutDashboard,
  Truck,
  Users,
  TableProperties,
  ClipboardCheck,
  ScanBarcode,
  History,
  FileText,
  Menu,
  X,
  Warehouse,
} from 'lucide-react';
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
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
          <div
            className="h-9 w-9 bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 rounded-xl flex items-center justify-center border border-blue-100/60 dark:border-blue-900/50 shadow-sm shrink-0"
            aria-hidden="true"
          >
            <Warehouse className="w-5 h-5" />
          </div>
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

      {/* Mobile: Thumb-friendly Bottom Navigation Bar + Full Menu Drawer */}
      <nav
        aria-label="Navigasi Mobile ScentPack"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md border-t border-zinc-200 dark:border-zinc-800 px-2 pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-5 gap-1 py-1.5">
          {(
            [
              { id: 'scan' as const, label: 'Scan', icon: ScanBarcode },
              { id: 'monitoring' as const, label: 'Monitor', icon: FactCheckIcon },
              { id: 'laporan' as const, label: 'Laporan', icon: FileText },
              { id: 'overview' as const, label: 'Analitik', icon: LayoutDashboard },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onTabChange(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl text-[10px] font-semibold transition-colors cursor-pointer ${
                  isActive
                    ? 'text-blue-600 dark:text-blue-400 bg-blue-50/80 dark:bg-blue-950/50'
                    : 'text-zinc-500 dark:text-zinc-400'
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl text-[10px] font-semibold transition-colors cursor-pointer ${
              mobileMenuOpen
                ? 'text-blue-600 dark:text-blue-400 bg-blue-50/80 dark:bg-blue-950/50'
                : 'text-zinc-500 dark:text-zinc-400'
            }`}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            <span>Menu</span>
          </button>
        </div>
      </nav>

      {/* Mobile Full Menu Bottom Sheet */}
      {mobileMenuOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 bg-zinc-950/60 backdrop-blur-xs flex items-end"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="w-full bg-white dark:bg-zinc-900 rounded-t-2xl border-t border-zinc-200 dark:border-zinc-800 p-4 pb-6 max-h-[80vh] overflow-y-auto space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div
                  className="h-8 w-8 bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 rounded-xl flex items-center justify-center border border-blue-100/60 dark:border-blue-900/50 shadow-sm shrink-0"
                  aria-hidden="true"
                >
                  <Warehouse className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-sm font-bold text-zinc-900 dark:text-zinc-50">ScentPack</div>
                  <div className="text-[10px] text-blue-600 dark:text-blue-400 font-medium">
                    Sortir &amp; Fulfillment
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-1.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 px-1">
                Operasional Sortir
              </div>
              <div className="grid grid-cols-2 gap-2">
                {operasionalTabs.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        onTabChange(tab.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold border text-left transition-colors ${
                        isActive
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-zinc-50 dark:bg-zinc-800/70 text-zinc-700 dark:text-zinc-200 border-zinc-200 dark:border-zinc-700'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 px-1">
                Analitik &amp; Laporan
              </div>
              <div className="grid grid-cols-2 gap-2">
                {analitikTabs.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        onTabChange(tab.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold border text-left transition-colors ${
                        isActive
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-zinc-50 dark:bg-zinc-800/70 text-zinc-700 dark:text-zinc-200 border-zinc-200 dark:border-zinc-700'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{tab.shortLabel}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
