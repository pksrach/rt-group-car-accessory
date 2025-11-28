"use client"

import { useEffect, useState } from "react"
import { DashboardHeader } from "@/components/dashboard-header"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { ImportForm } from "@/components/import-form"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

interface ImportRecord {
  id: string
  import_date: string
  supplier_name: string
  total_cost: number
  status: string
}

export default function ImportsPage() {
  const [imports, setImports] = useState<ImportRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [userRole, setUserRole] = useState("staff")

  useEffect(() => {
    const role = document.cookie
      .split("; ")
      .find((row) => row.startsWith("user_role="))
      ?.split("=")[1]
    setUserRole(role || "staff")

    fetchImports()
  }, [])

  const fetchImports = async () => {
    try {
      const response = await fetch("/api/imports?limit=50")
      const data = await response.json()
      const list = Array.isArray(data?.imports) ? data.imports : Array.isArray(data) ? data : []
      const parsed = list.map((r: any) => ({ ...r, total_cost: Number(r.total_cost) || 0 }))
      setImports(parsed)
    } catch (error) {
      console.error("Failed to fetch imports:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreateImport = async (formData: any) => {
    try {
      const response = await fetch("/api/imports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        setShowForm(false)
        fetchImports()
      } else {
        alert("Failed to create import")
      }
    } catch (error) {
      console.error("Failed to create import:", error)
      alert("Error creating import")
    }
  }

  return (
    <div className="flex h-screen bg-gray-100">
      <DashboardSidebar userRole={userRole} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <DashboardHeader userName="User" userRole={userRole} />
        <main className="flex-1 overflow-auto p-6">
          <div className="mb-6 flex justify-between items-center">
            <h1 className="text-2xl font-bold">Stock Imports</h1>
            <Button onClick={() => setShowForm(!showForm)}>{showForm ? "Cancel" : "Record Import"}</Button>
          </div>

          {showForm && (
            <div className="mb-6">
              <ImportForm onSubmit={handleCreateImport} />
            </div>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Import History</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Supplier</TableHead>
                    <TableHead className="text-right">Total Cost</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {imports.map((importRecord) => (
                    <TableRow key={importRecord.id}>
                      <TableCell>{new Date(importRecord.import_date).toLocaleDateString()}</TableCell>
                      <TableCell>{importRecord.supplier_name || "No Supplier"}</TableCell>
                      <TableCell className="text-right font-medium">${importRecord.total_cost.toFixed(2)}</TableCell>
                      <TableCell>
                        <span className="inline-flex px-2 py-1 rounded text-xs font-medium bg-green-100 text-green-800">
                          {importRecord.status}
                        </span>
                      </TableCell>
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
