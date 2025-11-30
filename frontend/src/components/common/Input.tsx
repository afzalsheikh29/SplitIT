import React from "react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

const Input: React.FC<InputProps> = ({
  label,
  error,
  className = "",
  ...props
}) => {
  return (
    <div className="space-y-2">
      {label && (
        <label className="block text-sm font-medium text-gray-700">
          {label}
        </label>
      )}
      <input
        className={[
          "w-full px-3 py-2",
          "rounded-md",
          "border border-gray-200",          // light grey border
          "bg-gray-50",                      // light grey background
          "text-sm text-gray-900",
          "placeholder:text-gray-400",
          "focus:outline-none focus:ring-1 focus:ring-gray-300 focus:border-gray-300",
          "disabled:opacity-50 disabled:cursor-not-allowed",
          error ? "border-red-500" : "",
          className,
        ].join(" ")}
        {...props}
      />
      {error && (
        <p className="text-xs text-red-500">
          {error}
        </p>
      )}
    </div>
  );
};

export default Input;
