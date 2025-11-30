import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Layout from "../components/layout/Layout";
import Card from "../components/common/Card";
import Button from "../components/common/Button";
import Modal from "../components/common/Modal";
import Input from "../components/common/Input";
import { useAuth } from "../context/AuthContext";
import { rulesAPI } from "../api/rules.api";
import { paymentDestinationsAPI } from "../api/paymentDestinations.api";
import { PlusIcon } from "@heroicons/react/24/outline";
import toast from "react-hot-toast";

const scenarioTypes = [
  { value: 1, label: "Always Trigger", description: "Execute on any income" },
  { value: 2, label: "Equals", description: "When amount equals threshold" },
  { value: 3, label: "Greater Than", description: "When amount > threshold" },
  { value: 4, label: "Less Than", description: "When amount < threshold" },
  { value: 5, label: "Less or Equal", description: "When amount ≤ threshold" },
  {
    value: 6,
    label: "Greater or Equal",
    description: "When amount ≥ threshold",
  },
  {
    value: 7,
    label: "Between Range",
    description: "When amount between A and B",
  },
];

const Rules: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    ruleName: "",
    scenarioType: "",
    thresholdValue: "",
    thresholdValueMax: "",
    executionMode: "immediate" as "immediate" | "scheduled",
    destinationId: "",
    percentageValue: "",
    fixedAmount: "",
  });

  // Fetch rules
  const { data: rules, isLoading } = useQuery({
    queryKey: ["rules", user?.id],
    queryFn: () => rulesAPI.getAll(user!.id),
    enabled: !!user?.id,
  });

  // Fetch payment destinations
  const { data: destinations } = useQuery({
    queryKey: ["payment-destinations", user?.id],
    queryFn: () => paymentDestinationsAPI.getAll(user!.id),
    enabled: !!user?.id,
  });

  // Create rule mutation
  const createRuleMutation = useMutation({
    mutationFn: rulesAPI.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rules"] });
      toast.success("Rule created successfully!");
      setIsModalOpen(false);
      setFormData({
        ruleName: "",
        scenarioType: "",
        thresholdValue: "",
        thresholdValueMax: "",
        executionMode: "immediate",
        destinationId: "",
        percentageValue: "",
        fixedAmount: "",
      });
    },
    onError: () => {
      toast.error("Failed to create rule");
    },
  });

  // Toggle rule mutation
  const toggleRuleMutation = useMutation({
    mutationFn: rulesAPI.toggle,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rules"] });
      toast.success("Rule status updated!");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const actions = [];
    if (formData.percentageValue) {
      actions.push({
        destinationId: formData.destinationId,
        percentageValue: parseFloat(formData.percentageValue),
      });
    } else if (formData.fixedAmount) {
      actions.push({
        destinationId: formData.destinationId,
        fixedAmount: parseFloat(formData.fixedAmount),
      });
    }

    createRuleMutation.mutate({
      userId: user!.id,
      ruleName: formData.ruleName,
      scenarioType: parseInt(formData.scenarioType),
      thresholdValue: parseFloat(formData.thresholdValue),
      thresholdValueMax: formData.thresholdValueMax
        ? parseFloat(formData.thresholdValueMax)
        : undefined,
      executionMode: formData.executionMode,
      actions,
    });
  };

  const selectedScenario = scenarioTypes.find(
    (s) => s.value === parseInt(formData.scenarioType)
  );

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Automation Rules
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Create rules to automatically categorize and organize your
              transactions based on specific conditions.
            </p>
          </div>
          <Button onClick={() => setIsModalOpen(true)}>
            <PlusIcon className="h-5 w-5 mr-2" />
            Add Rule
          </Button>
        </div>

        {/* Rules List */}
        <Card>
          <div className="p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              All Rules
            </h2>

            {isLoading ? (
              <div className="text-center py-8">Loading...</div>
            ) : rules && rules.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">
                        Rule Name
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">
                        Category
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">
                        Condition
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">
                        Action
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">
                        Status
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {rules.map((rule) => {
                      const scenario = scenarioTypes.find(
                        (s) => s.value === rule.scenarioType
                      );
                      return (
                        <tr key={rule.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3 text-sm text-gray-900">
                            {rule.ruleName}
                          </td>
                          <td className="px-4 py-3 text-sm">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              Income
                            </span>
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">
                            {scenario?.label}
                            {rule.scenarioType === 7 ? (
                              <span>
                                {" "}
                                ${rule.thresholdValue} - $
                                {rule.thresholdValueMax}
                              </span>
                            ) : rule.scenarioType !== 1 ? (
                              <span> ${rule.thresholdValue}</span>
                            ) : null}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">
                            Transfer to destination
                          </td>
                          <td className="px-4 py-3 text-sm">
                            {rule.isActive ? (
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-black text-white">
                                Enabled
                              </span>
                            ) : (
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-200 text-gray-800">
                                Disabled
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-sm">
                            <button
                              className="text-primary hover:text-primary-dark mr-3"
                              onClick={() => toggleRuleMutation.mutate(rule.id)}
                            >
                              {rule.isActive ? "Disable" : "Enable"}
                            </button>
                            <button className="text-danger hover:text-red-700">
                              Delete
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-500">No rules created yet</p>
                <Button className="mt-4" onClick={() => setIsModalOpen(true)}>
                  Create Your First Rule
                </Button>
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Add Rule Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Add Rule"
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Rule Name"
            type="text"
            placeholder="Enter rule name"
            value={formData.ruleName}
            onChange={(e) =>
              setFormData({ ...formData, ruleName: e.target.value })
            }
            required
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Scenario Type
            </label>
            <select
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              value={formData.scenarioType}
              onChange={(e) =>
                setFormData({ ...formData, scenarioType: e.target.value })
              }
              required
              title="Scenario Type"
            >
              <option value="">Select scenario...</option>
              {scenarioTypes.map((scenario) => (
                <option key={scenario.value} value={scenario.value}>
                  {scenario.label} - {scenario.description}
                </option>
              ))}
            </select>
          </div>

          {selectedScenario && selectedScenario.value !== 1 && (
            <>
              <Input
                label={
                  selectedScenario.value === 7
                    ? "Minimum Amount"
                    : "Threshold Amount"
                }
                type="number"
                step="0.01"
                placeholder="0.00"
                value={formData.thresholdValue}
                onChange={(e) =>
                  setFormData({ ...formData, thresholdValue: e.target.value })
                }
                required
              />

              {selectedScenario.value === 7 && (
                <Input
                  label="Maximum Amount"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={formData.thresholdValueMax}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      thresholdValueMax: e.target.value,
                    })
                  }
                  required
                />
              )}
            </>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Payment Destination
            </label>
            <select
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              value={formData.destinationId}
              onChange={(e) =>
                setFormData({ ...formData, destinationId: e.target.value })
              }
              required
              aria-label="Payment Destination"
              title="Payment Destination"
            >
              <option value="">Select destination...</option>
              {destinations?.map((dest) => (
                <option key={dest.id} value={dest.id}>
                  {dest.destinationName} - {dest.destinationType}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Percentage (%)"
              type="number"
              step="0.01"
              placeholder="10"
              value={formData.percentageValue}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  percentageValue: e.target.value,
                  fixedAmount: "",
                })
              }
            />

            <Input
              label="Fixed Amount ($)"
              type="number"
              step="0.01"
              placeholder="100.00"
              value={formData.fixedAmount}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  fixedAmount: e.target.value,
                  percentageValue: "",
                })
              }
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Execution Mode
            </label>
            <select
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              value={formData.executionMode}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  executionMode: e.target.value as "immediate" | "scheduled",
                })
              }
              required
              title="Execution Mode"
            >
              <option value="immediate">Immediate</option>
              <option value="scheduled">Scheduled</option>
            </select>
          </div>

          <div className="flex space-x-3 pt-4">
            <Button
              type="submit"
              variant="primary"
              className="flex-1"
              isLoading={createRuleMutation.isPending}
            >
              Create Rule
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

export default Rules;
