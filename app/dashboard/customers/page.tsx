"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { DashboardHeader } from "@/components/dashboard-header"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface Customer {
  id: string
  name: string
  customer_type: string
  phone: string
  email: string
  city: string
  status: string
}

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [userRole, setUserRole] = useState("staff")
  const [formData, setFormData] = useState({
    customer_type: "general",
    name: "",
    phone: "",
    email: "",
    address: "",
    city: "",
    country: "",
    vehicle_info: "",
  })

  useEffect(() => {
    const role = document.cookie
      .split("; ")
      .find((row) => row.startsWith("user_role="))
      ?.split("=")[1]
    setUserRole(role || "staff")

    fetchCustomers()
  }, [])

  const fetchCustomers = async () => {
    try {
      const response = await fetch("/api/customers")
      const data = await response.json()
      const list = Array.isArray(data?.customers) ? data.customers : Array.isArray(data) ? data : []
      setCustomers(list)
    } catch (error) {
      console.error("Failed to fetch customers:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const response = await fetch("/api/customers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        setShowForm(false)
        setFormData({
          customer_type: "general",
          name: "",
          phone: "",
          email: "",
          address: "",
          city: "",
          country: "",
          vehicle_info: "",
        })
        fetchCustomers()
      }
    } catch (error) {
      console.error("Failed to create customer:", error)
    }
  }

  return (
    <div className="flex h-screen bg-gray-100">
      <DashboardSidebar userRole={userRole} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <DashboardHeader userName="User" userRole={userRole} />
        <main className="flex-1 overflow-auto p-6">
          <div className="mb-6 flex justify-between items-center">
            <h1 className="text-2xl font-bold">Customer Management</h1>
            <Button onClick={() => setShowForm(!showForm)}>{showForm ? "Cancel" : "Add Customer"}</Button>
          </div>

          {showForm && (
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Add New Customer</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium">Customer Type *</label>
                      <Select
                        value={formData.customer_type}
                        onValueChange={(value) => setFormData((prev) => ({ ...prev, customer_type: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="general">General Customer</SelectItem>
                          <SelectItem value="mechanic">Mechanic</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <label className="text-sm font-medium">Name *</label>
                      <Input
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        placeholder="Customer name"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium">Phone</label>
                      <Input
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        placeholder="Phone number"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium">Email</label>
                      <Input name="email" value={formData.email} onChange={handleInputChange} placeholder="Email" />
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-medium">Address</label>
                    <Input name="address" value={formData.address} onChange={handleInputChange} placeholder="Address" />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium">City</label>
                      <Input name="city" value={formData.city} onChange={handleInputChange} placeholder="City" />
                    </div>
                    <div>
                      <label className="text-sm font-medium">Country</label>
                      <Input
                        name="country"
                        value={formData.country}
                        onChange={handleInputChange}
                        placeholder="Country"
                      />
                    </div>
                  </div>

                  {formData.customer_type === "mechanic" && (
                    <div>
                      <label className="text-sm font-medium">Vehicle Info</label>
                      <Input
                        name="vehicle_info"
                        value={formData.vehicle_info}
                        onChange={handleInputChange}
                        placeholder="Vehicle details"
                      />
                    </div>
                  )}

                  <Button type="submit" className="w-full">
                    Add Customer
                  </Button>
                </form>
              </CardContent>
            </Card>
          )}

          <Tabs defaultValue="all" className="w-full">
            <TabsList>
              <TabsTrigger value="all">All Customers</TabsTrigger>
              <TabsTrigger value="general">General</TabsTrigger>
              <TabsTrigger value="mechanic">Mechanics</TabsTrigger>
            </TabsList>

            <TabsContent value="all">
              <CustomerTable customers={customers} />
            </TabsContent>

            <TabsContent value="general">
              <CustomerTable customers={customers.filter((c) => c.customer_type === "general")} />
            </TabsContent>

            <TabsContent value="mechanic">
              <CustomerTable customers={customers.filter((c) => c.customer_type === "mechanic")} />
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  )
}

function CustomerTable({ customers }: { customers: Customer[] }) {
  return (
    <Card>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>City</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {customers.map((customer) => (
              <TableRow key={customer.id}>
                <TableCell className="font-medium">{customer.name}</TableCell>
                <TableCell className="capitalize">{customer.customer_type}</TableCell>
                <TableCell>{customer.phone || "-"}</TableCell>
                <TableCell>{customer.email || "-"}</TableCell>
                <TableCell>{customer.city || "-"}</TableCell>
                <TableCell>
                  <span className="inline-flex px-2 py-1 rounded text-xs font-medium bg-green-100 text-green-800">
                    {customer.status}
                  </span>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
