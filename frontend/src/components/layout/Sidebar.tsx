// src/components/layout/Sidebar.tsx
import React from "react";
import { Link, useLocation } from "react-router-dom";
import {
  HomeIcon,
  CurrencyDollarIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  DocumentTextIcon,
  CalendarIcon,
  CogIcon,
  BoltIcon,
  CreditCardIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";

interface SidebarProps {
  isMobileMenuOpen?: boolean;
  closeMobileMenu?: () => void;
  /**
   * Tailwind width class for the sidebar container, e.g. "w-56", "w-64", "w-72"
   * Defaults to "w-64".
   */
  sidebarWidth?: string;
}

const Sidebar: React.FC<SidebarProps> = ({
  isMobileMenuOpen = false,
  closeMobileMenu,
  sidebarWidth = "w-64",
}) => {
  const location = useLocation();

  const menuItems = [
    { name: "Dashboard", path: "/dashboard", icon: HomeIcon },
    { name: "Manage Transactions", path: "/manage-transactions", icon: CurrencyDollarIcon },
    { name: "List Incomes", path: "/incomes", icon: ArrowTrendingUpIcon },
    { name: "List Expenses", path: "/expenses", icon: ArrowTrendingDownIcon },
    { name: "Rules", path: "/rules", icon: DocumentTextIcon },
    { name: "Events", path: "/events", icon: CalendarIcon },
    { name: "Integrations", path: "/integrations", icon: BoltIcon },
    { name: "Subscriptions", path: "/subscriptions", icon: CreditCardIcon },
    { name: "Settings", path: "/settings", icon: CogIcon },
  ];

  return (
    <>
      {/* Fixed Mobile Top Bar (when sidebar is open) */}
      <div
        className={`lg:hidden fixed top-0 left-0 right-0 bg-white border-b z-50 ${
          isMobileMenuOpen ? "" : "hidden"
        }`}
        aria-hidden={!isMobileMenuOpen}
      >
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">
              S
            </div>
            <span className="text-lg font-bold">SplitIT</span>
          </div>

          <button
            onClick={closeMobileMenu}
            className="p-2 rounded-md hover:bg-gray-100"
            aria-label="Close menu"
          >
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* Background overlay for mobile */}
      {isMobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black bg-opacity-40 z-40"
          onClick={closeMobileMenu}
          aria-hidden="true"
        />
      )}

      {/* Sidebar — width configurable via `sidebarWidth` prop */}
      <aside
        className={`
          fixed lg:sticky top-0 left-0 h-screen bg-white 
          ${sidebarWidth} flex flex-col z-50 transform transition-transform duration-300 
          ${isMobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
        `}
        aria-label="Sidebar"
      >
        {/* Mobile logo inside sliding sidebar (visible on mobile when panel slides in) */}
        <div className="flex items-center p-4 lg:hidden">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">
            S
          </div>
          <span className="ml-3 text-lg font-bold">SplitIT</span>
        </div>

        {/* Desktop Logo (visible on lg and up) */}
        <div className="p-6 hidden lg:flex items-center space-x-2">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-lg">S</span>
          </div>
          <span className="text-lg font-bold text-gray-900">SplitIT</span>
        </div>

        {/* Menu */}
        <nav className="flex-1 px-4 pb-6 overflow-y-auto mt-0 lg:mt-0" aria-label="Main navigation">
          {/* Add slight top spacing so menu items don't sit under the fixed mobile header */}
          <div className="lg:hidden h-4" />

          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;

            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={closeMobileMenu}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg mb-1 transition-colors ${
                  isActive ? "bg-blue-50 text-blue-600" : "text-gray-700 hover:bg-gray-100"
                }`}
                aria-current={isActive ? "page" : undefined}
              >
                <Icon className="w-5 h-5" aria-hidden="true" />
                <span className="text-sm font-medium">{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;
