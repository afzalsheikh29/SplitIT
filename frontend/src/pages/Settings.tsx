import React, { useState } from "react";
import Layout from "../components/layout/Layout";
import Card from "../components/common/Card";
import Button from "../components/common/Button";
import Input from "../components/common/Input";
import { 
  UserIcon, 
  BellIcon, 
  PaintBrushIcon,
  GlobeAltIcon,
  ShieldCheckIcon,
  CreditCardIcon
} from "@heroicons/react/24/outline";
import toast from "react-hot-toast";

const Settings: React.FC = () => {
  // Profile Settings
  const [firstName, setFirstName] = useState("John");
  const [lastName, setLastName] = useState("Doe");
  const [email, setEmail] = useState("john.doe@example.com");

  // Notifications
  const [transactionAlerts, setTransactionAlerts] = useState(true);
  const [budgetAlerts, setBudgetAlerts] = useState(true);
  const [recurringReminders, setRecurringReminders] = useState(false);
  const [emailNotifications, setEmailNotifications] = useState(false);

  // Appearance
  const [theme, setTheme] = useState("Light");
  const [currency, setCurrency] = useState("USD ($)");

  // Regional
  const [timezone, setTimezone] = useState("Eastern Time (UTC -5)");
  const [dateFormat, setDateFormat] = useState("MM/DD/YYYY");

  // Security
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Profile settings saved successfully!");
  };

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match!");
      return;
    }
    toast.success("Password updated successfully!");
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
  };

  const handleExportData = () => {
    toast.success("Exporting your data...");
  };

  const handleSignOut = () => {
    toast.success("Signing out...");
  };

  const handleDeleteAccount = () => {
    if (
      window.confirm(
        "Are you sure you want to delete your account? This action cannot be undone."
      )
    ) {
      toast.error("Account deleted");
    }
  };

  return (
    <Layout>
      <div className="space-y-6 max-w-4xl">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage your account settings, preferences, and application configuration.
          </p>
        </div>

        {/* Profile Settings */}
        <Card className="p-6">
          <div className="flex items-center space-x-3 mb-6">
            <UserIcon className="h-5 w-5 text-gray-700" />
            <h2 className="text-lg font-semibold text-gray-900">
              Profile Settings
            </h2>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="First Name"
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="John"
              />
              <Input
                label="Last Name"
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Doe"
              />
            </div>

            <Input
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="john.doe@example.com"
            />

            <Button type="submit" variant="black">
              Save Changes
            </Button>
          </form>
        </Card>

        {/* Notifications */}
        <Card className="p-6">
          <div className="flex items-center space-x-3 mb-6">
            <BellIcon className="h-5 w-5 text-gray-700" />
            <h2 className="text-lg font-semibold text-gray-900">
              Notifications
            </h2>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between py-3 border-b border-gray-200">
              <div>
                <p className="text-sm font-medium text-gray-900">
                  Transaction Alerts
                </p>
                <p className="text-sm text-gray-600">
                  Get notified when new transactions are added
                </p>
              </div>
              <button
                onClick={() => setTransactionAlerts(!transactionAlerts)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  transactionAlerts ? "bg-black" : "bg-gray-300"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    transactionAlerts ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between py-3 border-b border-gray-200">
              <div>
                <p className="text-sm font-medium text-gray-900">
                  Budget Alerts
                </p>
                <p className="text-sm text-gray-600">
                  Receive alerts when you exceed your budget
                </p>
              </div>
              <button
                onClick={() => setBudgetAlerts(!budgetAlerts)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  budgetAlerts ? "bg-black" : "bg-gray-300"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    budgetAlerts ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between py-3 border-b border-gray-200">
              <div>
                <p className="text-sm font-medium text-gray-900">
                  Recurring Reminders
                </p>
                <p className="text-sm text-gray-600">
                  Reminders for upcoming recurring transactions
                </p>
              </div>
              <button
                onClick={() =>
                  setRecurringReminders(!recurringReminders)
                }
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  recurringReminders ? "bg-black" : "bg-gray-300"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    recurringReminders ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between py-3">
              <div>
                <p className="text-sm font-medium text-gray-900">
                  Email Notifications
                </p>
                <p className="text-sm text-gray-600">
                  Receive email summaries and updates
                </p>
              </div>
              <button
                onClick={() =>
                  setEmailNotifications(!emailNotifications)
                }
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  emailNotifications ? "bg-black" : "bg-gray-300"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    emailNotifications ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>
          </div>
        </Card>

        {/* Appearance */}
        <Card className="p-6">
          <div className="flex items-center space-x-3 mb-6">
            <PaintBrushIcon className="h-5 w-5 text-gray-700" />
            <h2 className="text-lg font-semibold text-gray-900">
              Appearance
            </h2>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Theme
              </label>
              <select
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-gray-200 bg-gray-50 text-xs text-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-300 focus:border-gray-300"
              >
                <option>Light</option>
                <option>Dark</option>
                <option>System</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Currency
              </label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-gray-200 bg-gray-50 text-xs text-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-300 focus:border-gray-300"
              >
                <option>USD ($)</option>
                <option>EUR (€)</option>
                <option>GBP (£)</option>
                <option>JPY (¥)</option>
              </select>
            </div>
          </div>
        </Card>

        {/* Regional Settings */}
        <Card className="p-6">
          <div className="flex items-center space-x-3 mb-6">
            <GlobeAltIcon className="h-5 w-5 text-gray-700" />
            <h2 className="text-lg font-semibold text-gray-900">
              Regional Settings
            </h2>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Timezone
              </label>
              <select
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-gray-200 bg-gray-50 text-xs text-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-300 focus:border-gray-300"
              >
                <option>Eastern Time (UTC -5)</option>
                <option>Central Time (UTC -6)</option>
                <option>Mountain Time (UTC -7)</option>
                <option>Pacific Time (UTC -8)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date Format
              </label>
              <select
                value={dateFormat}
                onChange={(e) => setDateFormat(e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-gray-200 bg-gray-50 text-xs text-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-300 focus:border-gray-300"
              >
                <option>MM/DD/YYYY</option>
                <option>DD/MM/YYYY</option>
                <option>YYYY-MM-DD</option>
              </select>
            </div>
          </div>
        </Card>

        {/* Security */}
        <Card className="p-6">
          <div className="flex items-center space-x-3 mb-6">
            <ShieldCheckIcon className="h-5 w-5 text-gray-700" />
            <h2 className="text-lg font-semibold text-gray-900">
              Security
            </h2>
          </div>

          <form onSubmit={handleUpdatePassword} className="space-y-4">
            <Input
              label="Current Password"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Enter current password"
            />

            <Input
              label="New Password"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Enter new password"
            />

            <Input
              label="Confirm New Password"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm new password"
            />

            <Button type="submit" variant="black">
              Update Password
            </Button>
          </form>

          <div className="mt-6 pt-6 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-900">
                  Two-Factor Authentication
                </p>
                <p className="text-sm text-gray-600">
                  Add an extra layer of security
                </p>
              </div>
              <Button variant="outline">Enable</Button>
            </div>
          </div>
        </Card>

        {/* Subscription & Billing */}
        <Card className="p-6">
          <div className="flex items-center space-x-3 mb-6">
            <CreditCardIcon className="h-5 w-5 text-gray-700" />
            <h2 className="text-lg font-semibold text-gray-900">
              Subscription & Billing
            </h2>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between py-3">
              <div>
                <p className="text-sm font-medium text-gray-900">
                  Current Plan
                </p>
                <p className="text-sm text-gray-600">Free Plan</p>
              </div>
              <Button variant="outline">View Plans</Button>
            </div>

            <div className="flex items-center justify-between py-3 pt-4 border-t border-gray-200">
              <div>
                <p className="text-sm font-medium text-gray-900">
                  Payment Method
                </p>
                <div className="flex items-center space-x-2 mt-1">
                  <CreditCardIcon className="h-4 w-4 text-gray-400" />
                  <p className="text-sm text-gray-600">
                    No payment method added
                  </p>
                </div>
              </div>
              <Button variant="outline">Add</Button>
            </div>
          </div>
        </Card>

        {/* Danger Zone */}
        <Card className="p-6 border-red-200">
          <h2 className="text-lg font-semibold text-red-600 mb-6">
            Danger Zone
          </h2>

          <div className="space-y-4">
            <div className="flex items-center justify-between py-3 border-b border-gray-200">
              <div>
                <p className="text-sm font-medium text-gray-900">
                  Export Data
                </p>
                <p className="text-sm text-gray-600">
                  Download all your transaction data
                </p>
              </div>
              <Button variant="outline" onClick={handleExportData}>
                Export
              </Button>
            </div>

            <div className="flex items-center justify-between py-3 border-b border-gray-200">
              <div>
                <p className="text-sm font-medium text-gray-900">
                  Sign Out
                </p>
                <p className="text-sm text-gray-600">
                  Sign out from your account
                </p>
              </div>
              <Button variant="outline" onClick={handleSignOut}>
                Sign Out
              </Button>
            </div>

            <div className="flex items-center justify-between py-3">
              <div>
                <p className="text-sm font-medium text-gray-900">
                  Delete Account
                </p>
                <p className="text-sm text-gray-600">
                  Permanently delete your account and all data
                </p>
              </div>
              <Button
                variant="black"
                onClick={handleDeleteAccount}
                className="bg-red-600 hover:bg-red-700"
              >
                Delete
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </Layout>
  );
};

export default Settings;
