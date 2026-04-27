"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useRides } from "../../../features/rides/hooks";
import { Button } from "../../../components/ui/Button";
import { Badge } from "../../../components/ui/Badge";

export default function RidesPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const page = parseInt(searchParams.get("page")) || 1;
  const limit = 10;
  const statusParam = searchParams.get("status");

  const status = statusParam && statusParam !== "" ? statusParam : undefined;

  const { data, isLoading, isError } = useRides({ page, limit, status });

  const handleFilterChange = (key, value) => {
    const params = new URLSearchParams(searchParams);

    if (value !== undefined && value !== "") {
      params.set(key, value);
    } else {
      params.delete(key);
    }

    params.set("page", "1");
    router.push(`?${params.toString()}`);
  };

  if (isLoading) return <div className="p-8 text-center">Loading Rides...</div>;
  if (isError)
    return <div className="p-8 text-red-500">Failed to load rides.</div>;

  const { rides, pagination } = data;

  const getStatusColor = (rideStatus) => {
    const colors = {
      SEARCHING: "yellow",
      ACCEPTED: "blue",
      IN_PROGRESS: "purple",
      COMPLETED: "green",
      CANCELLED: "red",
    };
    return colors[rideStatus] || "gray";
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Ride Operations</h1>

        <select
          className="border border-gray-300 p-2 rounded-md bg-white shadow-sm"
          value={status}
          onChange={(e) => handleFilterChange("status", e.target.value)}
        >
          <option value="">All Statuses</option>
          <option value="SEARCHING">Searching</option>
          <option value="ACCEPTED">Accepted</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="COMPLETED">Completed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="p-4 font-semibold text-gray-700">Ride ID</th>
              <th className="p-4 font-semibold text-gray-700">Rider Phone</th>
              <th className="p-4 font-semibold text-gray-700">Driver Phone</th>
              <th className="p-4 font-semibold text-gray-700">
                Price (Min/Max)
              </th>
              <th className="p-4 font-semibold text-gray-700">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {rides.map((ride) => (
              <tr key={ride.id} className="hover:bg-gray-50 transition-colors">
                <td className="p-4 font-mono text-xs text-gray-400">
                  {ride.id.substring(0, 8)}...
                </td>
                <td className="p-4 font-medium">
                  {ride.rider?.phone_number || "Unknown"}
                </td>
                <td className="p-4 text-gray-600">
                  {/* Optional chaining is crucial here because SEARCHING rides have no driver yet */}
                  {ride.assigned_driver?.user?.phone_number || "Unassigned"}
                </td>
                <td className="p-4 text-gray-600">
                  ₹{(ride.price_min / 100).toFixed(2)} - ₹
                  {(ride.price_max / 100).toFixed(2)}
                </td>
                <td className="p-4">
                  <Badge color={getStatusColor(ride.status)}>
                    {ride.status}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
      <div className="flex items-center justify-between bg-white p-4 rounded-lg border border-gray-200">
        <div className="text-sm text-gray-500">
          Showing Page {pagination.currentPage} of {pagination.totalPages}
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            disabled={page === 1}
            onClick={() => handleFilterChange("page", page - 1)}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            disabled={page >= pagination.totalPages}
            onClick={() => handleFilterChange("page", page + 1)}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}
