import React, { useEffect, useState } from "react";
import Layout from "../components/layout/Layout";
import Card from "../components/common/Card";
import {
  MagnifyingGlassIcon,
  FunnelIcon,
  PencilIcon,
  TrashIcon,
  DocumentIcon,
  ArrowPathIcon,
} from "@heroicons/react/24/outline";
import { incomeAPI, IncomeEvent } from "../api/income.api";

// Extend IncomeEvent a bit for UI convenience (doesn't affect backend)
type UITransaction = IncomeEvent & {
  date?: string; // for display if needed
  account?: string;
};

const ManageTransactions: React.FC = () => {
  const [activeTab, setActiveTab] = useState<"income" | "expense">("income");
  const [searchQuery, setSearchQuery] = useState("");

  const [transactions, setTransactions] = useState<UITransaction[]>([]);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    transactionType: "Income",
    date: "26-11-2025",
    incomeSource: "",
    amount: 0,
    description: "",
    receivedInAccount: "",
    paymentMethod: "",
    recurringTransaction: false,
    receipt: null as File | null,
  });

  const getUserId = () => {
    try {
      const raw = localStorage.getItem("user");
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed.id || parsed.userId || null;
    } catch {
      return null;
    }
  };

  const loadTransactions = async () => {
    const userId = getUserId();
    if (!userId) return;

    setLoading(true);
    try {
      const res = await incomeAPI.getAll(userId);
      // res is { success, count, data: IncomeEvent[] }
      if (res && Array.isArray(res.data)) {
        const mapped: UITransaction[] = res.data.map((t: IncomeEvent) => ({
          ...t,
          // 🔥 normalize amount so everywhere else it’s always a number
          amount: Number((t as any).amount || 0),
          date: t.createdAt,
          account: t.sourceName,
        }));
        setTransactions(mapped);
      }
    } catch (err) {
      console.error("Failed to load income events:", err);
    } finally {
      setLoading(false);
    }
  };

  // Load entries on mount
  useEffect(() => {
    loadTransactions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleInputChange = (e: React.ChangeEvent<any>) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        type === "checkbox"
          ? checked
          : type === "number"
          ? Number(value)
          : value,
    }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFormData((prev) => ({ ...prev, receipt: e.target.files![0] }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const userId = getUserId();
    if (!userId) {
      alert("Authentication error. Please log in again.");
      return;
    }

    try {
      const amount = Number(formData.amount || 0);
      if (!amount || amount <= 0) {
        alert("Amount must be greater than 0");
        return;
      }

      const payload = {
        userId,
        amount,
        description: formData.description,
        category:
          formData.incomeSource ||
          (activeTab === "income" ? "Income" : "Expense"),
        sourceName: formData.receivedInAccount || undefined, // maps to source_name
        status: "received" as const, // maps to status column
        date: formData.date, // optional
      };

      await incomeAPI.createEvent(payload);

      await loadTransactions();

      setFormData({
        transactionType: activeTab === "income" ? "Income" : "Expense",
        date: "26-11-2025",
        incomeSource: "",
        amount: 0,
        description: "",
        receivedInAccount: "",
        paymentMethod: "",
        recurringTransaction: false,
        receipt: null,
      });
    } catch (err: any) {
      console.error(
        "Failed to create income event:",
        err?.response?.data || err
      );
      alert(
        err?.response?.data?.message ||
          "Failed to save transaction. Please try again."
      );
    }
  };

  const handleCancel = () => {
    setFormData({
      transactionType: "Income",
      date: "26-11-2025",
      incomeSource: "",
      amount: 0,
      description: "",
      receivedInAccount: "",
      paymentMethod: "",
      recurringTransaction: false,
      receipt: null,
    });
  };

  const handleTabClick = (tab: "income" | "expense") => {
    setActiveTab(tab);
    setFormData((prev) => ({
      ...prev,
      transactionType: tab === "income" ? "Income" : "Expense",
    }));
  };

  const filteredTransactions = transactions.filter((t) => {
    const q = searchQuery.toLowerCase();
    return (
      (t.category || "").toLowerCase().includes(q) ||
      (t.description || "").toLowerCase().includes(q) ||
      (t.account || t.sourceName || "").toLowerCase().includes(q)
    );
  });

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return "-";
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString();
  };

  return (
    <Layout>
      <div className="space-y-6 px-4 sm:px-6 lg:px-8 py-6 max-w-6xl mx-auto">
        {/* Header + tabs + search */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-xl lg:text-2xl font-semibold text-gray-900">
              Manage Transactions
            </h1>
            <div className="mt-3 flex items-center gap-6">
              <nav className="flex gap-4 text-sm" aria-label="tabs">
                <button
                  type="button"
                  onClick={() => handleTabClick("income")}
                  className={`pb-3 ${
                    activeTab === "income" ? "text-blue-600" : "text-gray-500"
                  } relative`}
                >
                  Add Income
                  {activeTab === "income" && (
                    <span className="absolute -bottom-3 left-0 right-0 h-0.5 bg-blue-600 rounded" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleTabClick("expense")}
                  className={`pb-3 ${
                    activeTab === "expense" ? "text-blue-600" : "text-gray-500"
                  } relative`}
                >
                  Add Expense
                  {activeTab === "expense" && (
                    <span className="absolute -bottom-3 left-0 right-0 h-0.5 bg-blue-600 rounded" />
                  )}
                </button>
              </nav>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full lg:w-auto">
            <div className="flex-1">
              <div className="relative">
                <label htmlFor="transactionSearch" className="sr-only">
                  Search transactions
                </label>
                <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  id="transactionSearch"
                  type="text"
                  placeholder="Search transactions..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full lg:w-[420px] pl-10 pr-4 py-3 rounded-full bg-gray-50 border border-transparent focus:outline-none focus:ring-2 focus:ring-blue-200 text-sm"
                />
              </div>
            </div>

            <button
              type="button"
              className="hidden sm:inline-flex items-center gap-2 px-3 py-2 border border-gray-200 rounded-lg bg-white text-sm hover:bg-gray-50"
            >
              <FunnelIcon className="h-4 w-4 text-gray-600" />
              <span className="text-gray-700">Filter</span>
            </button>
          </div>
        </div>

        {/* Main content: form on top, table below */}
        <div className="space-y-6">
          {/* Form Card */}
          <Card className="p-4 sm:p-6">
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-gray-900">
                Add New {activeTab === "income" ? "Income" : "Expense"}
              </h2>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label
                      htmlFor="transactionType"
                      className="block text-sm text-gray-700 mb-2"
                    >
                      Transaction Type
                    </label>
                    <input
                      id="transactionType"
                      readOnly
                      name="transactionType"
                      value={formData.transactionType}
                      onChange={handleInputChange}
                      className="w-full px-3 sm:px-4 py-2 sm:py-3 rounded-lg bg-gray-50 border border-transparent text-sm"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="date"
                      className="block text-sm text-gray-700 mb-2"
                    >
                      Date
                    </label>
                    <input
                      id="date"
                      name="date"
                      value={formData.date}
                      onChange={handleInputChange}
                      className="w-full px-3 sm:px-4 py-2 sm:py-3 rounded-lg bg-gray-50 border border-transparent text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label
                      htmlFor="incomeSource"
                      className="block text-sm text-gray-700 mb-2"
                    >
                      {activeTab === "income"
                        ? "Income Source"
                        : "Expense Category"}
                    </label>
                    <select
                      id="incomeSource"
                      name="incomeSource"
                      value={formData.incomeSource}
                      onChange={handleInputChange}
                      className="w-full px-3 sm:px-4 py-2 sm:py-3 rounded-lg bg-white border border-gray-200 text-sm"
                    >
                      <option value="">Select category...</option>
                      <option value="salary">Salary</option>
                      <option value="freelance">Freelance</option>
                      <option value="investment">Investment</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="amount"
                      className="block text-sm text-gray-700 mb-2"
                    >
                      Amount
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 text-gray-500">
                        $
                      </span>
                      <input
                        id="amount"
                        type="number"
                        name="amount"
                        value={formData.amount}
                        onChange={handleInputChange}
                        className="w-full pl-8 sm:pl-10 pr-4 py-2 sm:py-3 rounded-lg bg-gray-50 border border-transparent text-sm"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="description"
                    className="block text-sm text-gray-700 mb-2"
                  >
                    Description
                  </label>
                  <textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows={3}
                    className="w-full px-3 sm:px-4 py-2 sm:py-3 rounded-lg bg-gray-50 border border-transparent text-sm"
                    placeholder="Add notes about this transaction..."
                  />
                </div>

                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label
                      htmlFor="receivedInAccount"
                      className="block text-sm text-gray-700 mb-2"
                    >
                      {activeTab === "income"
                        ? "Received In Account"
                        : "Paid From Account"}
                    </label>
                    <select
                      id="receivedInAccount"
                      name="receivedInAccount"
                      value={formData.receivedInAccount}
                      onChange={handleInputChange}
                      className="w-full px-3 sm:px-4 py-2 sm:py-3 rounded-lg bg-white border border-gray-200 text-sm"
                    >
                      <option value="">Select account...</option>
                      <option value="bank">Bank</option>
                      <option value="cash">Cash</option>
                      <option value="paypal">PayPal</option>
                      <option value="stripe">Stripe</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="paymentMethod"
                      className="block text-sm text-gray-700 mb-2"
                    >
                      Payment Method
                    </label>
                    <select
                      id="paymentMethod"
                      name="paymentMethod"
                      value={formData.paymentMethod}
                      onChange={handleInputChange}
                      className="w-full px-3 sm:px-4 py-2 sm:py-3 rounded-lg bg-white border border-gray-200 text-sm"
                    >
                      <option value="">Select payment method...</option>
                      <option value="bank_transfer">Bank Transfer</option>
                      <option value="cash">Cash</option>
                      <option value="check">Check</option>
                      <option value="online">Online Payment</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-gray-100 pt-3">
                  <label
                    htmlFor="recurringTransaction"
                    className="flex items-center gap-3 text-sm text-gray-700"
                  >
                    <div className="flex items-center gap-2">
                      <ArrowPathIcon className="h-4 w-4 sm:h-5 sm:w-5 text-gray-600" />
                      <span>Recurring Transaction</span>
                    </div>
                  </label>
                  <div className="inline-flex items-center cursor-pointer">
                    <input
                      id="recurringTransaction"
                      type="checkbox"
                      name="recurringTransaction"
                      checked={formData.recurringTransaction}
                      onChange={handleInputChange}
                      className="sr-only peer"
                    />
                    <div className="w-10 h-5 sm:w-11 sm:h-6 bg-gray-200 rounded-full peer-checked:bg-blue-600 relative after:absolute after:top-0.5 after:left-0.5 after:bg-white after:w-4 after:h-4 sm:after:w-5 sm:after:h-5 after:rounded-full peer-checked:after:translate-x-5 sm:peer-checked:after:translate-x-full transition-all" />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="receipt"
                    className="block text-sm text-gray-700 mb-2"
                  >
                    Attach Receipt
                  </label>
                  <label
                    htmlFor="receipt"
                    className="flex items-center gap-3 px-3 sm:px-4 py-2 sm:py-3 rounded-lg border-2 border-dashed border-gray-200 cursor-pointer bg-white"
                  >
                    <DocumentIcon className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400" />
                    <span className="text-sm text-gray-600 flex-1 truncate">
                      {formData.receipt
                        ? formData.receipt.name
                        : "Choose File - No file chosen"}
                    </span>
                    <input
                      id="receipt"
                      type="file"
                      onChange={handleFileChange}
                      className="hidden"
                      accept="image/*,.pdf"
                    />
                  </label>
                </div>

                <div className="flex gap-3 justify-start pt-1">
                  <button
                    type="submit"
                    className="flex-1 sm:flex-none px-4 sm:px-5 py-2.5 bg-black text-white rounded-lg text-sm hover:bg-gray-900"
                  >
                    Save {activeTab === "income" ? "Income" : "Expense"}
                  </button>
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="flex-1 sm:flex-none px-4 sm:px-5 py-2.5 bg-white border border-gray-200 rounded-lg text-sm hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </Card>

          {/* Transactions Table Card */}
          <Card className="p-4 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                All Transactions
              </h3>
              <div className="text-sm text-gray-500">
                {loading
                  ? "Loading..."
                  : `${filteredTransactions.length} transactions`}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-transparent text-gray-600">
                  <tr>
                    <th className="text-left py-3 px-2 sm:px-4">Date</th>
                    <th className="text-left py-3 px-2 sm:px-4">Type</th>
                    <th className="text-left py-3 px-2 sm:px-4">Category</th>
                    <th className="text-left py-3 px-2 sm:px-4">Amount</th>
                    <th className="text-left py-3 px-2 sm:px-4">Account</th>
                    <th className="text-left py-3 px-2 sm:px-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                  {!loading &&
                    filteredTransactions.map((t) => (
                      <tr key={t.id} className="hover:bg-gray-50">
                        <td className="py-3 px-2 sm:px-4 whitespace-nowrap text-xs sm:text-sm">
                          {formatDate(t.date || t.createdAt)}
                        </td>
                        <td className="py-3 px-2 sm:px-4 whitespace-nowrap">
                          <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-blue-100 text-blue-800">
                            {t.status || "Income"}
                          </span>
                        </td>
                        <td className="py-3 px-2 sm:px-4 whitespace-nowrap text-gray-900 text-xs sm:text-sm">
                          {t.category}
                        </td>
                        <td className="py-3 px-2 sm:px-4 whitespace-nowrap font-semibold text-xs sm:text-sm text-green-600">
                          ${Number(t.amount || 0).toFixed(2)}
                        </td>
                        <td className="py-3 px-2 sm:px-4 whitespace-nowrap text-gray-900 text-xs sm:text-sm">
                          {t.account || t.sourceName || "-"}
                        </td>
                        <td className="py-3 px-2 sm:px-4 whitespace-nowrap">
                          <div className="flex items-center gap-1 sm:gap-2">
                            <button
                              type="button"
                              className="p-1 sm:p-1.5 hover:bg-gray-100 rounded"
                              aria-label="Edit transaction"
                              title="Edit transaction"
                            >
                              <PencilIcon className="h-3 w-3 sm:h-4 sm:w-4 text-gray-600" />
                            </button>
                            <button
                              type="button"
                              className="p-1 sm:p-1.5 hover:bg-red-50 rounded"
                              aria-label="Delete transaction"
                              title="Delete transaction"
                            >
                              <TrashIcon className="h-3 w-3 sm:h-4 sm:w-4 text-red-600" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}

                  {loading && (
                    <tr>
                      <td
                        colSpan={6}
                        className="py-6 text-center text-sm text-gray-500"
                      >
                        Loading transactions...
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </div>
    </Layout>
  );
};

export default ManageTransactions;
