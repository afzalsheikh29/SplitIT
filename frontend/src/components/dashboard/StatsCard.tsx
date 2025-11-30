// frontend/src/components/dashboard/StatsCard.tsx
import React from "react";
import Card from "../common/Card";

interface StatsCardProps {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
  // optional accent: "green" | "red" | "blue" | "gray"
  accent?: "green" | "red" | "blue" | "gray";
}

const accentToClasses = (accent?: StatsCardProps["accent"]) => {
  switch (accent) {
    case "green":
      return {
        valueClass: "text-green-600",
        iconWrap: "bg-green-50",
      };
    case "red":
      return {
        valueClass: "text-red-600",
        iconWrap: "bg-red-50",
      };
    case "blue":
      return {
        valueClass: "text-blue-600",
        iconWrap: "bg-blue-50",
      };
    default:
      return {
        valueClass: "text-gray-900",
        iconWrap: "bg-gray-100",
      };
  }
};

const StatsCard: React.FC<StatsCardProps> = ({
  label,
  value,
  icon,
  accent = "gray",
}) => {
  const { valueClass, iconWrap } = accentToClasses(accent);

  return (
    // Use the shared Card for consistent look & feel
    <Card className="p-4 md:p-5 bg-white shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-2 md:mb-3">
        <div className="flex-1">
          <p className="text-xs sm:text-sm font-medium text-gray-600 mb-1">
            {label}
          </p>
        </div>

        {icon && (
          <div
            className={`h-7 w-7 sm:h-8 sm:w-8 ${iconWrap} rounded-md flex items-center justify-center flex-shrink-0`}
          >
            {/* icon should be e.g. <CurrencyDollarIcon ... /> */}
            {icon}
          </div>
        )}
      </div>

      <p className={`text-lg sm:text-xl md:text-2xl font-bold ${valueClass} mb-1`}>
        {value}
      </p>

      {/* small subtitle kept for parity with original design */}
      <p className="text-xs text-gray-500">Current</p>
    </Card>
  );
};

export default StatsCard;
