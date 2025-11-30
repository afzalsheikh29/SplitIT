import React from "react";
import Layout from "../components/layout/Layout";
import Card from "../components/common/Card";
import {
  ArrowUpIcon,
  ArrowDownIcon,
  CurrencyDollarIcon,
} from "@heroicons/react/24/outline";

const Dashboard: React.FC = () => {
  return (
    <Layout>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Total Balance
                </p>
                <p className="text-3xl font-bold text-gray-900 mt-2">
                  $1,900.00
                </p>
                <p className="text-sm text-gray-500 mt-1">Current balance</p>
              </div>
              <div className="h-12 w-12 bg-blue-100 rounded-full flex items-center justify-center">
                <CurrencyDollarIcon className="h-6 w-6 text-primary" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Total Income
                </p>
                <p className="text-3xl font-bold text-success mt-2">
                  $3,300.00
                </p>
                <p className="text-sm text-gray-500 mt-1">2 transactions</p>
              </div>
              <div className="h-12 w-12 bg-green-100 rounded-full flex items-center justify-center">
                <ArrowUpIcon className="h-6 w-6 text-success" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Total Expenses
                </p>
                <p className="text-3xl font-bold text-danger mt-2">$1,400.00</p>
                <p className="text-sm text-gray-500 mt-1">3 transactions</p>
              </div>
              <div className="h-12 w-12 bg-red-100 rounded-full flex items-center justify-center">
                <ArrowDownIcon className="h-6 w-6 text-danger" />
              </div>
            </div>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Quick Actions
          </h2>
          <div className="flex space-x-4">
            <button className="px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors">
              Add Transaction
            </button>
            <button className="px-6 py-3 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors">
              View Incomes
            </button>
            <button className="px-6 py-3 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors">
              View Expenses
            </button>
          </div>
        </Card>

        {/* Recent Transactions */}
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Recent Transactions
          </h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between py-3 border-b border-gray-200">
              <div className="flex items-center space-x-3">
                <div className="h-10 w-10 bg-green-100 rounded-full flex items-center justify-center">
                  <ArrowUpIcon className="h-5 w-5 text-success" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">Salary</p>
                  <p className="text-sm text-gray-500">Nov 06, 2025</p>
                </div>
              </div>
              <p className="font-semibold text-success">+$2,500.00</p>
            </div>

            <div className="flex items-center justify-between py-3 border-b border-gray-200">
              <div className="flex items-center space-x-3">
                <div className="h-10 w-10 bg-red-100 rounded-full flex items-center justify-center">
                  <ArrowDownIcon className="h-5 w-5 text-danger" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">Rent</p>
                  <p className="text-sm text-gray-500">Nov 07, 2025</p>
                </div>
              </div>
              <p className="font-semibold text-danger">-$1,000.00</p>
            </div>

            <div className="flex items-center justify-between py-3">
              <div className="flex items-center space-x-3">
                <div className="h-10 w-10 bg-green-100 rounded-full flex items-center justify-center">
                  <ArrowUpIcon className="h-5 w-5 text-success" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">Freelance</p>
                  <p className="text-sm text-gray-500">Nov 05, 2025</p>
                </div>
              </div>
              <p className="font-semibold text-success">+$800.00</p>
            </div>
          </div>
        </Card>
      </div>
    </Layout>
  );
};

export default Dashboard;
