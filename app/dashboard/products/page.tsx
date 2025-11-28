"use client"

import { useEffect, useState } from "react"
import { DashboardHeader } from "@/components/dashboard-header"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { ProductForm } from "@/components/product-form"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface Product {
  id: string
  name: string
  brand_name: string
  product_code: string
  product_type: string
  unit_price: number
  status: string
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [userRole, setUserRole] = useState("staff")

  useEffect(() => {
    const role = document.cookie
      .split("; ")
      .find((row) => row.startsWith("user_role="))
      ?.split("=")[1]
    setUserRole(role || "staff")

    fetchProducts()
  }, [])

  const fetchProducts = async () => {
    try {
      const response = await fetch("/api/products?limit=50")
      const data = await response.json()
      const list = Array.isArray(data?.products)
        ? data.products
        : Array.isArray(data)
        ? data
        : []

      const parsed = list.map((p: any) => ({
        ...p,
        unit_price: Number(p.unit_price) || 0,
      }))

      setProducts(parsed)
    } catch (error) {
      console.error("Failed to fetch products:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreateProduct = async (formData: any) => {
    try {
      const response = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        setShowForm(false)
        fetchProducts()
      }
    } catch (error) {
      console.error("Failed to create product:", error)
    }
  }

  const handleDeleteProduct = async (id: string) => {
    if (window.confirm("Are you sure?")) {
      try {
        await fetch(`/api/products/${id}`, { method: "DELETE" })
        fetchProducts()
      } catch (error) {
        console.error("Failed to delete product:", error)
      }
    }
  }

  return (
    <div className="flex h-screen bg-gray-100">
      <DashboardSidebar userRole={userRole} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <DashboardHeader userName="User" userRole={userRole} />
        <main className="flex-1 overflow-auto p-6">
          <div className="mb-6 flex justify-between items-center">
            <h1 className="text-2xl font-bold">Product Management</h1>
            <Button onClick={() => setShowForm(!showForm)}>{showForm ? "Cancel" : "Add Product"}</Button>
          </div>

          {showForm && (
            <div className="mb-6">
              <ProductForm onSubmit={handleCreateProduct} />
            </div>
          )}

          <Tabs defaultValue="all" className="w-full">
            <TabsList>
              <TabsTrigger value="all">All Products</TabsTrigger>
              <TabsTrigger value="tire">Tires</TabsTrigger>
              <TabsTrigger value="accessory">Accessories</TabsTrigger>
            </TabsList>

            <TabsContent value="all">
              <ProductTable products={products} isLoading={isLoading} onDelete={handleDeleteProduct} />
            </TabsContent>

            <TabsContent value="tire">
              <ProductTable
                products={products.filter((p) => p.product_type === "tire")}
                isLoading={isLoading}
                onDelete={handleDeleteProduct}
              />
            </TabsContent>

            <TabsContent value="accessory">
              <ProductTable
                products={products.filter((p) => p.product_type === "accessory")}
                isLoading={isLoading}
                onDelete={handleDeleteProduct}
              />
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  )
}

function ProductTable({
  products,
  isLoading,
  onDelete,
}: {
  products: Product[]
  isLoading: boolean
  onDelete: (id: string) => void
}) {
  if (isLoading) return <p>Loading products...</p>

  return (
    <Card>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Product Name</TableHead>
              <TableHead>Brand</TableHead>
              <TableHead>Code</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.map((product) => (
              <TableRow key={product.id}>
                <TableCell>{product.name}</TableCell>
                <TableCell>{product.brand_name}</TableCell>
                <TableCell className="font-mono text-sm">{product.product_code}</TableCell>
                <TableCell>
                  <span className="inline-flex px-2 py-1 rounded text-xs font-medium bg-blue-100 text-blue-800">
                    {product.product_type}
                  </span>
                </TableCell>
                <TableCell>${product.unit_price.toFixed(2)}</TableCell>
                <TableCell>
                  <span
                    className={`inline-flex px-2 py-1 rounded text-xs font-medium ${
                      product.status === "active" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                    }`}
                  >
                    {product.status}
                  </span>
                </TableCell>
                <TableCell>
                  <Button variant="outline" size="sm" onClick={() => onDelete(product.id)}>
                    Delete
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
