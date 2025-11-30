// frontend/src/pages/Expenses.tsx
import React, { useEffect, useMemo, useState } from "react";
import Layout from "../components/layout/Layout";
import Card from "../components/common/Card";
import Button from "../components/common/Button";
import Modal from "../components/common/Modal";
import Input from "../components/common/Input";
import {
  PlusIcon,
  PencilIcon,
  TrashIcon,
  FunnelIcon,
} from "@heroicons/react/24/outline";
import toast from "react-hot-toast";
import { format } from "date-fns";

interface Expense {
  id: number | string;
  amountSpent: number;
  expenseCategory: string;
  description?: string;
  status?: string;
  createdAt: string;
  payment_destination_id?: string;
}

const Expenses: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [expensesState, setExpensesState] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    amountSpent: "",
    expenseCategory: "",
    description: "",
    payment_destination_id: "",
    recurring: false,
  });

  // Placeholder for future API integration
  useEffect(() => {
    const loadExpenses = async () => {
      try {
        setLoading(true);
        // TODO: Replace with real API call later
        // const res = await expensesAPI.getAll(userId);
        // setExpensesState(res.data);
        setExpensesState([]);
      } catch (err) {
        console.error("Failed to load expenses", err);
        toast.error("Failed to load expenses");
      } finally {
        setLoading(false);
      }
    };

    loadExpenses();
  }, []);

  const totalExpenses = useMemo(
    () =>
      expensesState.reduce((sum, expense) => {
        const amt = expense.amountSpent ?? 0;
        return sum + (isNaN(amt) ? 0 : amt);
      }, 0),
    [expensesState]
  );

  const recurringCount = useMemo(
    () => expensesState.filter((e) => e.status === "recurring").length,
    [expensesState]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.expenseCategory.trim()) {
      toast.error("Please enter a category");
      return;
    }
    if (!formData.amountSpent || Number.isNaN(Number(formData.amountSpent))) {
      toast.error("Please enter a valid amount");
      return;
    }

    const newExpense: Expense = {
      id: Date.now(),
      amountSpent: parseFloat(formData.amountSpent),
      expenseCategory: formData.expenseCategory,
      description: formData.description,
      status: formData.recurring ? "recurring" : "one-time",
      createdAt: new Date().toISOString(),
      payment_destination_id: formData.payment_destination_id || undefined,
    };

    setExpensesState((prev) => [newExpense, ...prev]);
    toast.success("Expense added (local)");
    setIsModalOpen(false);
    setFormData({
      amountSpent: "",
      expenseCategory: "",
      description: "",
      payment_destination_id: "",
      recurring: false,
    });
  };

  const handleDelete = (id: number | string) => {
    setExpensesState((prev) => prev.filter((e) => e.id !== id));
    toast.success("Deleted");
  };

  return (
    <Layout>
      <div className="space-y-4 md:space-y-6 px-4 sm:px-6 lg:px-0">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
              Expense Transactions
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Monitor all your expenses
            </p>
          </div>
          <Button
            variant="black"
            onClick={() => setIsModalOpen(true)}
            className="w-full sm:w-auto flex items-center justify-center"
          >
            <PlusIcon className="h-4 w-4 sm:h-5 sm:w-5 mr-2" />
            Add New Expense
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          <Card className="p-4 md:p-6">
            <p className="text-sm font-medium text-gray-600">Total Expenses</p>
            <p className="text-2xl sm:text-3xl font-bold text-red-600 mt-2">
              ${totalExpenses.toFixed(2)}
            </p>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              {expensesState.length} transactions
            </p>
          </Card>

          <Card className="p-4 md:p-6">
            <p className="text-sm font-medium text-gray-600">Transactions</p>
            <p className="text-2xl sm:text-3xl font-bold text-gray-900 mt-2">
              {expensesState.length}
            </p>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              Total records
            </p>
          </Card>

          <Card className="p-4 md:p-6">
            <p className="text-sm font-medium text-gray-600">Recurring</p>
            <p className="text-2xl sm:text-3xl font-bold text-gray-900 mt-2">
              {recurringCount}
            </p>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              Monthly expenses
            </p>
          </Card>
        </div>

        {/* Expense List */}
        <Card>
          <div className="p-4 md:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 gap-3">
              <h2 className="text-lg font-semibold text-gray-900">
                All Expense Transactions
              </h2>
              <button className="flex items-center justify-center gap-2 px-3 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium text-gray-700 sm:w-auto w-full">
                <FunnelIcon className="h-4 w-4" />
                Filter
              </button>
            </div>

            {loading ? (
              <p className="text-sm text-gray-500">Loading...</p>
            ) : expensesState.length > 0 ? (
              <>
                {/* Mobile View - Card Layout */}
                <div className="block sm:hidden space-y-3">
                  {expensesState.map((expense) => (
                    <div
                      key={expense.id}
                      className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">
                            {expense.expenseCategory}
                          </p>
                          <p className="text-sm text-gray-500 mt-1 truncate">
                            {expense.description}
                          </p>
                        </div>
                        <span className="text-lg font-bold text-red-600 ml-2">
                          ${expense.amountSpent.toFixed(2)}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs text-gray-500 mb-3">
                        <div>
                          <span className="font-medium">Date:</span>
                          <span className="ml-1">
                            {format(
                              new Date(expense.createdAt),
                              "MMM dd, yyyy"
                            )}
                          </span>
                        </div>
                        <div>
                          <span className="font-medium">Account:</span>
                          <span className="ml-1">Stripe</span>
                        </div>
                        <div>
                          <span className="font-medium">Method:</span>
                          <span className="ml-1">Debit Card</span>
                        </div>
                        <div>
                          <span className="font-medium">Recurring:</span>
                          <span className="ml-1">
                            {expense.status === "recurring" ? (
                              <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                Monthly
                              </span>
                            ) : (
                              <span className="text-gray-400">-</span>
                            )}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pt-3 border-t border-gray-100">
                        <button className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 text-xs text-gray-600 hover:bg-gray-100 rounded transition-colors">
                          <PencilIcon className="h-3 w-3" />
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(expense.id)}
                          className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 text-xs text-red-600 hover:bg-red-50 rounded transition-colors"
                        >
                          <TrashIcon className="h-3 w-3" />
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Desktop View - Table Layout */}
                <div className="hidden sm:block overflow-x-auto -mx-4 md:-mx-6">
                  <div className="inline-block min-w-full align-middle">
                    <table className="min-w-full">
                      <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-900 uppercase tracking-wider">
                            Date
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-900 uppercase tracking-wider">
                            Category
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-900 uppercase tracking-wider">
                            Amount
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-900 uppercase tracking-wider">
                            Account
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-900 uppercase tracking-wider">
                            Payment Method
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-900 uppercase tracking-wider">
                            Recurring
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-900 uppercase tracking-wider">
                            Description
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-900 uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {expensesState.map((expense) => (
                          <tr key={expense.id} className="hover:bg-gray-50">
                            <td className="px-4 py-3 text-sm text-gray-900 whitespace-nowrap">
                              {format(
                                new Date(expense.createdAt),
                                "MMM dd, yyyy"
                              )}
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-900 whitespace-nowrap">
                              {expense.expenseCategory}
                            </td>
                            <td className="px-4 py-3 text-sm font-medium text-red-600 whitespace-nowrap">
                              ${expense.amountSpent.toFixed(2)}
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-600 whitespace-nowrap">
                              Stripe
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-600 whitespace-nowrap">
                              Debit Card
                            </td>
                            <td className="px-4 py-3 text-sm whitespace-nowrap">
                              {expense.status === "recurring" ? (
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                  Monthly
                                </span>
                              ) : (
                                <span className="text-gray-400">-</span>
                              )}
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-600 max-w-xs truncate">
                              {expense.description}
                            </td>
                            <td className="px-4 py-3 text-sm whitespace-nowrap">
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  aria-label="Edit expense"
                                  className="p-1.5 hover:bg-gray-100 rounded transition-colors"
                                >
                                  <PencilIcon className="h-4 w-4 text-gray-600" />
                                </button>
                                <button
                                  type="button"
                                  aria-label="Delete expense"
                                  onClick={() => handleDelete(expense.id)}
                                  className="p-1.5 hover:bg-red-50 rounded transition-colors"
                                >
                                  <TrashIcon className="h-4 w-4 text-red-600" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-500">No expense transactions yet</p>
                <Button
                  variant="black"
                  className="mt-4 w-full sm:w-auto"
                  onClick={() => setIsModalOpen(true)}
                >
                  Add Your First Expense
                </Button>
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Add Expense Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Add New Expense"
        size="md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Transaction Type" value="Expense" disabled />

          <Input
            label="Expense Category"
            type="text"
            placeholder="Select category..."
            value={formData.expenseCategory}
            onChange={(e) =>
              setFormData({ ...formData, expenseCategory: e.target.value })
            }
            required
          />

          <Input
            label="Amount"
            type="number"
            step="0.01"
            placeholder="0"
            value={formData.amountSpent}
            onChange={(e) =>
              setFormData({ ...formData, amountSpent: e.target.value })
            }
            required
          />

          <div>
            <label
              htmlFor="paymentMethod"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Payment Method
            </label>
            <select
              id="paymentMethod"
              className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm sm:text-base"
              value={formData.payment_destination_id}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  payment_destination_id: e.target.value,
                })
              }
              aria-label="Payment Method"
            >
              <option value="">Select payment method...</option>
              <option value="stripe">Stripe - Card</option>
              <option value="bank">Bank - Transfer</option>
              <option value="cash">Cash</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="description"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Description
            </label>
            <textarea
              id="description"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm sm:text-base"
              rows={3}
              placeholder="Add notes about this transaction..."
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
            />
          </div>

          <div className="flex items-center gap-3">
            <input
              id="recurring"
              type="checkbox"
              checked={formData.recurring}
              onChange={(e) =>
                setFormData({ ...formData, recurring: e.target.checked })
              }
              className="h-4 w-4"
            />
            <label htmlFor="recurring" className="text-sm text-gray-700">
              Recurring (monthly)
            </label>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-4">
            <Button type="submit" variant="black" className="flex-1">
              Save Expense
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsModalOpen(false)}
              className="flex-1"
            >
              Cancel
            </Button>
          </div>
        </form>
      </Modal>
    </Layout>
  );
};

export default Expenses;
