"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"

interface ProductFormProps {
  onSubmit: (data: any) => Promise<void>
  isLoading?: boolean
  defaultValues?: any
  mode?: "create" | "edit"
}

export function ProductForm({ onSubmit, isLoading = false, defaultValues, mode = "create" }: ProductFormProps) {
  const [productType, setProductType] = useState(defaultValues?.product_type || "tire")
  const [formData, setFormData] = useState({
    name: defaultValues?.name || "",
    brand_name: defaultValues?.brand_name || "",
    origin_country: defaultValues?.origin_country || "",
    product_code: defaultValues?.product_code || "",
    description: defaultValues?.description || "",
    unit_price: defaultValues?.unit_price || "",
    tire_size: defaultValues?.tire_size || "",
    tire_type: defaultValues?.tire_type || "all-season",
    tread_depth: defaultValues?.tread_depth || "",
    load_rating: defaultValues?.load_rating || "",
    speed_rating: defaultValues?.speed_rating || "",
    accessory_category: defaultValues?.accessory_category || "",
    compatibility: defaultValues?.compatibility || "",
  })

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await onSubmit({ ...formData, product_type: productType })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{mode === "create" ? "Add New Product" : "Edit Product"}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "create" && (
            <div>
              <label className="text-sm font-medium">Product Type</label>
              <Select value={productType} onValueChange={setProductType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="tire">Tire</SelectItem>
                  <SelectItem value="accessory">Accessory</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">Product Name *</label>
              <Input
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="Product name"
                required
              />
            </div>
            <div>
              <label className="text-sm font-medium">Brand Name *</label>
              <Input
                name="brand_name"
                value={formData.brand_name}
                onChange={handleInputChange}
                placeholder="e.g., SAILUN, IRON HEAD"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">Origin Country</label>
              <Input
                name="origin_country"
                value={formData.origin_country}
                onChange={handleInputChange}
                placeholder="e.g., CAMBODIA"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Product Code *</label>
              <Input
                name="product_code"
                value={formData.product_code}
                onChange={handleInputChange}
                placeholder="e.g., 100023453"
                required
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium">Unit Price *</label>
            <Input
              name="unit_price"
              type="number"
              step="0.01"
              value={formData.unit_price}
              onChange={handleInputChange}
              placeholder="0.00"
              required
            />
          </div>

          {productType === "tire" && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Tire Size</label>
                  <Input
                    name="tire_size"
                    value={formData.tire_size}
                    onChange={handleInputChange}
                    placeholder="e.g., 225/65R17"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Tire Type</label>
                  <Select value={formData.tire_type} onValueChange={(value) => handleSelectChange("tire_type", value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="summer">Summer</SelectItem>
                      <SelectItem value="winter">Winter</SelectItem>
                      <SelectItem value="all-season">All-Season</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-medium">Load Rating</label>
                  <Input
                    name="load_rating"
                    value={formData.load_rating}
                    onChange={handleInputChange}
                    placeholder="e.g., 97"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Speed Rating</label>
                  <Input
                    name="speed_rating"
                    value={formData.speed_rating}
                    onChange={handleInputChange}
                    placeholder="e.g., H"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Tread Depth (mm)</label>
                  <Input
                    name="tread_depth"
                    type="number"
                    step="0.1"
                    value={formData.tread_depth}
                    onChange={handleInputChange}
                    placeholder="8.0"
                  />
                </div>
              </div>
            </>
          )}

          {productType === "accessory" && (
            <>
              <div>
                <label className="text-sm font-medium">Accessory Category</label>
                <Input
                  name="accessory_category"
                  value={formData.accessory_category}
                  onChange={handleInputChange}
                  placeholder="e.g., wheel_cap, air_filter, battery"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Compatibility</label>
                <Input
                  name="compatibility"
                  value={formData.compatibility}
                  onChange={handleInputChange}
                  placeholder="Compatible with..."
                />
              </div>
            </>
          )}

          <div>
            <label className="text-sm font-medium">Description</label>
            <Textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Product description"
              rows={3}
            />
          </div>

          <Button type="submit" disabled={isLoading} className="w-full">
            {isLoading ? "Saving..." : mode === "create" ? "Add Product" : "Update Product"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
