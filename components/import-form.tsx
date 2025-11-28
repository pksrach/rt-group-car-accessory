"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useToast } from "@/hooks/use-toast"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"

interface Product {
  id: string
  name: string
  brand_name: string
  product_code: string
}

interface Supplier {
  id: string
  name: string
}

interface ImportItem {
  product_id: string
  quantity: number
  unit_cost: number
}

interface ImportFormProps {
  onSubmit: (data: any) => Promise<void>
  isLoading?: boolean
}

export function ImportForm({ onSubmit, isLoading = false }: ImportFormProps) {
  const [products, setProducts] = useState<Product[]>([])
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [selectedSupplier, setSelectedSupplier] = useState("")
  const [notes, setNotes] = useState("")
  const [items, setItems] = useState<ImportItem[]>([{ product_id: "", quantity: 1, unit_cost: 0 }])
  const { toast } = useToast()

  useEffect(() => {
    fetchProducts()
    fetchSuppliers()
  }, [])

  const fetchProducts = async () => {
    try {
      const response = await fetch("/api/products?limit=100")
      const data = await response.json()
      const list = Array.isArray(data?.products) ? data.products : Array.isArray(data) ? data : []
      setProducts(list.map((p: any) => ({ ...p, unit_price: Number(p.unit_price) || 0 })))
    } catch (error) {
      console.error("Failed to fetch products:", error)
    }
  }

  const fetchSuppliers = async () => {
    try {
      const response = await fetch("/api/suppliers")
      const data = await response.json()
      const list = Array.isArray(data?.suppliers) ? data.suppliers : Array.isArray(data) ? data : []
      setSuppliers(list)
    } catch (error) {
      console.error("Failed to fetch suppliers:", error)
    }
  }

  const handleItemChange = (index: number, field: string, value: any) => {
    const newItems = [...items]
    newItems[index] = { ...newItems[index], [field]: value }
    setItems(newItems)
  }

  const handleAddItem = () => {
    setItems([...items, { product_id: "", quantity: 1, unit_cost: 0 }])
  }

  const handleRemoveItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const userId = document.cookie
      .split("; ")
      .find((row) => row.startsWith("user_id="))
      ?.split("=")[1]

    // Require a signed-in user (created_by). If missing, show a toast and stop.
    if (!userId) {
      toast({
        title: "Sign in required",
        description: "You must be signed in to record an import. Please sign in and try again.",
      })
      return
    }

    const supplierIdForSubmit = selectedSupplier === "none" ? null : selectedSupplier || null

    await onSubmit({
      supplier_id: supplierIdForSubmit,
      notes,
      items,
      created_by: userId,
    })
  }

  const totalCost = items.reduce((sum, item) => sum + item.quantity * item.unit_cost, 0)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Record Stock Import</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium">Supplier</label>
            <Select value={selectedSupplier} onValueChange={setSelectedSupplier}>
              <SelectTrigger>
                <SelectValue placeholder="Select supplier" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Walk-in / No Supplier</SelectItem>
                {suppliers.map((supplier) => (
                  <SelectItem key={supplier.id} value={supplier.id}>
                    {supplier.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="font-medium">Import Items</h3>
              <Button type="button" onClick={handleAddItem} variant="outline" size="sm">
                Add Item
              </Button>
            </div>

            {items.map((item, index) => (
              <div key={index} className="border rounded p-3 space-y-2">
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="text-xs font-medium">Product</label>
                    <Select
                      value={item.product_id}
                      onValueChange={(value) => handleItemChange(index, "product_id", value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select product" />
                      </SelectTrigger>
                      <SelectContent>
                        {products.map((product) => (
                          <SelectItem key={product.id} value={product.id}>
                            {product.brand_name} - {product.product_code}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-xs font-medium">Quantity</label>
                    <Input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(e) => handleItemChange(index, "quantity", Number.parseInt(e.target.value))}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium">Unit Cost</label>
                    <Input
                      type="number"
                      step="0.01"
                      value={item.unit_cost}
                      onChange={(e) => handleItemChange(index, "unit_cost", Number.parseFloat(e.target.value))}
                    />
                  </div>
                </div>
                {items.length > 1 && (
                  <Button type="button" onClick={() => handleRemoveItem(index)} variant="destructive" size="sm">
                    Remove
                  </Button>
                )}
              </div>
            ))}
          </div>

          <div className="text-right text-lg font-bold">Total: ${totalCost.toFixed(2)}</div>

          <div>
            <label className="text-sm font-medium">Notes</label>
            <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Import notes..." rows={2} />
          </div>

          <Button type="submit" disabled={isLoading || items.length === 0} className="w-full">
            {isLoading ? "Recording..." : "Record Import"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
