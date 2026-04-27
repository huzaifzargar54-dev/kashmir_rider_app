"use client";

import { useSearchParams, useRouter } from "next/navigation";
import {
  useDrivers,
  useVerifyDriver,
  useBlockDriver,
} from "../../../features/drivers/hooks";

// Assuming you have basic UI components (like shadcn/ui)
import { Button } from "../../../components/ui/Button";
import { Badge } from "../../../components/ui/Badge";

export default function DriversPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // 1. Read state strictly from the URL
  const page = parseInt(searchParams.get("page")) || 1;
  const vehicleType = searchParams.get("vehicleType") || "";
  const verifiedParam = searchParams.get("verified");

  const verified =
    verifiedParam === "true"
      ? true
      : verifiedParam === "false"
        ? false
        : undefined;

  // 2. Fetch data via React Query
  const { data, isLoading } = useDrivers({
    page,
    limit: 10,
    vehicleType,
    verified,
  });
  const verifyMutation = useVerifyDriver();
  const blockMutation = useBlockDriver();

  // 3. Update URL when filters change
  const handleFilterChange = (key, value) => {
    const params = new URLSearchParams(searchParams);
    if (value !== undefined && value !== "") params.set(key, value);
    else params.delete(key);

    params.set("page", "1"); // Reset to page 1 on filter change
    router.push(`?${params.toString()}`);
  };

  if (isLoading)
    return <div className="p-8 text-center">Loading Drivers...</div>;

  const { drivers, pagination } = data || {};

  return (
    <div className="p-8 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Driver Management</h1>

        {/* FILTERS */}
        <div className="flex gap-4">
          <select
            className="border p-2 rounded"
            value={vehicleType}
            onChange={(e) => handleFilterChange("vehicleType", e.target.value)}
          >
            <option value="">All Vehicles</option>
            <option value="E_RICKSHAW">E-Rickshaw</option>
            <option value="AUTO">Auto</option>
          </select>

          <select
            className="border p-2 rounded"
            value={verified}
            onChange={(e) => handleFilterChange("verified", e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="true">Verified</option>
            <option value="false">Pending</option>
          </select>
        </div>
      </div>

      {/* DATA TABLE */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="p-4 font-semibold">Phone Number</th>
              <th className="p-4 font-semibold">Vehicle</th>
              <th className="p-4 font-semibold">Status</th>
              <th className="p-4 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {drivers?.map((driver) => (
              <tr key={driver.id} className="border-b hover:bg-gray-50">
                <td className="p-4">{driver.user.phone_number}</td>
                <td className="p-4">{driver.vehicle_type}</td>
                <td className="p-4">
                  <Badge color={driver.is_verified ? "green" : "yellow"}>
                    {driver.is_verified ? "Verified" : "Pending"}
                  </Badge>
                </td>
                <td className="p-4 text-right space-x-2">
                  {!driver.is_verified ? (
                    <Button
                      onClick={() => verifyMutation.mutate(driver.id)}
                      disabled={verifyMutation.isPending}
                    >
                      Verify
                    </Button>
                  ) : (
                    <Button
                      variant="danger"
                      onClick={() => blockMutation.mutate(driver.id)}
                      disabled={blockMutation.isPending}
                    >
                      Block
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* PAGINATION */}
      <div className="flex justify-between items-center">
        <span className="text-sm text-gray-500">
          Showing Page {pagination?.currentPage} of {pagination?.totalPages}
        </span>
        <div className="space-x-2">
          <Button
            disabled={page === 1}
            onClick={() => handleFilterChange("page", (page - 1).toString())}
          >
            Previous
          </Button>
          <Button
            disabled={page >= pagination?.totalPages}
            onClick={() => handleFilterChange("page", (page + 1).toString())}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}
