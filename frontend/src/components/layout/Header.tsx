import React from "react";
import { BellIcon, UserCircleIcon } from "@heroicons/react/24/outline";
import { useAuth } from "../../context/AuthContext";
import { Menu } from "@headlessui/react";

const Header: React.FC = () => {
  const { user, logout } = useAuth();

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Welcome back</h1>
          <p className="text-sm text-gray-500">
            Manage your finances effortlessly
          </p>
        </div>

        <div className="flex items-center space-x-4">
          {/* Notifications */}
          <button
            title="View notifications"
            aria-label="View notifications"
            className="relative p-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <BellIcon className="h-6 w-6" aria-hidden="true" />
            <span className="sr-only">View notifications</span>
            <span
              aria-hidden="true"
              className="absolute top-1 right-1 h-2 w-2 bg-danger rounded-full"
            ></span>
          </button>

          {/* User Menu */}
          <Menu as="div" className="relative">
            <Menu.Button className="flex items-center space-x-2 text-gray-700 hover:text-gray-900 transition-colors">
              <UserCircleIcon className="h-8 w-8" />
              <span className="font-medium">{user?.firstName}</span>
            </Menu.Button>

            <Menu.Items className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-10">
              <Menu.Item>
                {({ active }) => (
                  <button
                    onClick={logout}
                    className={`${
                      active ? "bg-gray-100" : ""
                    } block w-full text-left px-4 py-2 text-sm text-gray-700`}
                  >
                    Sign out
                  </button>
                )}
              </Menu.Item>
            </Menu.Items>
          </Menu>
        </div>
      </div>
    </header>
  );
};

export default Header;
