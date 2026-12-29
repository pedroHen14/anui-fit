'use client'

import type { Metadata } from 'next'

// Note: Metadata must be exported from a Server Component
// This is a Client Component for interactivity, but actual metadata
// should be handled at a parent Server Component level

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // TODO: Implement session check and role verification (admin)
  // Redirect to login if not authenticated or not admin
  // Implement sidebar, navigation, etc.

  return (
    <div className="flex min-h-screen">
      <aside className="w-64 bg-gray-900 text-white">
        {/* Sidebar */}
        <nav className="p-4">
          <h2 className="text-xl font-bold mb-8">anui-fit Admin</h2>
          {/* Navigation items will go here */}
        </nav>
      </aside>
      <main className="flex-1 bg-gray-50 p-8">{children}</main>
    </div>
  )
}
