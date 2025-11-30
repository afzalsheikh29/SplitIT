import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../components/layout/Layout";
import Card from "../components/common/Card";
import StatsCard from "../components/dashboard/StatsCard";
import RecentActivity from "../components/dashboard/RecentActivity";
import TransactionTable from "../components/dashboard/TransactionTable";
import {
  ArrowUpIcon,
  ArrowDownIcon,
  CurrencyDollarIcon,
  DocumentTextIcon,
} from "@heroicons/react/24/outline";
import { incomeAPI, IncomeEvent } from "../api/income.api";

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [incomeData, setIncomeData] = useState<IncomeEvent[]>([]);
  const [loading, setLoading] = useState(false);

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

  useEffect(() => {
    const userId = getUserId();
    if (!userId) return;

    setLoading(true);
    incomeAPI
      .getAll(userId)
      .then((res) => {
        if (res && res.data) {
          setIncomeData(res.data);
        }
      })
      .catch((err) => {
        console.error("Failed to load income data", err);
      })
      .finally(() => setLoading(false));
  }, []);

  // 🔥 make sure we always work with numbers here
  const totalIncomeNumber = incomeData.reduce(
    (sum, t) => sum + Number(t.amount || 0),
    0
  );

  const totalExpensesNumber = 0; // hook up to real expense API later
  const totalBalanceNumber = totalIncomeNumber - totalExpensesNumber;
  const totalTransactions = incomeData.length;

  const recentTransactions = incomeData.slice(0, 5);
  const recentActivities = recentTransactions.map((t) => ({
    id: t.id.toString(),
    type: "Income",
    description: t.description || "",
    date: new Date(t.createdAt).toLocaleDateString(),
  }));

  // helper to format money with 2 decimals
  const formatCurrency = (value: number) =>
    value.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
            <p className="mt-1 text-sm text-gray-500">
              Overview of your incomes, expenses, and activity.
            </p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <StatsCard
            label="Total Income"
            value={`₹${formatCurrency(totalIncomeNumber)}`}
            icon={
              <ArrowUpIcon
                className="h-5 w-5 text-blue-600"
                aria-hidden="true"
              />
            }
            accent="blue"
          />
          <StatsCard
            label="Total Expenses"
            value={`₹${formatCurrency(totalExpensesNumber)}`}
            icon={
              <ArrowDownIcon
                className="h-5 w-5 text-red-600"
                aria-hidden="true"
              />
            }
            accent="red"
          />
          <StatsCard
            label="Balance"
            value={`₹${formatCurrency(totalBalanceNumber)}`}
            icon={
              <CurrencyDollarIcon
                className="h-5 w-5 text-green-600"
                aria-hidden="true"
              />
            }
            accent="green"
          />
          <StatsCard
            label="Total Transactions"
            value={totalTransactions.toString()}
            icon={
              <DocumentTextIcon
                className="h-5 w-5 text-gray-600"
                aria-hidden="true"
              />
            }
            accent="gray"
          />
        </div>

        {/* Quick Actions */}
        <Card>
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-gray-900">
              Quick Actions
            </h2>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => navigate("/manage-transactions")}
                className="px-4 py-2 bg-black text-white rounded-md hover:bg-gray-800 transition-colors font-medium"
              >
                Add Transaction
              </button>
              <button
                type="button"
                onClick={() => navigate("/incomes")}
                className="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-md hover:bg-gray-50 transition-colors font-medium"
              >
                View Incomes
              </button>
              <button
                type="button"
                onClick={() => navigate("/expenses")}
                className="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-md hover:bg-gray-50 transition-colors font-medium"
              >
                View Expenses
              </button>
            </div>
          </div>
        </Card>

        {/* Recent Transactions */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-gray-900">
                Recent Transactions
              </h2>
              <button
                type="button"
                onClick={() => navigate("/manage-transactions")}
                className="text-sm text-blue-600 hover:text-blue-800 font-medium"
              >
                View All
              </button>
            </div>

            {/* Desktop Table */}
            <div className="hidden sm:block">
              <TransactionTable
                transactions={recentTransactions.map((t) => ({
                  id: t.id.toString(),
                  date: new Date(t.createdAt).toLocaleDateString(),
                  category: t.category || "Uncategorized",
                  // 🔥 normalize amount here too, just to be safe
                  amount: Number(t.amount || 0),
                  type: "income",
                  account: t.sourceName || "Bank",
                  description: t.description || "",
                }))}
              />
            </div>

            {/* Mobile Activity List */}
            <div className="sm:hidden">
              <RecentActivity activities={recentActivities} />
            </div>
          </Card>

          {/* Right side – extra cards/charts if you want later */}
        </div>

        {loading && <p className="text-sm text-gray-500">Loading data...</p>}
      </div>
    </Layout>
  );
};

export default Dashboard;
