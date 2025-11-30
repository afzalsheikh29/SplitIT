import React from "react";
import Layout from "../components/layout/Layout";
import Card from "../components/common/Card";

const Events: React.FC = () => {
  return (
    <Layout>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-gray-900">Activity Events</h1>
        <Card className="p-6">
          <p className="text-gray-600">
            Event tracking interface coming soon...
          </p>
        </Card>
      </div>
    </Layout>
  );
};

export default Events;
