import React, { useState } from "react";
import Layout from "../components/layout/Layout";
import Card from "../components/common/Card";
import Button from "../components/common/Button";
import { 
  StarIcon, 
  BoltIcon, 
  TrophyIcon,
  CheckIcon
} from "@heroicons/react/24/outline";
import { CheckIcon as CheckIconSolid } from "@heroicons/react/24/solid";

interface Plan {
  id: string;
  name: string;
  price: number;
  period: string;
  icon: 'star' | 'bolt' | 'trophy';
  features: string[];
  popular?: boolean;
  current?: boolean;
}

interface FAQ {
  question: string;
  answer: string;
}

const Subscriptions: React.FC = () => {
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'yearly'>('monthly');
  const [currentPlan, setCurrentPlan] = useState('free');
  const [transactionCount, setTransactionCount] = useState(12);

  const plans: Plan[] = [
    {
      id: 'free',
      name: 'Free',
      price: 0,
      period: '/mo',
      icon: 'star',
      features: [
        'Up to 50 transactions per month',
        'Basic transaction tracking',
        'Manual data entry',
        'Basic reporting',
        'Email support'
      ],
      current: currentPlan === 'free'
    },
    {
      id: 'pro',
      name: 'Pro',
      price: billingPeriod === 'monthly' ? 9.99 : 8.25,
      period: '/mo',
      icon: 'bolt',
      popular: true,
      features: [
        'Unlimited transactions',
        'Advanced analytics & insights',
        'Automated transaction imports',
        'Custom categories & rules',
        'Receipt scanning & storage',
        'Priority email support',
        'Export to CSV/PDF'
      ],
      current: currentPlan === 'pro'
    },
    {
      id: 'business',
      name: 'Business',
      price: billingPeriod === 'monthly' ? 29.99 : 24.75,
      period: '/mo',
      icon: 'trophy',
      features: [
        'Everything in Pro',
        'Multi-user accounts (up to 5)',
        'Team collaboration features',
        'Advanced automation rules',
        'API access',
        'Custom integrations',
        'Dedicated account manager',
        '24/7 priority support'
      ],
      current: currentPlan === 'business'
    }
  ];

  const faqs: FAQ[] = [
    {
      question: 'Can I change my plan anytime?',
      answer: 'Yes, you can upgrade or downgrade your plan at any time. Changes take effect immediately.'
    },
    {
      question: 'What payment methods do you accept?',
      answer: 'We accept all major credit cards, debit cards, and PayPal.'
    },
    {
      question: 'Is there a free trial?',
      answer: 'The Free plan is available forever. Paid plans come with a 14-day money-back guarantee.'
    }
  ];

  const getIcon = (iconType: 'star' | 'bolt' | 'trophy') => {
    const iconClass = "h-6 w-6";
    switch (iconType) {
      case 'star':
        return <StarIcon className={iconClass} />;
      case 'bolt':
        return <BoltIcon className={iconClass} />;
      case 'trophy':
        return <TrophyIcon className={iconClass} />;
    }
  };

  const handleUpgrade = (planId: string) => {
    setCurrentPlan(planId);
  };

  return (
    <Layout>
      <div className="space-y-8">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900">Choose Your Plan</h1>
          <p className="text-gray-600 mt-2">
            Select the perfect plan for your financial management needs. Upgrade or downgrade anytime.
          </p>
        </div>

        {/* Billing Toggle */}
        <div className="flex justify-center">
          <div className="inline-flex items-center bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setBillingPeriod('monthly')}
              className={`px-6 py-2 rounded-md text-sm font-medium transition-colors ${
                billingPeriod === 'monthly'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setBillingPeriod('yearly')}
              className={`px-6 py-2 rounded-md text-sm font-medium transition-colors ${
                billingPeriod === 'yearly'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Yearly
              <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                Save 17%
              </span>
            </button>
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {plans.map((plan) => (
            <Card
              key={plan.id}
              className={`relative p-6 ${
                plan.popular
                  ? 'border-2 border-black shadow-lg'
                  : 'border border-gray-200'
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-black text-white">
                    Most Popular
                  </span>
                </div>
              )}

              <div className="text-center mb-6">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-gray-100 mb-4">
                  {getIcon(plan.icon)}
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {plan.name}
                </h3>
                <div className="flex items-baseline justify-center">
                  <span className="text-4xl font-bold text-gray-900">
                    ${plan.price.toFixed(2)}
                  </span>
                  <span className="text-gray-600 ml-1">{plan.period}</span>
                </div>
              </div>

              <ul className="space-y-3 mb-6">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-start">
                    <CheckIconSolid className="h-5 w-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-gray-700">{feature}</span>
                  </li>
                ))}
              </ul>

              {plan.current ? (
                <div className="text-center py-3 bg-gray-50 rounded-lg">
                  <span className="text-sm font-medium text-gray-600">
                    Current Plan
                  </span>
                </div>
              ) : (
                <Button
                  onClick={() => handleUpgrade(plan.id)}
                  variant="black"
                  className="w-full"
                >
                  Upgrade
                </Button>
              )}
            </Card>
          ))}
        </div>

        {/* Current Subscription Info */}
        <Card className="p-6 max-w-4xl mx-auto">
          <div className="flex items-start justify-between mb-6">
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-2">
                Current Subscription
              </h2>
              <div className="space-y-1">
                <p className="text-sm text-gray-600">
                  Plan: <span className="font-medium text-gray-900 capitalize">{currentPlan}</span>
                </p>
                <p className="text-sm text-gray-600">
                  Active since Nov 6, 2025
                </p>
              </div>
            </div>
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
              Active
            </span>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">
                Transactions this month
              </span>
              <span className="text-sm font-medium text-gray-900">
                {transactionCount} / 50
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-black h-2 rounded-full transition-all"
                style={{ width: `${(transactionCount / 50) * 100}%` }}
              />
            </div>
          </div>
        </Card>

        {/* FAQ Section */}
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            Frequently Asked Questions
          </h2>
          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <Card key={index} className="p-6">
                <h3 className="text-base font-semibold text-gray-900 mb-2">
                  {faq.question}
                </h3>
                <p className="text-sm text-gray-600">{faq.answer}</p>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Subscriptions;
