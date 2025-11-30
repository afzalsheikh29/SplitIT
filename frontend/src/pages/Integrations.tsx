import React, { useState } from "react";
import Layout from "../components/layout/Layout";
import Card from "../components/common/Card";
import Button from "../components/common/Button";
import { 
  BuildingLibraryIcon,
  CreditCardIcon,
  DevicePhoneMobileIcon,
  CheckCircleIcon
} from "@heroicons/react/24/outline";

interface Integration {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: 'banking' | 'payment';
  connected: boolean;
  color: string;
}

const Integrations: React.FC = () => {
  const [integrations, setIntegrations] = useState<Integration[]>([
    {
      id: "1",
      name: "Bank Account",
      description: "Connect your bank account for automatic transaction imports",
      icon: "bank",
      category: "banking",
      connected: true,
      color: "blue"
    },
    {
      id: "2",
      name: "PayPal",
      description: "Sync your PayPal transactions automatically",
      icon: "paypal",
      category: "payment",
      connected: true,
      color: "purple"
    },
    {
      id: "3",
      name: "Stripe",
      description: "Import business transactions from Stripe",
      icon: "stripe",
      category: "payment",
      connected: true,
      color: "purple"
    },
    {
      id: "4",
      name: "Venmo",
      description: "Track peer-to-peer payments from Venmo",
      icon: "venmo",
      category: "payment",
      connected: false,
      color: "purple"
    },
    {
      id: "5",
      name: "Google Pay",
      description: "Import transactions from Google Pay",
      icon: "googlepay",
      category: "payment",
      connected: false,
      color: "purple"
    },
    {
      id: "6",
      name: "Apple Pay",
      description: "Sync Apple Pay transactions",
      icon: "applepay",
      category: "payment",
      connected: false,
      color: "purple"
    }
  ]);

  const connectedCount = integrations.filter(i => i.connected).length;
  const totalCount = integrations.length;

  const handleConnect = (id: string) => {
    setIntegrations(prev =>
      prev.map(integration =>
        integration.id === id
          ? { ...integration, connected: true }
          : integration
      )
    );
  };

  const handleManage = (id: string) => {
    console.log("Manage integration:", id);
  };

  const getIcon = (iconName: string, color: string) => {
    const colorClass = color === 'blue' ? 'text-blue-600' : 'text-purple-600';
    const bgClass = color === 'blue' ? 'bg-blue-100' : 'bg-purple-100';

    if (iconName === 'bank') {
      return (
        <div className={`w-12 h-12 rounded-lg ${bgClass} flex items-center justify-center`}>
          <BuildingLibraryIcon className={`h-6 w-6 ${colorClass}`} />
        </div>
      );
    }

    return (
      <div className={`w-12 h-12 rounded-lg ${bgClass} flex items-center justify-center`}>
        <CreditCardIcon className={`h-6 w-6 ${colorClass}`} />
      </div>
    );
  };

  const bankingIntegrations = integrations.filter(i => i.category === 'banking');
  const paymentIntegrations = integrations.filter(i => i.category === 'payment');

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Integrations</h1>
          <p className="text-sm text-gray-500 mt-1">
            Connect your financial accounts and payment platforms to automatically sync transactions and keep your records up to date.
          </p>
        </div>

        {/* Connected Services Stats */}
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Connected Services</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                {connectedCount} / {totalCount}
              </p>
            </div>
            <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center">
              <CheckCircleIcon className="h-8 w-8 text-blue-600" />
            </div>
          </div>
        </Card>

        {/* Banking Section */}
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Banking</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {bankingIntegrations.map((integration) => (
              <Card key={integration.id} className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4">
                    {getIcon(integration.icon, integration.color)}
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <h3 className="text-base font-semibold text-gray-900">
                          {integration.name}
                        </h3>
                        {integration.connected && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                            Connected
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-600 mt-1">
                        {integration.description}
                      </p>
                      <div className="mt-4">
                        {integration.connected ? (
                          <button
                            onClick={() => handleManage(integration.id)}
                            className="text-sm font-medium text-gray-700 hover:text-gray-900"
                          >
                            Manage
                          </button>
                        ) : (
                          <Button
                            onClick={() => handleConnect(integration.id)}
                            variant="black"
                            className="px-4 py-2"
                          >
                            Connect
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Payment Platforms Section */}
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Payment Platforms</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {paymentIntegrations.map((integration) => (
              <Card key={integration.id} className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4">
                    {getIcon(integration.icon, integration.color)}
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <h3 className="text-base font-semibold text-gray-900">
                          {integration.name}
                        </h3>
                        {integration.connected && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                            Connected
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-600 mt-1">
                        {integration.description}
                      </p>
                      <div className="mt-4">
                        {integration.connected ? (
                          <button
                            onClick={() => handleManage(integration.id)}
                            className="text-sm font-medium text-gray-700 hover:text-gray-900"
                          >
                            Manage
                          </button>
                        ) : (
                          <Button
                            onClick={() => handleConnect(integration.id)}
                            variant="black"
                            className="px-4 py-2"
                          >
                            Connect
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Integrations;
