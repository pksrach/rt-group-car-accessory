"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"

interface NavItem {
  label: string
  href: string
  roles?: string[]
}

const navItems: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", roles: ["admin", "staff"] },
  { label: "Products", href: "/dashboard/products", roles: ["admin", "staff"] },
  { label: "Inventory", href: "/dashboard/inventory", roles: ["admin", "staff"] },
  { label: "Stock Import", href: "/dashboard/imports", roles: ["admin", "staff"] },
  { label: "Point of Sale", href: "/dashboard/pos", roles: ["admin", "staff"] },
  { label: "Invoices", href: "/dashboard/invoices", roles: ["admin", "staff"] },
  { label: "Services", href: "/dashboard/services", roles: ["admin", "staff"] },
  { label: "Customers", href: "/dashboard/customers", roles: ["admin", "staff"] },
  { label: "Reports", href: "/dashboard/reports", roles: ["admin", "staff"] },
  { label: "Expenses", href: "/dashboard/expenses", roles: ["admin"] },
  { label: "Settings", href: "/dashboard/settings", roles: ["admin"] },
]

interface DashboardSidebarProps {
  userRole?: string
}

export function DashboardSidebar({ userRole = "staff" }: DashboardSidebarProps) {
  const pathname = usePathname()

  const filteredItems = navItems.filter((item) => item.roles?.includes(userRole))

  return (
    <aside className="w-64 bg-gray-900 text-white h-screen overflow-y-auto sticky top-0">
      <nav className="p-4 space-y-2">
        {filteredItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "block px-4 py-2 rounded-lg transition-colors",
              pathname === item.href ? "bg-blue-600 text-white" : "text-gray-300 hover:bg-gray-800",
            )}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </aside>
  )
}
