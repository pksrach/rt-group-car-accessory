"use client"

import { useEffect, useState } from "react"
import { DashboardHeader } from "@/components/dashboard-header"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

interface SalesReport {
  date: string
  total_invoices: number
  subtotal: number
  total_tax: number
  total_discount: number
  total_sales: number
}

interface ImportReport {
  date: string
  supplier_name: string
  item_count: number
  total_quantity: number
  total_cost: number
}

export default function ReportsPage() {
  const [salesReport, setSalesReport] = useState<SalesReport[]>([])
  const [importReport, setImportReport] = useState<ImportReport[]>([])
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [userRole, setUserRole] = useState("staff")
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    const role = document.cookie
      .split("; ")
      .find((row) => row.startsWith("user_role="))
      ?.split("=")[1]
    setUserRole(role || "staff")

    // Set default date range (last 30 days)
    const today = new Date()
    const thirtyDaysAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)
    setStartDate(thirtyDaysAgo.toISOString().split("T")[0])
    setEndDate(today.toISOString().split("T")[0])
  }, [])

  const fetchReports = async () => {
    setIsLoading(true)
    try {
      const [salesRes, importsRes] = await Promise.all([
        fetch(`/api/reports/sales?startDate=${startDate}&endDate=${endDate}`),
        fetch(`/api/reports/imports?startDate=${startDate}&endDate=${endDate}`),
      ])

      const salesData = await salesRes.json()
      const importsData = await importsRes.json()
      const salesList = Array.isArray(salesData?.dailyReport)
        ? salesData.dailyReport
        : Array.isArray(salesData)
        ? salesData
        : []

      const importsList = Array.isArray(importsData?.imports)
        ? importsData.imports
        : Array.isArray(importsData)
        ? importsData
        : []

      const parsedSales = salesList.map((r: any) => ({
        ...r,
        total_invoices: Number(r.total_invoices) || 0,
        subtotal: Number(r.subtotal) || 0,
        total_tax: Number(r.total_tax) || 0,
        total_discount: Number(r.total_discount) || 0,
        total_sales: Number(r.total_sales) || 0,
      }))

      const parsedImports = importsList.map((r: any) => ({
        ...r,
        item_count: Number(r.item_count) || 0,
        total_quantity: Number(r.total_quantity) || 0,
        total_cost: Number(r.total_cost) || 0,
      }))

      setSalesReport(parsedSales)
      setImportReport(parsedImports)
    } catch (error) {
      console.error("Failed to fetch reports:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleGenerateReport = () => {
    fetchReports()
  }

  const totalSales = salesReport.reduce((sum, row) => sum + Number.parseFloat(row.total_sales || 0), 0)
  const totalImportCost = importReport.reduce((sum, row) => sum + Number.parseFloat(row.total_cost || 0), 0)

  return (
    <div className="flex h-screen bg-gray-100">
      <DashboardSidebar userRole={userRole} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <DashboardHeader userName="User" userRole={userRole} />
        <main className="flex-1 overflow-auto p-6">
          <h1 className="text-2xl font-bold mb-6">Reports & Analytics</h1>

          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Report Filters</CardTitle>
            </CardHeader>
            <CardContent className="flex gap-4 items-end">
              <div>
                <label className="text-sm font-medium">Start Date</label>
                <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
              </div>
              <div>
                <label className="text-sm font-medium">End Date</label>
                <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
              </div>
              <Button onClick={handleGenerateReport} disabled={isLoading}>
                {isLoading ? "Generating..." : "Generate Report"}
              </Button>
            </CardContent>
          </Card>

          <Tabs defaultValue="sales" className="w-full">
            <TabsList>
              <TabsTrigger value="sales">Sales Report</TabsTrigger>
              <TabsTrigger value="imports">Import Report</TabsTrigger>
            </TabsList>

            <TabsContent value="sales">
              <Card>
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <CardTitle>Sales Summary</CardTitle>
                    <div className="text-right">
                      <p className="text-sm text-gray-600">Total Sales</p>
                      <p className="text-2xl font-bold">${totalSales.toFixed(2)}</p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead className="text-right">Invoices</TableHead>
                        <TableHead className="text-right">Subtotal</TableHead>
                        <TableHead className="text-right">Tax</TableHead>
                        <TableHead className="text-right">Discount</TableHead>
                        <TableHead className="text-right">Total Sales</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {salesReport.map((row) => (
                        <TableRow key={row.date}>
                          <TableCell>{new Date(row.date).toLocaleDateString()}</TableCell>
                          <TableCell className="text-right">{row.total_invoices}</TableCell>
                          <TableCell className="text-right">
                            ${Number.parseFloat(row.subtotal || 0).toFixed(2)}
                          </TableCell>
                          <TableCell className="text-right">
                            ${Number.parseFloat(row.total_tax || 0).toFixed(2)}
                          </TableCell>
                          <TableCell className="text-right">
                            ${Number.parseFloat(row.total_discount || 0).toFixed(2)}
                          </TableCell>
                          <TableCell className="text-right font-medium">
                            ${Number.parseFloat(row.total_sales || 0).toFixed(2)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="imports">
              <Card>
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <CardTitle>Import Summary</CardTitle>
                    <div className="text-right">
                      <p className="text-sm text-gray-600">Total Import Cost</p>
                      <p className="text-2xl font-bold">${totalImportCost.toFixed(2)}</p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Supplier</TableHead>
                        <TableHead className="text-right">Items</TableHead>
                        <TableHead className="text-right">Quantity</TableHead>
                        <TableHead className="text-right">Total Cost</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {importReport.map((row, idx) => (
                        <TableRow key={idx}>
                          <TableCell>{new Date(row.date).toLocaleDateString()}</TableCell>
                          <TableCell>{row.supplier_name || "No Supplier"}</TableCell>
                          <TableCell className="text-right">{row.item_count}</TableCell>
                          <TableCell className="text-right">{row.total_quantity}</TableCell>
                          <TableCell className="text-right font-medium">
                            ${Number.parseFloat(row.total_cost || 0).toFixed(2)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  )
}
