import React, { useState } from 'react';
import Sidebar from './Sidebar';
import TopNavbar from './TopNavbar';

const AppLayout = ({
  children,
  title = 'Dashboard',
  subtitle,
  selectedMonth,
  selectedYear,
  onPeriodChange,
}) => {
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background flex text-primaryText font-sans">
      {/* Sidebar */}
      <Sidebar
        isMobileOpen={isMobileOpen}
        onCloseMobile={() => setIsMobileOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col md:pl-64 min-w-0">
        <TopNavbar
          title={title}
          subtitle={subtitle}
          onOpenMobile={() => setIsMobileOpen(true)}
          selectedMonth={selectedMonth}
          selectedYear={selectedYear}
          onPeriodChange={onPeriodChange}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

export default AppLayout;
