import React from "react";

interface StatsCardProps {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
  color?: string;
}

const StatsCard: React.FC<StatsCardProps> = ({ label, value, icon, color }) => (
  <div className={`p-4 rounded-xl border shadow ${color || "bg-white"}`}>
    {icon && <div className="mb-2">{icon}</div>}
    <div className="text-lg font-bold">{value}</div>
    <div className="text-sm text-gray-600">{label}</div>
  </div>
);

export default StatsCard;
