"use client"

import { useEffect, useState } from "react"
import { DashboardHeader } from "@/components/dashboard-header"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { POSCart } from "@/components/pos-cart"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

interface Product {
  id: string
  name: string
  brand_name: string
  product_code: string
  product_type: string
  unit_price: number
}

interface Service {
  id: string
  service_name: string
  base_price: number
  service_type: string
}

interface CartItem {
  item_type: "product" | "service"
  product_id?: string
  service_id?: string
  name: string
  quantity: number
  unit_price: number
}

export default function POSPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [services, setServices] = useState<Service[]>([])
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [userRole, setUserRole] = useState("staff")
  const [searchTerm, setSearchTerm] = useState("")
  const [checkoutLoading, setCheckoutLoading] = useState(false)

  useEffect(() => {
    const role = document.cookie
      .split("; ")
      .find((row) => row.startsWith("user_role="))
      ?.split("=")[1]
    setUserRole(role || "staff")

    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [productsRes, servicesRes] = await Promise.all([
        fetch("/api/products?limit=100"),
        fetch("/api/services"),
      ])

      const productsData = await productsRes.json()
      const servicesData = await servicesRes.json()

      const productsList = Array.isArray(productsData?.products)
        ? productsData.products
        : Array.isArray(productsData)
        ? productsData
        : []

      const servicesList = Array.isArray(servicesData?.services)
        ? servicesData.services
        : Array.isArray(servicesData)
        ? servicesData
        : []

      setProducts(productsList.map((p: any) => ({ ...p, unit_price: Number(p.unit_price) || 0 })))
      setServices(servicesList.map((s: any) => ({ ...s, base_price: Number(s.base_price) || 0 })))
    } catch (error) {
      console.error("Failed to fetch data:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleAddToCart = (item: CartItem) => {
    const existingIndex = cartItems.findIndex(
      (cartItem) =>
        cartItem.item_type === item.item_type &&
        (item.item_type === "product"
          ? cartItem.product_id === item.product_id
          : cartItem.service_id === item.service_id),
    )

    if (existingIndex > -1) {
      const newItems = [...cartItems]
      newItems[existingIndex].quantity += item.quantity
      setCartItems(newItems)
    } else {
      setCartItems([...cartItems, item])
    }
  }

  const handleRemoveFromCart = (index: number) => {
    setCartItems(cartItems.filter((_, i) => i !== index))
  }

  const handleQuantityChange = (index: number, quantity: number) => {
    const newItems = [...cartItems]
    if (quantity > 0) {
      newItems[index].quantity = quantity
      setCartItems(newItems)
    }
  }

  const handleCheckout = async (data: any) => {
    setCheckoutLoading(true)
    try {
      const response = await fetch("/api/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })

      if (response.ok) {
        const result = await response.json()
        alert(`Invoice created: ${result.invoice.invoice_number}`)
        setCartItems([])
      } else {
        alert("Failed to create invoice")
      }
    } catch (error) {
      console.error("Checkout error:", error)
      alert("Error during checkout")
    } finally {
      setCheckoutLoading(false)
    }
  }

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.brand_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.product_code.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  return (
    <div className="flex h-screen bg-gray-100">
      <DashboardSidebar userRole={userRole} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <DashboardHeader userName="User" userRole={userRole} />
        <main className="flex-1 overflow-auto p-6">
          <h1 className="text-2xl font-bold mb-6">Point of Sale</h1>

          <div className="grid grid-cols-3 gap-6">
            <div className="col-span-2 space-y-4">
              <Tabs defaultValue="products" className="w-full">
                <TabsList>
                  <TabsTrigger value="products">Products</TabsTrigger>
                  <TabsTrigger value="services">Services</TabsTrigger>
                </TabsList>

                <TabsContent value="products">
                  <Card>
                    <CardHeader>
                      <CardTitle>Available Products</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <Input
                        placeholder="Search products by name, brand, or code..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                      />
                      <ProductTable products={filteredProducts} onAddToCart={handleAddToCart} />
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="services">
                  <Card>
                    <CardHeader>
                      <CardTitle>Available Services</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ServiceTable services={services} onAddToCart={handleAddToCart} />
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>

            <div>
              <POSCart
                items={cartItems}
                onRemoveItem={handleRemoveFromCart}
                onQuantityChange={handleQuantityChange}
                onCheckout={handleCheckout}
                isLoading={checkoutLoading}
              />
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

function ProductTable({
  products,
  onAddToCart,
}: {
  products: Product[]
  onAddToCart: (item: CartItem) => void
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Product</TableHead>
          <TableHead>Brand</TableHead>
          <TableHead>Code</TableHead>
          <TableHead className="text-right">Price</TableHead>
          <TableHead></TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {products.map((product) => (
          <TableRow key={product.id}>
            <TableCell>{product.name}</TableCell>
            <TableCell>{product.brand_name}</TableCell>
            <TableCell className="font-mono text-sm">{product.product_code}</TableCell>
            <TableCell className="text-right font-medium">${product.unit_price.toFixed(2)}</TableCell>
            <TableCell>
              <Button
                size="sm"
                onClick={() =>
                  onAddToCart({
                    item_type: "product",
                    product_id: product.id,
                    name: product.name,
                    quantity: 1,
                    unit_price: product.unit_price,
                  })
                }
              >
                Add
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

function ServiceTable({
  services,
  onAddToCart,
}: {
  services: Service[]
  onAddToCart: (item: CartItem) => void
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Service</TableHead>
          <TableHead>Type</TableHead>
          <TableHead className="text-right">Price</TableHead>
          <TableHead></TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {services.map((service) => (
          <TableRow key={service.id}>
            <TableCell>{service.service_name}</TableCell>
            <TableCell className="capitalize">{service.service_type || "N/A"}</TableCell>
            <TableCell className="text-right font-medium">${service.base_price.toFixed(2)}</TableCell>
            <TableCell>
              <Button
                size="sm"
                onClick={() =>
                  onAddToCart({
                    item_type: "service",
                    service_id: service.id,
                    name: service.service_name,
                    quantity: 1,
                    unit_price: service.base_price,
                  })
                }
              >
                Add
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
