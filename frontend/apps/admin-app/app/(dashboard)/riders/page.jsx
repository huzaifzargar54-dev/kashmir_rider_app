"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useRiders } from "../../../features/riders/hooks";
import { Button } from "../../../components/ui/Button";

export default function RidersPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Extract pagination from URL
  const page = parseInt(searchParams.get("page")) || 1;
  const limit = parseInt(searchParams.get("limit")) || 10;

  const { data, isLoading, isError } = useRiders({ page, limit });

  const handlePageChange = (newPage) => {
    const params = new URLSearchParams(searchParams);
    params.set("page", newPage.toString());
    router.push(`?${params.toString()}`);
  };

  if (isLoading)
    return <div className="p-8 text-center">Loading Riders...</div>;
  if (isError)
    return <div className="p-8 text-red-500">Failed to load rider data.</div>;

  const { riders, pagination } = data;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Rider Directory</h1>
        <p className="text-gray-500">
          Total Registered Riders: {pagination.totalItems}
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="p-4 font-semibold text-gray-700">Rider ID</th>
              <th className="p-4 font-semibold text-gray-700">Phone Number</th>
              <th className="p-4 font-semibold text-gray-700">Email</th>
              <th className="p-4 font-semibold text-gray-700">Joined Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {riders.map((rider) => (
              <tr key={rider.id} className="hover:bg-gray-50 transition-colors">
                <td className="p-4 font-mono text-xs text-gray-400">
                  {rider.id}
                </td>
                <td className="p-4 font-medium text-gray-900">
                  {rider.phone_number}
                </td>
                <td className="p-4 text-gray-600">{rider.email || "N/A"}</td>
                <td className="p-4 text-gray-500">
                  {new Date(rider.created_at).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Enterprise Pagination Controls */}
      <div className="flex items-center justify-between bg-white p-4 rounded-lg border border-gray-200">
        <div className="text-sm text-gray-500">
          Showing <span className="font-medium">{(page - 1) * limit + 1}</span>{" "}
          to{" "}
          <span className="font-medium">
            {Math.min(page * limit, pagination.totalItems)}
          </span>{" "}
          of <span className="font-medium">{pagination.totalItems}</span> riders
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
