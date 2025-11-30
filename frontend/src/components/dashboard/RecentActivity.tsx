import React from "react";

interface ActivityItem {
  id: string;
  type: string;
  description: string;
  date: string;
}

interface RecentActivityProps {
  activities: ActivityItem[];
}

const RecentActivity: React.FC<RecentActivityProps> = ({ activities }) => (
  <ul className="space-y-2">
    {activities.map((act) => (
      <li key={act.id} className="text-sm">
        <span>{act.type}: </span>
        <span>{act.description}</span>
        <span className="text-xs text-gray-500"> ({act.date})</span>
      </li>
    ))}
  </ul>
);

export default RecentActivity;
