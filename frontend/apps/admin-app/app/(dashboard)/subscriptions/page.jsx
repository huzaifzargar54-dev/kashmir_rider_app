"use client";

import { useSearchParams, useRouter } from "next/navigation";
import {
  useSubscriptions,
  useUpdateSubscription,
} from "../../../features/subscriptions/hooks";
import { Button } from "../../../components/ui/Button";

export default function SubscriptionsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const page = parseInt(searchParams.get("page")) || 1;
  const limit = 10;

  const { data, isLoading, isError } = useSubscriptions({ page, limit });
  const updateMutation = useUpdateSubscription();

  const handlePageChange = (newPage) => {
    const params = new URLSearchParams(searchParams);
    params.set("page", newPage.toString());
    router.push(`?${params.toString()}`);
  };

  const handleStatusChange = (subId, newStatus) => {
    // Prevent accidental clicks with a quick confirm dialog
    if (
      confirm(
        `Are you sure you want to change this subscription to ${newStatus}?`,
      )
    ) {
      updateMutation.mutate({ id: subId, status: newStatus });
    }
  };

  if (isLoading)
    return <div className="p-8 text-center">Loading Subscriptions...</div>;
  if (isError)
    return (
      <div className="p-8 text-red-500">Failed to load subscriptions.</div>
    );

  const { subscriptions, pagination } = data;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Driver Subscriptions</h1>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="p-4 font-semibold text-gray-700">Driver Phone</th>
              <th className="p-4 font-semibold text-gray-700">Vehicle Info</th>
              <th className="p-4 font-semibold text-gray-700">Valid Until</th>
              <th className="p-4 font-semibold text-gray-700 text-right">
                Update Status
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {subscriptions.map((sub) => {
              const driverPhone = sub.driver?.user?.phone_number || "Unknown";
              const vehicleNum = sub.driver?.vehicle_number || "N/A";
              const isExpired = new Date(sub.valid_to) < new Date();

              return (
                <tr key={sub.id} className="hover:bg-gray-50 transition-colors">
                  <td className="p-4 font-medium">{driverPhone}</td>
                  <td className="p-4 text-gray-600">{vehicleNum}</td>
                  <td className="p-4">
                    <span
                      className={
                        isExpired ? "text-red-500 font-medium" : "text-gray-600"
                      }
                    >
                      {new Date(sub.valid_to).toLocaleDateString()}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <select
                      className={`border p-2 rounded-md shadow-sm text-sm font-medium ${
                        sub.status === "ACTIVE"
                          ? "bg-green-50 border-green-200 text-green-700"
                          : sub.status === "EXPIRED"
                            ? "bg-red-50 border-red-200 text-red-700"
                            : "bg-gray-50 border-gray-200 text-gray-700"
                      }`}
                      value={sub.status}
                      onChange={(e) =>
                        handleStatusChange(sub.id, e.target.value)
                      }
                      disabled={updateMutation.isPending}
                    >
                      <option value="ACTIVE">ACTIVE</option>
                      <option value="EXPIRED">EXPIRED</option>
                      <option value="CANCELLED">CANCELLED</option>
                    </select>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between bg-white p-4 rounded-lg border border-gray-200">
        <div className="text-sm text-gray-500">
          Page {pagination.currentPage} of {pagination.totalPages}
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            disabled={page === 1}
            onClick={() => handlePageChange(page - 1)}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            disabled={page >= pagination.totalPages}
            onClick={() => handlePageChange(page + 1)}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}
