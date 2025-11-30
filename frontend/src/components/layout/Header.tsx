// src/components/header/Header.tsx
import React, { useState, useRef, useEffect } from "react";
import {
  BellIcon,
  UserCircleIcon,
  Bars3Icon,
  ChevronDownIcon,
} from "@heroicons/react/24/outline";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";

interface HeaderProps {
  onMenuClick?: () => void;
}

const Header: React.FC<HeaderProps> = ({ onMenuClick }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [open, setOpen] = useState(false);
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  // Derive display name: firstName + lastName, fallback to email or "User Menu"
  const displayName =
    user?.firstName || user?.email
      ? `${user?.firstName ?? ""}${user?.lastName ? " " + user.lastName : ""}`.trim() ||
        user?.email
      : "User Menu";

  // Close dropdown on outside click or Escape
  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (
        open &&
        panelRef.current &&
        btnRef.current &&
        !panelRef.current.contains(e.target as Node) &&
        !btnRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const handleLogout = () => {
    logout();
    setOpen(false);
    navigate("/login");
  };

  return (
    <header className="w-full bg-white border-b border-gray-200 px-4 sm:px-6 lg:px-8 py-3 sm:py-4 z-50">
      <div className="flex items-center justify-between">
        {/* Left: hamburger (mobile) + logo placeholder */}
        <div className="flex items-center space-x-3">
          <button
            onClick={onMenuClick}
            className="lg:hidden p-2 text-gray-700 hover:bg-gray-100 rounded-md"
            aria-label="Toggle menu"
          >
            <Bars3Icon className="h-6 w-6" />
          </button>
          {/* optional logo / title */}
          <div className="hidden sm:block text-sm font-semibold text-gray-800">
            {/* Put your logo or app name here */}
          </div>
        </div>

        {/* Right: notifications and user menu */}
        <div className="flex items-center space-x-4 relative">
          <button
            title="View notifications"
            aria-label="View notifications"
            className="relative p-1.5 sm:p-2 text-gray-600 hover:text-gray-900 transition-colors rounded-md"
          >
            <BellIcon
              className="h-5 w-5 sm:h-6 sm:w-6"
              aria-hidden="true"
            />
            <span className="sr-only">View notifications</span>
            <span
              aria-hidden="true"
              className="absolute top-0.5 right-0.5 sm:top-1 sm:right-1 h-2 w-2 bg-red-500 rounded-full"
            />
          </button>

          {/* User menu button */}
          <div className="relative">
            <button
              ref={btnRef}
              onClick={() => setOpen((s) => !s)}
              aria-haspopup="menu"
              aria-expanded={open}
              className="flex items-center space-x-2 text-gray-700 hover:text-gray-900 transition-colors rounded-md px-2 py-1"
              title="User menu"
            >
              <UserCircleIcon className="h-6 w-6 sm:h-8 sm:w-8" />
              <span className="hidden sm:block font-medium text-sm">
                {displayName}
              </span>
              <ChevronDownIcon className="h-4 w-4" />
            </button>

            {/* Dropdown panel */}
            {open && (
              <div
                ref={panelRef}
                role="menu"
                aria-label="User menu"
                className="absolute right-0 mt-2 w-44 bg-white rounded-lg shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none z-40"
              >
                <div className="py-1">
                  <button
                    role="menuitem"
                    onClick={() => {
                      setOpen(false);
                      navigate("/profile");
                    }}
                    className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                  >
                    Profile
                  </button>

                  <button
                    role="menuitem"
                    onClick={() => {
                      setOpen(false);
                      navigate("/settings");
                    }}
                    className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                  >
                    Settings
                  </button>

                  <div className="border-t border-gray-100 my-1" />

                  <button
                    role="menuitem"
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                  >
                    Log out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
