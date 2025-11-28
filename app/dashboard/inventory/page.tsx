"use client"

import { useEffect, useState } from "react"
import { DashboardHeader } from "@/components/dashboard-header"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface InventoryItem {
  product_id: string
  name: string
  brand_name: string
  product_code: string
  quantity_in_stock: number
  quantity_available: number
  min_threshold: number
  unit_price: number
}

export default function InventoryPage() {
  const [inventory, setInventory] = useState<InventoryItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [userRole, setUserRole] = useState("staff")
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editThreshold, setEditThreshold] = useState(0)

  useEffect(() => {
    const role = document.cookie
      .split("; ")
      .find((row) => row.startsWith("user_role="))
      ?.split("=")[1]
    setUserRole(role || "staff")

    fetchInventory()
  }, [])

  const fetchInventory = async (lowStockOnly = false) => {
    try {
      const response = await fetch(`/api/inventory?limit=100${lowStockOnly ? "&lowStock=true" : ""}`)
      const data = await response.json()
      const list = Array.isArray(data?.inventory) ? data.inventory : Array.isArray(data) ? data : []

      const parsed = list.map((it: any) => ({
        ...it,
        quantity_in_stock: Number(it.quantity_in_stock) || 0,
        quantity_available: Number(it.quantity_available) || 0,
        min_threshold: Number(it.min_threshold) || 0,
        unit_price: Number(it.unit_price) || 0,
      }))

      setInventory(parsed)
    } catch (error) {
      console.error("Failed to fetch inventory:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleUpdateThreshold = async (productId: string, newThreshold: number) => {
    try {
      await fetch(`/api/inventory/${productId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ min_threshold: newThreshold }),
      })
      setEditingId(null)
      fetchInventory()
    } catch (error) {
      console.error("Failed to update threshold:", error)
    }
  }

  return (
    <div className="flex h-screen bg-gray-100">
      <DashboardSidebar userRole={userRole} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <DashboardHeader userName="User" userRole={userRole} />
        <main className="flex-1 overflow-auto p-6">
          <h1 className="text-2xl font-bold mb-6">Inventory Management</h1>

          <Tabs defaultValue="all" className="w-full">
            <TabsList>
              <TabsTrigger value="all">All Stock</TabsTrigger>
              <TabsTrigger value="lowstock">Low Stock</TabsTrigger>
            </TabsList>

            <TabsContent value="all">
              <InventoryTable
                inventory={inventory}
                isLoading={isLoading}
                onUpdateThreshold={handleUpdateThreshold}
                editingId={editingId}
                setEditingId={setEditingId}
                editThreshold={editThreshold}
                setEditThreshold={setEditThreshold}
              />
            </TabsContent>

            <TabsContent value="lowstock">
              <InventoryTable
                inventory={inventory.filter((item) => item.quantity_available <= item.min_threshold)}
                isLoading={isLoading}
                onUpdateThreshold={handleUpdateThreshold}
                editingId={editingId}
                setEditingId={setEditingId}
                editThreshold={editThreshold}
                setEditThreshold={setEditThreshold}
              />
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  )
}

function InventoryTable({
  inventory,
  isLoading,
  onUpdateThreshold,
  editingId,
  setEditingId,
  editThreshold,
  setEditThreshold,
}: {
  inventory: InventoryItem[]
  isLoading: boolean
  onUpdateThreshold: (id: string, threshold: number) => void
  editingId: string | null
  setEditingId: (id: string | null) => void
  editThreshold: number
  setEditThreshold: (val: number) => void
}) {
  if (isLoading) return <p>Loading inventory...</p>

  return (
    <Card>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Product</TableHead>
              <TableHead>Brand</TableHead>
              <TableHead>Code</TableHead>
              <TableHead className="text-right">In Stock</TableHead>
              <TableHead className="text-right">Available</TableHead>
              <TableHead>Min Threshold</TableHead>
              <TableHead className="text-right">Unit Price</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {inventory.map((item) => (
              <TableRow
                key={item.product_id}
                className={item.quantity_available <= item.min_threshold ? "bg-red-50" : ""}
              >
                <TableCell>{item.name}</TableCell>
                <TableCell>{item.brand_name}</TableCell>
                <TableCell className="font-mono text-sm">{item.product_code}</TableCell>
                <TableCell className="text-right">{item.quantity_in_stock}</TableCell>
                <TableCell className="text-right font-medium">{item.quantity_available}</TableCell>
                <TableCell>
                  {editingId === item.product_id ? (
                    <div className="flex gap-2">
                      <Input
                        type="number"
                        value={editThreshold}
                        onChange={(e) => setEditThreshold(Number.parseInt(e.target.value))}
                        className="w-20"
                      />
                      <Button size="sm" onClick={() => onUpdateThreshold(item.product_id, editThreshold)}>
                        Save
                      </Button>
                    </div>
                  ) : (
                    <div
                      className="cursor-pointer hover:bg-gray-100 px-2 py-1"
                      onClick={() => {
                        setEditingId(item.product_id)
                        setEditThreshold(item.min_threshold)
                      }}
                    >
                      {item.min_threshold}
                    </div>
                  )}
                </TableCell>
                <TableCell className="text-right">${item.unit_price.toFixed(2)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
