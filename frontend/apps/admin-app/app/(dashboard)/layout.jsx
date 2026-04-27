"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAdminLogout } from "../../features/auth/hooks";
import { Button } from "../../components/ui/Button"; // Assuming you have this

const navItems = [
  { name: "Dashboard", href: "/" },
  { name: "Drivers", href: "/drivers" },
  { name: "Riders", href: "/riders" },
  { name: "Rides", href: "/rides" },
  { name: "Subscriptions", href: "/subscriptions" },
];

export default function DashboardLayout({ children }) {
  const pathname = usePathname();
  const logout = useAdminLogout();

  return (
    <div className="min-h-screen flex bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
        <div className="h-16 flex items-center px-6 border-b border-gray-200">
          <h1 className="text-xl font-bold text-gray-900">Admin Portal</h1>
        </div>
        <nav className="flex-1 px-4 py-6 space-y-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`block px-4 py-2 rounded-md transition-colors ${
                  isActive
                    ? "bg-black text-white"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                {item.name}
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-gray-200">
          <Button variant="danger" className="w-full" onClick={logout}>
            Sign Out
          </Button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Top Navbar */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-8">
          <h2 className="text-lg font-medium text-gray-800">
            Kashmir Hyperlocal Ride Service
          </h2>
          {/* Add a profile avatar or notification bell here later */}
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-auto p-8">{children}</div>
      </main>
    </div>
  );
}
