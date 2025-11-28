"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

interface ServiceFormProps {
  onSubmit: (data: any) => Promise<void>
  isLoading?: boolean
  defaultValues?: any
  mode?: "create" | "edit"
}

export function ServiceForm({ onSubmit, isLoading = false, defaultValues, mode = "create" }: ServiceFormProps) {
  const [formData, setFormData] = useState({
    service_name: defaultValues?.service_name || "",
    service_code: defaultValues?.service_code || "",
    service_type: defaultValues?.service_type || "",
    description: defaultValues?.description || "",
    base_price: defaultValues?.base_price || "",
    duration_minutes: defaultValues?.duration_minutes || "",
  })

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await onSubmit(formData)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{mode === "create" ? "Add New Service" : "Edit Service"}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">Service Name *</label>
              <Input
                name="service_name"
                value={formData.service_name}
                onChange={handleInputChange}
                placeholder="e.g., Tire Change"
                required
              />
            </div>
            <div>
              <label className="text-sm font-medium">Service Code *</label>
              <Input
                name="service_code"
                value={formData.service_code}
                onChange={handleInputChange}
                placeholder="e.g., TC-001"
                required
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium">Service Type</label>
            <Input
              name="service_type"
              value={formData.service_type}
              onChange={handleInputChange}
              placeholder="e.g., tire_change, tire_inflation"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">Base Price *</label>
              <Input
                name="base_price"
                type="number"
                step="0.01"
                value={formData.base_price}
                onChange={handleInputChange}
                placeholder="0.00"
                required
              />
            </div>
            <div>
              <label className="text-sm font-medium">Duration (minutes)</label>
              <Input
                name="duration_minutes"
                type="number"
                value={formData.duration_minutes}
                onChange={handleInputChange}
                placeholder="30"
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium">Description</label>
            <Textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Service description"
              rows={3}
            />
          </div>

          <Button type="submit" disabled={isLoading} className="w-full">
            {isLoading ? "Saving..." : mode === "create" ? "Add Service" : "Update Service"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
