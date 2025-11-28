"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { DashboardHeader } from "@/components/dashboard-header"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { StatCard } from "@/components/stat-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

interface Invoice {
  id: string
  invoice_number: string
  total_amount: number
  invoice_date: string
  customer_name: string
}

interface DashboardStats {
  todaysSales: number
  totalStockItems: number
  lowStockCount: number
  pendingServicesCount: number
  recentInvoices: Invoice[]
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [userRole, setUserRole] = useState("staff")
  const [userName, setUserName] = useState("User")
  const router = useRouter()

  useEffect(() => {
    // `user_id` is set as an httpOnly cookie and cannot be read from
    // `document.cookie`. Rely on the non-httpOnly `user_role` cookie set
    // at login to determine client-side auth state. Insecure for
    // production — prefer server-side auth checks for protection.
    const role = document.cookie
      .split("; ")
      .find((row) => row.startsWith("user_role="))
      ?.split("=")[1]

    if (!role) {
      router.push("/login")
      return
    }

    setUserRole(role || "staff")

    const fetchStats = async () => {
      try {
        const response = await fetch("/api/dashboard/stats")
        const data = await response.json()
        // Coerce numeric strings coming from the API/DB into numbers.
        const parsed: DashboardStats = {
          todaysSales: Number(data.todaysSales) || 0,
          totalStockItems: Number(data.totalStockItems) || 0,
          lowStockCount: Number(data.lowStockCount) || 0,
          pendingServicesCount: Number(data.pendingServicesCount) || 0,
          recentInvoices: Array.isArray(data.recentInvoices)
            ? data.recentInvoices.map((inv: any) => ({
                ...inv,
                total_amount: Number(inv.total_amount) || 0,
              }))
            : [],
        }

        setStats(parsed)
      } catch (error) {
        console.error("Failed to fetch stats:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchStats()
  }, [router])

  if (isLoading || !stats) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p>Loading dashboard...</p>
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-gray-100">
      <DashboardSidebar userRole={userRole} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <DashboardHeader userName={userName} userRole={userRole} />
        <main className="flex-1 overflow-auto p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <StatCard
              title="Today's Sales"
              value={`$${stats.todaysSales.toFixed(2)}`}
              description="Total sales for today"
            />
            <StatCard title="Stock Items" value={stats.totalStockItems} description="Total items in inventory" />
            <StatCard
              title="Low Stock"
              value={stats.lowStockCount}
              description="Items below threshold"
              trend={stats.lowStockCount > 0 ? "down" : "neutral"}
            />
            <StatCard
              title="Pending Services"
              value={stats.pendingServicesCount}
              description="Active service requests"
            />
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Recent Invoices</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Invoice #</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {stats.recentInvoices.map((invoice) => (
                    <TableRow key={invoice.id}>
                      <TableCell className="font-medium">{invoice.invoice_number}</TableCell>
                      <TableCell>{invoice.customer_name}</TableCell>
                      <TableCell>{new Date(invoice.invoice_date).toLocaleDateString()}</TableCell>
                      <TableCell className="text-right font-medium">${invoice.total_amount.toFixed(2)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  )
}
