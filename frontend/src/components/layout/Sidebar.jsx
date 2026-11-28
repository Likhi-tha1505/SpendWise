import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  ArrowLeftRight,
  PieChart,
  BarChart3,
  Target,
  FileText,
  Settings,
  LogOut,
  Wallet,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const NAV_ITEMS = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Transactions', path: '/transactions', icon: ArrowLeftRight },
  { name: 'Budgets', path: '/budgets', icon: PieChart },
  { name: 'Analytics', path: '/analytics', icon: BarChart3 },
  { name: 'Savings Goals', path: '/goals', icon: Target },
  { name: 'Reports', path: '/reports', icon: FileText },
  { name: 'Settings', path: '/settings', icon: Settings },
];

const Sidebar = ({ isMobileOpen, onCloseMobile }) => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const sidebarContent = (
    <div className="flex flex-col h-full bg-sidebar border-r border-border select-none">
      {/* Brand Header */}
      <div className="flex items-center justify-between px-6 py-5 border-b border-border/80">
        <NavLink to="/dashboard" className="flex items-center gap-3 group">
          <div className="w-9 h-9 rounded-xl bg-accent/20 border border-accent/40 flex items-center justify-center text-accent group-hover:bg-accent group-hover:text-white transition-all shadow-sm">
            <Wallet className="w-5 h-5" />
          </div>
          <div>
            <span className="text-base font-bold tracking-tight text-primaryText font-sans block leading-none">
              SpendWise
            </span>
            <span className="text-[10px] uppercase tracking-wider text-secondaryText block mt-1 font-medium">
              Fintech Platform
            </span>
          </div>
        </NavLink>

        {/* Mobile close button */}
        <button
          onClick={onCloseMobile}
          className="md:hidden text-secondaryText hover:text-primaryText p-1 rounded-lg hover:bg-elevated"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <div className="px-3 pb-2 text-[11px] font-semibold tracking-wider uppercase text-secondaryText/70">
          Navigation
        </div>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onCloseMobile}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                isActive
                  ? 'bg-accent/15 text-accent font-semibold border border-accent/30 shadow-sm'
                  : 'text-secondaryText hover:text-primaryText hover:bg-elevated/60'
              }`}
            >
              <Icon className={`w-4.5 h-4.5 ${isActive ? 'text-accent' : 'text-secondaryText'}`} />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </div>

      {/* User Section & Logout */}
      <div className="p-3 border-t border-border/80">
        <div className="flex items-center justify-between p-2 rounded-lg bg-elevated/50 border border-border/60">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-accent/25 border border-accent/30 text-accent flex items-center justify-center font-semibold text-xs shrink-0">
              {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-primaryText truncate">{user?.name || 'User'}</p>
              <p className="text-[11px] text-secondaryText truncate">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={logout}
            title="Log out"
            className="p-1.5 text-secondaryText hover:text-danger hover:bg-danger/10 rounded-md transition-colors shrink-0"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop static sidebar */}
      <aside className="hidden md:flex w-64 flex-col fixed inset-y-0 left-0 z-30">
        {sidebarContent}
      </aside>

      {/* Mobile drawer with backdrop */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-[#060A14]/80 backdrop-blur-sm transition-opacity"
            onClick={onCloseMobile}
          />
          <div className="relative w-64 max-w-[80vw] h-full shadow-2xl z-10 animate-in slide-in-from-left duration-200">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};

export default Sidebar;
