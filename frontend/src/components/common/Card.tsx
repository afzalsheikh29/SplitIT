// src/components/common/Card.tsx
import React from "react";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  role?: string;
}

const Card: React.FC<CardProps> = ({ children, className = "", role = "region" }) => {
  // Clean, neutral card: white background, subtle shadow, rounded corners.
  // Accepts additional classes through `className`.
  return (
    <div
      role={role}
      className={`rounded-xl bg-white shadow-sm ${className}`}
    >
      {children}
    </div>
  );
};

export default Card;
