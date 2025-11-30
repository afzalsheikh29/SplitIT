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
import {
  PlusIcon,
  PencilIcon,
  TrashIcon,
  FunnelIcon,
} from "@heroicons/react/24/outline";
import toast from "react-hot-toast";

const scenarioTypes = [
  { value: 1, label: "Always Trigger", description: "Execute on any income" },
  { value: 2, label: "Equals", description: "When amount equals threshold" },
  { value: 3, label: "Greater Than", description: "When amount > threshold" },
  { value: 4, label: "Less Than", description: "When amount < threshold" },
  {
    value: 5,
    label: "Less or Equal",
    description: "When amount ≤ threshold",
  },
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

interface PaymentDestination {
  id: string;
  destinationName: string;
  destinationType: string;
}

interface RuleFormData {
  ruleName: string;
  scenarioType: string;
  thresholdValue: string;
  thresholdValueMax: string;
  executionMode: "immediate" | "scheduled";
  destinationId: string;
  percentageValue: string;
  fixedAmount: string;
}

interface UIRule {
  id: string;
  ruleName: string;
  scenarioType: number;
  thresholdValue: number;
  thresholdValueMax?: number;
  executionMode: "immediate" | "scheduled";
  isActive: boolean;
}

const Rules: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState<RuleFormData>({
    ruleName: "",
    scenarioType: "",
    thresholdValue: "",
    thresholdValueMax: "",
    executionMode: "immediate",
    destinationId: "",
    percentageValue: "",
    fixedAmount: "",
  });

  // rules query
  const { data: rulesRes, isLoading } = useQuery({
    queryKey: ["rules", user?.id],
    queryFn: () => rulesAPI.getAll(user!.id),
    enabled: !!user?.id,
  });

  // destinations query
  const { data: destinationsRes } = useQuery({
    queryKey: ["payment-destinations", user?.id],
    queryFn: () => paymentDestinationsAPI.getAll(user!.id),
    enabled: !!user?.id,
  });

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

  const toggleRuleMutation = useMutation({
    mutationFn: rulesAPI.toggle,
    onError: (err: any) => {
      console.error("Failed to toggle rule", err);
      toast.error("Failed to toggle rule");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rules"] });
      toast.success("Rule status updated!");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const actions: any[] = [];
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

    const scenarioValue = parseInt(formData.scenarioType, 10);

    createRuleMutation.mutate({
      userId: user!.id,
      ruleName: formData.ruleName,
      scenarioType: scenarioValue,
      // always send a number; 0 for "Always Trigger"
      thresholdValue:
        scenarioValue === 1 ? 0 : parseFloat(formData.thresholdValue || "0"),
      thresholdValueMax:
        scenarioValue === 7 && formData.thresholdValueMax
          ? parseFloat(formData.thresholdValueMax)
          : undefined,
      executionMode: formData.executionMode,
      actions,
    });
  };

  // unwrap rules array and normalize field names
  const rawRules: any[] = Array.isArray((rulesRes as any)?.data)
    ? (rulesRes as any).data
    : Array.isArray(rulesRes)
    ? (rulesRes as any)
    : [];

  const rulesArray: UIRule[] = rawRules.map((r) => ({
    id: r.id,
    ruleName: r.ruleName ?? r.rule_name ?? "",
    scenarioType: r.scenarioType ?? r.scenario_type ?? 1,
    thresholdValue: r.thresholdValue ?? r.threshold_value ?? 0,
    thresholdValueMax: r.thresholdValueMax ?? r.threshold_value_max,
    executionMode: r.executionMode ?? r.execution_mode ?? "immediate",
    isActive: r.isActive ?? r.is_active ?? false,
  }));

  // unwrap destinations & normalize
  const rawDestinations: any[] = Array.isArray((destinationsRes as any)?.data)
    ? (destinationsRes as any).data
    : Array.isArray(destinationsRes)
    ? (destinationsRes as any)
    : [];

  const destinationsArray: PaymentDestination[] = rawDestinations.map((d) => ({
    id: d.id,
    destinationName: d.destinationName ?? d.destination_name ?? "",
    destinationType: d.destinationType ?? d.destination_type ?? "",
  }));

  const selectedScenario = scenarioTypes.find(
    (s) => s.value === parseInt(formData.scenarioType || "0", 10)
  );

  return (
    <Layout>
      <div className="space-y-4 md:space-y-6 px-4 sm:px-6 lg:px-0">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
              Automation Rules
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Create rules to automatically categorize and organize your
              transactions based on specific conditions.
            </p>
          </div>
          <Button
            variant="black"
            onClick={() => setIsModalOpen(true)}
            className="w-full sm:w-auto flex items-center justify-center"
          >
            <PlusIcon className="h-4 w-4 sm:h-5 sm:w-5 mr-2" />
            Add Rule
          </Button>
        </div>

        {/* Rules List */}
        <Card>
          <div className="p-4 md:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 gap-3">
              <h2 className="text-lg font-semibold text-gray-900">All Rules</h2>
              <button className="flex items-center justify-center gap-2 px-3 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium text-gray-700 sm:w-auto w-full">
                <FunnelIcon className="h-4 w-4" />
                Filter
              </button>
            </div>

            {isLoading ? (
              <div className="text-center py-8">Loading...</div>
            ) : rulesArray.length > 0 ? (
              <>
                {/* Mobile View - Card Layout */}
                <div className="block sm:hidden space-y-3">
                  {rulesArray.map((rule) => {
                    const scenario = scenarioTypes.find(
                      (s) => s.value === rule.scenarioType
                    );
                    return (
                      <div
                        key={rule.id}
                        className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors"
                      >
                        <div className="flex justify-between items-start mb-3">
                          <div className="flex-1">
                            <p className="font-medium text-gray-900">
                              {rule.ruleName}
                            </p>
                            <p className="text-sm text-gray-500 mt-1">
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
                            </p>
                          </div>
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ml-2 ${
                              rule.isActive
                                ? "bg-black text-white"
                                : "bg-gray-200 text-gray-800"
                            }`}
                          >
                            {rule.isActive ? "Enabled" : "Disabled"}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-xs text-gray-500 mb-3">
                          <div>
                            <span className="font-medium">Category:</span>
                            <span className="ml-1 inline-flex items-center px-1.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              Income
                            </span>
                          </div>
                          <div>
                            <span className="font-medium">Action:</span>
                            <span className="ml-1">Transfer</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 pt-3 border-t border-gray-100">
                          <button
                            className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 text-xs text-gray-600 hover:bg-gray-100 rounded transition-colors"
                            onClick={() => toggleRuleMutation.mutate(rule.id)}
                          >
                            <PencilIcon className="h-3 w-3" />
                            {rule.isActive ? "Disable" : "Enable"}
                          </button>
                          <button className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 text-xs text-red-600 hover:bg-red-50 rounded transition-colors">
                            <TrashIcon className="h-3 w-3" />
                            Delete
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Desktop View - Table Layout */}
                <div className="hidden sm:block overflow-x-auto -mx-4 md:-mx-6">
                  <div className="inline-block min-w-full align-middle">
                    <table className="min-w-full">
                      <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-900 uppercase tracking-wider">
                            Rule Name
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-900 uppercase tracking-wider">
                            Category
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-900 uppercase tracking-wider">
                            Condition
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-900 uppercase tracking-wider">
                            Action
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-900 uppercase tracking-wider">
                            Status
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-900 uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {rulesArray.map((rule) => {
                          const scenario = scenarioTypes.find(
                            (s) => s.value === rule.scenarioType
                          );
                          return (
                            <tr key={rule.id} className="hover:bg-gray-50">
                              <td className="px-4 py-3 text-sm text-gray-900 whitespace-nowrap">
                                {rule.ruleName}
                              </td>
                              <td className="px-4 py-3 text-sm whitespace-nowrap">
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                  Income
                                </span>
                              </td>
                              <td className="px-4 py-3 text-sm text-gray-600 whitespace-nowrap">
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
                              <td className="px-4 py-3 text-sm text-gray-600 whitespace-nowrap">
                                Transfer to destination
                              </td>
                              <td className="px-4 py-3 text-sm whitespace-nowrap">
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
                              <td className="px-4 py-3 text-sm whitespace-nowrap">
                                <button
                                  className="text-blue-600 hover:text-blue-800 mr-3 text-sm font-medium"
                                  onClick={() =>
                                    toggleRuleMutation.mutate(rule.id)
                                  }
                                >
                                  {rule.isActive ? "Disable" : "Enable"}
                                </button>
                                <button className="text-red-600 hover:text-red-800 text-sm font-medium">
                                  Delete
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-500">No rules created yet</p>
                <Button
                  variant="black"
                  className="mt-4 w-full sm:w-auto"
                  onClick={() => setIsModalOpen(true)}
                >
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
              className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm sm:text-base"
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
              className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm sm:text-base"
              value={formData.destinationId}
              onChange={(e) =>
                setFormData({ ...formData, destinationId: e.target.value })
              }
              required
              aria-label="Payment Destination"
              title="Payment Destination"
            >
              <option value="">Select destination...</option>
              {destinationsArray.map((dest) => (
                <option key={dest.id} value={dest.id}>
                  {dest.destinationName} - {dest.destinationType}
                </option>
              ))}
            </select>
            {destinationsArray.length === 0 && (
              <p className="mt-1 text-xs text-gray-500">
                No payment destinations found for this user.
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
              className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm sm:text-base"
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

          <div className="flex flex-col sm:flex-row gap-3 pt-4">
            <Button
              type="submit"
              variant="black"
              className="flex-1"
              isLoading={createRuleMutation.isPending}
            >
              Create Rule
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

export default Rules;
