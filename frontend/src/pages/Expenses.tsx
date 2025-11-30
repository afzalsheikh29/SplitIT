import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Layout from "../components/layout/Layout";
import Card from "../components/common/Card";
import Button from "../components/common/Button";
import Modal from "../components/common/Modal";
import Input from "../components/common/Input";
import { useAuth } from "../context/AuthContext";
import { expenseAPI } from "../api/expense.api";
import { paymentDestinationsAPI } from "../api/paymentDestinations.api";
import { PlusIcon } from "@heroicons/react/24/outline";
import toast from "react-hot-toast";
import { format } from "date-fns";

const Expenses: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    amountSpent: "",
    expenseCategory: "",
    description: "",
    payment_destination_id: "",
  });

  // Fetch expenses
  const { data: expenses, isLoading } = useQuery({
    queryKey: ["expenses", user?.id],
    queryFn: () => expenseAPI.getEvents(user!.id),
    enabled: !!user?.id,
  });

  // Fetch payment destinations
  const { data: destinations } = useQuery({
    queryKey: ["payment-destinations", user?.id],
    queryFn: () => paymentDestinationsAPI.getAll(user!.id),
    enabled: !!user?.id,
  });

  // Create expense mutation
  const createExpenseMutation = useMutation({
    mutationFn: expenseAPI.createEvent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["expenses"] });
      toast.success("Expense added successfully!");
      setIsModalOpen(false);
      setFormData({
        amountSpent: "",
        expenseCategory: "",
        description: "",
        payment_destination_id: "",
      });
    },
    onError: () => {
      toast.error("Failed to add expense");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createExpenseMutation.mutate({
      userId: user!.id,
      amountSpent: parseFloat(formData.amountSpent),
      expenseCategory: formData.expenseCategory,
      description: formData.description,
      payment_destination_id: formData.payment_destination_id,
    });
  };

  const totalExpenses =
    expenses?.reduce(
      (sum, expense) => sum + parseFloat(expense.amountSpent as any),
      0
    ) || 0;
  const recurringCount =
    expenses?.filter((e) => e.status === "recurring").length || 0;

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Expense Transactions
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Monitor all your expenses
            </p>
          </div>
          <Button onClick={() => setIsModalOpen(true)}>
            <PlusIcon className="h-5 w-5 mr-2" />
            Add New Expense
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="p-6">
            <p className="text-sm font-medium text-gray-600">Total Expenses</p>
            <p className="text-3xl font-bold text-danger mt-2">
              ${totalExpenses.toFixed(2)}
            </p>
            <p className="text-sm text-gray-500 mt-1">
              {expenses?.length || 0} transactions
            </p>
          </Card>

          <Card className="p-6">
            <p className="text-sm font-medium text-gray-600">Transactions</p>
            <p className="text-3xl font-bold text-gray-900 mt-2">
              {expenses?.length || 0}
            </p>
            <p className="text-sm text-gray-500 mt-1">Total records</p>
          </Card>

          <Card className="p-6">
            <p className="text-sm font-medium text-gray-600">Recurring</p>
            <p className="text-3xl font-bold text-gray-900 mt-2">
              {recurringCount}
            </p>
            <p className="text-sm text-gray-500 mt-1">Monthly expenses</p>
          </Card>
        </div>

        {/* Expense List */}
        <Card>
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">
                All Expense Transactions
              </h2>
              <button className="text-primary hover:text-primary-dark text-sm font-medium">
                Filter
              </button>
            </div>

            {isLoading ? (
              <div className="text-center py-8">Loading...</div>
            ) : expenses && expenses.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">
                        Date
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">
                        Category
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">
                        Amount
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">
                        Account
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">
                        Payment Method
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">
                        Recurring
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">
                        Description
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {expenses.map((expense) => (
                      <tr key={expense.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm text-gray-900">
                          {format(new Date(expense.createdAt), "MMM dd, yyyy")}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-900">
                          {expense.expenseCategory}
                        </td>
                        <td className="px-4 py-3 text-sm font-medium text-danger">
                          ${parseFloat(expense.amountSpent as any).toFixed(2)}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600">
                          Stripe
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600">
                          Debit Card
                        </td>
                        <td className="px-4 py-3 text-sm">
                          {expense.status === "recurring" ? (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                              Monthly
                            </span>
                          ) : (
                            <span className="text-gray-400">-</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600">
                          {expense.description}
                        </td>
                        <td className="px-4 py-3 text-sm">
                          <button className="text-primary hover:text-primary-dark mr-3">
                            Edit
                          </button>
                          <button className="text-danger hover:text-red-700">
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-500">No expense transactions yet</p>
                <Button className="mt-4" onClick={() => setIsModalOpen(true)}>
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
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Payment Method
            </label>
            <select
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              value={formData.payment_destination_id}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  payment_destination_id: e.target.value,
                })
              }
              required
              aria-label="Payment Method"
            >
              <option value="">Select payment method...</option>
              {destinations?.map((dest) => (
                <option key={dest.id} value={dest.id}>
                  {dest.destinationName} - {dest.destinationType}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              rows={3}
              placeholder="Add notes about this transaction..."
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
            />
          </div>

          <div className="flex space-x-3 pt-4">
            <Button
              type="submit"
              variant="primary"
              className="flex-1"
              isLoading={createExpenseMutation.isPending}
            >
              Save Expense
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setIsModalOpen(false)}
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
