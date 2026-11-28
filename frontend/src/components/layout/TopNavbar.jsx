import React, { useState, useRef, useEffect } from 'react';
import { Menu, ChevronDown, User, Settings, LogOut, Calendar } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';
import NotificationBell from '../notifications/NotificationBell';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const TopNavbar = ({
  title,
  subtitle,
  onOpenMobile,
  selectedMonth,
  selectedYear,
  onPeriodChange,
}) => {
  const { user, logout } = useAuth();
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close profile dropdown on outside click
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setUserDropdownOpen(false);
      }
    };
    if (userDropdownOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [userDropdownOpen]);

  // Generate recent 3 years
  const currentActualYear = new Date().getFullYear();
  const years = [currentActualYear - 1, currentActualYear, currentActualYear + 1];

  return (
    <header className="sticky top-0 z-20 bg-sidebar/80 backdrop-blur-md border-b border-border px-4 sm:px-6 py-3.5 flex items-center justify-between">
      {/* Left: Mobile Toggle & Page Title */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobile}
          className="md:hidden p-2 rounded-lg bg-card border border-border text-secondaryText hover:text-primaryText"
          aria-label="Toggle navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div>
          <h1 className="text-base sm:text-lg font-bold text-primaryText tracking-tight">
            {title}
          </h1>
          {subtitle && (
            <p className="text-xs text-secondaryText hidden sm:block mt-0.5">{subtitle}</p>
          )}
        </div>
      </div>

      {/* Right: Period selector + Notification Bell + User Profile */}
      <div className="flex items-center gap-2.5 sm:gap-3.5">
        {/* Month & Year Filter (if period handlers provided) */}
        {onPeriodChange && selectedMonth && selectedYear && (
          <div className="flex items-center gap-1.5 bg-card border border-border rounded-lg px-2.5 py-1.5 shadow-sm text-xs">
            <Calendar className="w-3.5 h-3.5 text-accent shrink-0 hidden sm:block" />
            <select
              value={selectedMonth}
              onChange={(e) => onPeriodChange(parseInt(e.target.value, 10), selectedYear)}
              className="bg-transparent text-primaryText font-medium focus:outline-none cursor-pointer"
            >
              {MONTH_NAMES.map((m, idx) => (
                <option key={m} value={idx + 1} className="bg-card text-primaryText">
                  {m.slice(0, 3)}
                </option>
              ))}
            </select>
            <span className="text-border">/</span>
            <select
              value={selectedYear}
              onChange={(e) => onPeriodChange(selectedMonth, parseInt(e.target.value, 10))}
              className="bg-transparent text-primaryText font-medium focus:outline-none cursor-pointer"
            >
              {years.map((y) => (
                <option key={y} value={y} className="bg-card text-primaryText">
                  {y}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Notifications */}
        <NotificationBell />

        {/* User Profile Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setUserDropdownOpen(!userDropdownOpen)}
            className="flex items-center gap-2 p-1.5 sm:px-2.5 sm:py-1.5 rounded-lg bg-card border border-border hover:bg-elevated transition-colors"
          >
            <div className="w-7 h-7 rounded-full bg-accent/25 border border-accent/40 text-accent flex items-center justify-center font-bold text-xs shrink-0">
              {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>
            <span className="text-xs font-medium text-primaryText hidden md:block max-w-[100px] truncate">
              {user?.name || 'User'}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-secondaryText hidden sm:block" />
          </button>

          {userDropdownOpen && (
            <div className="absolute right-0 mt-2 w-52 rounded-xl bg-card border border-border shadow-dropdown z-50 py-1.5 animate-in fade-in zoom-in-95 duration-100">
              <div className="px-4 py-2 border-b border-border/80">
                <p className="text-xs font-semibold text-primaryText truncate">{user?.name}</p>
                <p className="text-[11px] text-secondaryText truncate">{user?.email}</p>
                <span className="inline-block mt-1 text-[10px] bg-elevated px-1.5 py-0.5 rounded text-accent font-mono">
                  Currency: {user?.currency || 'INR'}
                </span>
              </div>

              <Link
                to="/settings"
                onClick={() => setUserDropdownOpen(false)}
                className="flex items-center gap-2.5 px-4 py-2 text-xs text-secondaryText hover:text-primaryText hover:bg-elevated transition-colors"
              >
                <Settings className="w-4 h-4" />
                Account Settings
              </Link>

              <button
                onClick={() => {
                  setUserDropdownOpen(false);
                  logout();
                }}
                className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-danger hover:bg-danger/10 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default TopNavbar;
