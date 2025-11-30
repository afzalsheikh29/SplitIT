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
} from "@heroicons/react/24/outline";

const Sidebar: React.FC = () => {
  const location = useLocation();

  const menuItems = [
    { name: "Dashboard", path: "/dashboard", icon: HomeIcon },
    {
      name: "Manage Transactions",
      path: "/transactions",
      icon: CurrencyDollarIcon,
    },
    { name: "List Incomes", path: "/incomes", icon: ArrowTrendingUpIcon },
    { name: "List Expenses", path: "/expenses", icon: ArrowTrendingDownIcon },
    { name: "Rules", path: "/rules", icon: DocumentTextIcon },
    { name: "Events", path: "/events", icon: CalendarIcon },
    { name: "Integrations", path: "/integrations", icon: BoltIcon },
    { name: "Subscriptions", path: "/subscriptions", icon: CreditCardIcon },
    { name: "Settings", path: "/settings", icon: CogIcon },
  ];

  return (
    <aside className="w-64 bg-white border-r border-gray-200 h-screen sticky top-0 flex flex-col">
      <div className="p-6">
        <div className="flex items-center space-x-2">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-xl">S</span>
          </div>
          <span className="text-xl font-bold text-gray-900">SplitIT</span>
        </div>
      </div>

      <nav className="flex-1 px-4 pb-4 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;

          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center space-x-3 px-4 py-3 rounded-lg mb-1 transition-colors ${
                isActive
                  ? "bg-blue-50 text-primary"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="font-medium text-sm">{item.name}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
};

export default Sidebar;
