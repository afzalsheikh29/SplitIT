import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Layout from "../components/layout/Layout";
import Card from "../components/common/Card";
import Button from "../components/common/Button";
import Modal from "../components/common/Modal";
import Input from "../components/common/Input";
import { useAuth } from "../context/AuthContext";
import { incomeAPI } from "../api/income.api";
import { PlusIcon } from "@heroicons/react/24/outline";
import toast from "react-hot-toast";
import { format } from "date-fns";

const Incomes: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    amount: "",
    category: "",
    description: "",
  });

  // Fetch incomes
  const { data: incomes, isLoading } = useQuery({
    queryKey: ["incomes", user?.id],
    queryFn: () => incomeAPI.getEvents(user!.id),
    enabled: !!user?.id,
  });

  // Create income mutation
  const createIncomeMutation = useMutation({
    mutationFn: incomeAPI.createEvent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["incomes"] });
      toast.success("Income added successfully!");
      setIsModalOpen(false);
      setFormData({ amount: "", category: "", description: "" });
    },
    onError: () => {
      toast.error("Failed to add income");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createIncomeMutation.mutate({
      userId: user!.id,
      amount: parseFloat(formData.amount),
      category: formData.category,
      description: formData.description,
    });
  };

  const totalIncome =
    incomes?.reduce(
      (sum, income) => sum + parseFloat(income.amount as any),
      0
    ) || 0;
  const recurringCount =
    incomes?.filter((i) => i.status === "recurring").length || 0;

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Income Transactions
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Track all your income sources
            </p>
          </div>
          <Button onClick={() => setIsModalOpen(true)}>
            <PlusIcon className="h-5 w-5 mr-2" />
            Add New Income
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="p-6">
            <p className="text-sm font-medium text-gray-600">Total Income</p>
            <p className="text-3xl font-bold text-success mt-2">
              ${totalIncome.toFixed(2)}
            </p>
            <p className="text-sm text-gray-500 mt-1">
              {incomes?.length || 0} transactions
            </p>
          </Card>

          <Card className="p-6">
            <p className="text-sm font-medium text-gray-600">Transactions</p>
            <p className="text-3xl font-bold text-gray-900 mt-2">
              {incomes?.length || 0}
            </p>
            <p className="text-sm text-gray-500 mt-1">Total records</p>
          </Card>

          <Card className="p-6">
            <p className="text-sm font-medium text-gray-600">Recurring</p>
            <p className="text-3xl font-bold text-gray-900 mt-2">
              {recurringCount}
            </p>
            <p className="text-sm text-gray-500 mt-1">Monthly income</p>
          </Card>
        </div>

        {/* Income List */}
        <Card>
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">
                All Income Transactions
              </h2>
              <button className="text-primary hover:text-primary-dark text-sm font-medium">
                Filter
              </button>
            </div>

            {isLoading ? (
              <div className="text-center py-8">Loading...</div>
            ) : incomes && incomes.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">
                        Date
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">
                        Source
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">
                        Amount
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">
                        Account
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
                    {incomes.map((income) => (
                      <tr key={income.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm text-gray-900">
                          {format(new Date(income.createdAt), "MMM dd, yyyy")}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-900">
                          {income.category}
                        </td>
                        <td className="px-4 py-3 text-sm font-medium text-success">
                          ${parseFloat(income.amount as any).toFixed(2)}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600">
                          Bank
                        </td>
                        <td className="px-4 py-3 text-sm">
                          {income.status === "recurring" ? (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                              Monthly
                            </span>
                          ) : (
                            <span className="text-gray-400">-</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600">
                          {income.description}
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
                <p className="text-gray-500">No income transactions yet</p>
                <Button className="mt-4" onClick={() => setIsModalOpen(true)}>
                  Add Your First Income
                </Button>
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Add Income Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Add New Income"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Transaction Type" value="Income" disabled />

          <Input
            label="Income Source"
            type="text"
            placeholder="Select category..."
            value={formData.category}
            onChange={(e) =>
              setFormData({ ...formData, category: e.target.value })
            }
            required
          />

          <Input
            label="Amount"
            type="number"
            step="0.01"
            placeholder="0"
            value={formData.amount}
            onChange={(e) =>
              setFormData({ ...formData, amount: e.target.value })
            }
            required
          />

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
              isLoading={createIncomeMutation.isPending}
            >
              Save Income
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

export default Incomes;
