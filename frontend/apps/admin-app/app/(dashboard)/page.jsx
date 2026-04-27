"use client";

import { useDashboardStats } from "../../features/dashboard/hooks";

export default function DashboardPage() {
  const { data: stats, isLoading, isError } = useDashboardStats();

  if (isLoading) return <div className="p-8">Loading metrics...</div>;
  if (isError)
    return <div className="p-8 text-red-500">Failed to load metrics.</div>;

  const metricCards = [
    {
      label: "Total Riders",
      value: stats?.riders || 0,
      color: "text-blue-600",
    },
    {
      label: "Total Drivers",
      value: stats?.drivers || 0,
      color: "text-green-600",
    },
    {
      label: "Active Drivers Online",
      value: stats?.activeDrivers || 0,
      color: "text-amber-500",
    },
    {
      label: "Rides Today",
      value: stats?.ridesToday || 0,
      color: "text-purple-600",
    },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-900">Platform Overview</h1>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metricCards.map((card, index) => (
          <div
            key={index}
            className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col justify-center"
          >
            <h3 className="text-sm font-medium text-gray-500">{card.label}</h3>
            <p className={`text-4xl font-bold mt-2 ${card.color}`}>
              {card.value}
            </p>
          </div>
        ))}
      </div>

      {/* Future space for Mapbox or Revenue Charts */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 h-96 flex items-center justify-center bg-gray-50">
        <p className="text-gray-400 font-medium">
          Mapbox Live Tracking Integration coming soon...
        </p>
      </div>
    </div>
  );
}
