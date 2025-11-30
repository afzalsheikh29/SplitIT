import React, { useEffect, useMemo, useState } from "react";
import Layout from "../components/layout/Layout";
import Card from "../components/common/Card";
import { format } from "date-fns";
import toast from "react-hot-toast";
import { incomeAPI, IncomeEvent } from "../api/income.api";

const Incomes: React.FC = () => {
  const [incomesState, setIncomesState] = useState<IncomeEvent[]>([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    amount: 0,
    category: "",
    description: "",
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

  const loadIncomes = async () => {
    const userId = getUserId();
    if (!userId) return;
    try {
      setLoading(true);
      const res = await incomeAPI.getAll(userId);
      if (res && res.data) {
        setIncomesState(res.data);
      }
    } catch (err) {
      console.error("Failed to load incomes", err);
      toast.error("Failed to load incomes");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadIncomes();
  }, []);

  const totalIncome = useMemo(
    () => incomesState.reduce((sum, i) => sum + (i.amount || 0), 0),
    [incomesState]
  );

  const recurringCount = useMemo(
    () => incomesState.filter((i) => i.status === "recurring").length,
    [incomesState]
  );

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "amount" ? Number(value) : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const userId = getUserId();
    if (!userId) {
      toast.error("User not found. Please log in again.");
      return;
    }
    if (formData.amount <= 0) {
      toast.error("Amount must be greater than 0");
      return;
    }
    try {
      await incomeAPI.createEvent({
        userId,
        amount: formData.amount,
        category: formData.category,
        description: formData.description,
      });
      toast.success("Income added successfully!");
      setFormData({ amount: 0, category: "", description: "" });
      await loadIncomes();
    } catch (err) {
      console.error("Failed to add income", err);
      toast.error("Failed to add income");
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Track all your income sources
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage and review all your incoming money.
          </p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Card>
            <div className="flex flex-col space-y-1">
              <span className="text-sm text-gray-500">Total Income</span>
              <span className="text-2xl font-bold text-gray-900">
                ₹{totalIncome.toFixed(2)}
              </span>
              <span className="text-xs text-gray-400">
                {incomesState.length} transactions
              </span>
            </div>
          </Card>
          <Card>
            <div className="flex flex-col space-y-1">
              <span className="text-sm text-gray-500">Transactions</span>
              <span className="text-2xl font-bold text-gray-900">
                {incomesState.length}
              </span>
              <span className="text-xs text-gray-400">Total records</span>
            </div>
          </Card>
          <Card>
            <div className="flex flex-col space-y-1">
              <span className="text-sm text-gray-500">Recurring</span>
              <span className="text-2xl font-bold text-gray-900">
                {recurringCount}
              </span>
              <span className="text-xs text-gray-400">Monthly income</span>
            </div>
          </Card>
        </div>

        {/* Add Income Form */}
        <Card>
          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 gap-4 md:grid-cols-4"
          >
            <input
              type="number"
              name="amount"
              value={formData.amount}
              onChange={handleInputChange}
              placeholder="Amount"
              className="border rounded-md px-3 py-2 text-sm"
              required
            />
            <div className="flex flex-col gap-1">
              <label
                htmlFor="category"
                className="text-xs font-medium text-gray-700"
              >
                Category
              </label>
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleInputChange}
                className="border rounded-md px-3 py-2 text-sm"
                required
              >
                <option value="">Select category</option>
                <option value="Salary">Salary</option>
                <option value="Freelance">Freelance</option>
                <option value="Investment">Investment</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <input
              type="text"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Description"
              className="border rounded-md px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-black text-white rounded-md text-sm font-medium hover:bg-gray-800"
            >
              Add Income
            </button>
          </form>
        </Card>

        {/* Table */}
        <Card>
          <h2 className="text-base font-semibold text-gray-900 mb-4">
            Transactions
          </h2>
          {loading ? (
            <p className="text-sm text-gray-500">Loading...</p>
          ) : incomesState.length === 0 ? (
            <p className="text-sm text-gray-500">No income transactions yet</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-xs uppercase text-gray-500">
                    <th className="py-2 pr-4">Date</th>
                    <th className="py-2 pr-4">Source</th>
                    <th className="py-2 pr-4">Amount</th>
                    <th className="py-2 pr-4">Account</th>
                    <th className="py-2 pr-4">Recurring</th>
                    <th className="py-2 pr-4">Description</th>
                    <th className="py-2 pr-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {incomesState.map((income) => (
                    <tr key={income.id} className="border-b last:border-0">
                      <td className="py-2 pr-4">
                        {format(new Date(income.createdAt), "MMM dd, yyyy")}
                      </td>
                      <td className="py-2 pr-4">
                        {income.category || "Uncategorized"}
                      </td>
                      <td className="py-2 pr-4">
                        ₹{Number(income.amount).toFixed(2)}
                      </td>
                      <td className="py-2 pr-4">
                        {income.sourceName || "Bank"}
                      </td>
                      <td className="py-2 pr-4">
                        {income.status === "recurring" ? "Monthly" : "-"}
                      </td>
                      <td className="py-2 pr-4">{income.description || "-"}</td>
                      <td className="py-2 pr-4 text-gray-400 text-xs">
                        {/* Hook edit/delete later */}-
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </Layout>
  );
};

export default Incomes;
