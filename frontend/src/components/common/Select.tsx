import React from "react";

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: Array<{ label: string; value: string }>;
  error?: string;
}

const Select: React.FC<SelectProps> = ({ label, options, error, ...props }) => (
  <div className="space-y-2">
    {label && <label className="block text-sm font-medium">{label}</label>}
    <select
      className={`w-full px-4 py-2 rounded-lg border-2 border-gray-300 ${
        error ? "border-red-500" : ""
      }`}
      {...props}
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
    {error && <span className="text-sm text-red-500">{error}</span>}
  </div>
);

export default Select;
