"use client"

import { useEffect, useState } from "react"
import { DashboardHeader } from "@/components/dashboard-header"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { ServiceForm } from "@/components/service-form"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

interface Service {
  id: string
  service_name: string
  service_code: string
  service_type: string
  base_price: number
  duration_minutes: number
  status: string
}

export default function ServicesPage() {
  const [services, setServices] = useState<Service[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [userRole, setUserRole] = useState("staff")

  useEffect(() => {
    const role = document.cookie
      .split("; ")
      .find((row) => row.startsWith("user_role="))
      ?.split("=")[1]
    setUserRole(role || "staff")

    fetchServices()
  }, [])

  const fetchServices = async () => {
    try {
      const response = await fetch("/api/services")
      const data = await response.json()
      const list = Array.isArray(data?.services) ? data.services : Array.isArray(data) ? data : []

      const parsed = list.map((s: any) => ({
        ...s,
        base_price: Number(s.base_price) || 0,
        duration_minutes: Number(s.duration_minutes) || 0,
      }))

      setServices(parsed)
    } catch (error) {
      console.error("Failed to fetch services:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreateService = async (formData: any) => {
    try {
      const response = await fetch("/api/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        setShowForm(false)
        fetchServices()
      }
    } catch (error) {
      console.error("Failed to create service:", error)
    }
  }

  const handleDeleteService = async (id: string) => {
    if (window.confirm("Are you sure?")) {
      try {
        await fetch(`/api/services/${id}`, { method: "DELETE" })
        fetchServices()
      } catch (error) {
        console.error("Failed to delete service:", error)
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
            <h1 className="text-2xl font-bold">Service Management</h1>
            <Button onClick={() => setShowForm(!showForm)}>{showForm ? "Cancel" : "Add Service"}</Button>
          </div>

          {showForm && (
            <div className="mb-6">
              <ServiceForm onSubmit={handleCreateService} />
            </div>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Available Services</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Service Name</TableHead>
                    <TableHead>Code</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Duration</TableHead>
                    <TableHead className="text-right">Price</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {services.map((service) => (
                    <TableRow key={service.id}>
                      <TableCell className="font-medium">{service.service_name}</TableCell>
                      <TableCell className="font-mono">{service.service_code}</TableCell>
                      <TableCell className="capitalize">{service.service_type || "N/A"}</TableCell>
                      <TableCell>{service.duration_minutes ? `${service.duration_minutes} min` : "N/A"}</TableCell>
                      <TableCell className="text-right font-medium">${service.base_price.toFixed(2)}</TableCell>
                      <TableCell>
                        <span
                          className={`inline-flex px-2 py-1 rounded text-xs font-medium ${
                            service.status === "active" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                          }`}
                        >
                          {service.status}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Button variant="destructive" size="sm" onClick={() => handleDeleteService(service.id)}>
                          Delete
                        </Button>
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
