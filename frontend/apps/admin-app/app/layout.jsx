"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import "./globals.css";

export default function RootLayout({ children }) {
  // Ensure the query client is created once per session
  const [queryClient] = useState(() => new QueryClient());

  return (
    <html lang="en">
      <title>Admin Portal | Hyperlocal Ride Service</title>
      <body>
        <QueryClientProvider client={queryClient}>
          {children}
        </QueryClientProvider>
      </body>
    </html>
  );
}
