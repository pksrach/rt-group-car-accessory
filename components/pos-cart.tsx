"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

interface CartItem {
  item_type: "product" | "service"
  product_id?: string
  service_id?: string
  name: string
  quantity: number
  unit_price: number
}

interface POSCartProps {
  items: CartItem[]
  onRemoveItem: (index: number) => void
  onQuantityChange: (index: number, quantity: number) => void
  onCheckout: (data: any) => Promise<void>
  isLoading?: boolean
}

export function POSCart({ items, onRemoveItem, onQuantityChange, onCheckout, isLoading = false }: POSCartProps) {
  const [customerId, setCustomerId] = useState("walk-in")
  const [tax, setTax] = useState("0")
  const [discount, setDiscount] = useState("0")
  const [paymentMethod, setPaymentMethod] = useState("cash")
  const [notes, setNotes] = useState("")

  const subtotal = items.reduce((sum, item) => sum + item.quantity * item.unit_price, 0)
  const taxAmount = Number.parseFloat(tax)
  const discountAmount = Number.parseFloat(discount)
  const total = subtotal + taxAmount - discountAmount

  const handleCheckout = async () => {
    const userId = document.cookie
      .split("; ")
      .find((row) => row.startsWith("user_id="))
      ?.split("=")[1]

    if (!userId) {
      alert("Session expired")
      return
    }

    await onCheckout({
      customer_id: customerId !== "walk-in" ? customerId : null,
      invoice_type: items.some((item) => item.item_type === "service") ? "mixed" : "sale",
      items: items.map((item) => ({
        item_type: item.item_type,
        product_id: item.product_id,
        service_id: item.service_id,
        quantity: item.quantity,
        unit_price: item.unit_price,
      })),
      tax: taxAmount,
      discount: discountAmount,
      payment_method: paymentMethod,
      notes,
      created_by: userId,
    })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Shopping Cart</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {items.length === 0 ? (
          <p className="text-gray-500">Cart is empty</p>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Item</TableHead>
                  <TableHead className="text-right">Qty</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((item, index) => (
                  <TableRow key={index}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{item.name}</p>
                        <p className="text-xs text-gray-500 capitalize">{item.item_type}</p>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <Input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => onQuantityChange(index, Number.parseInt(e.target.value))}
                        className="w-16 text-right"
                      />
                    </TableCell>
                    <TableCell className="text-right">${item.unit_price.toFixed(2)}</TableCell>
                    <TableCell className="text-right font-medium">
                      ${(item.quantity * item.unit_price).toFixed(2)}
                    </TableCell>
                    <TableCell>
                      <Button variant="destructive" size="sm" onClick={() => onRemoveItem(index)}>
                        Remove
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            <div className="space-y-3 border-t pt-4">
              <div>
                <label className="text-sm font-medium">Customer (Optional)</label>
                <Select value={customerId} onValueChange={setCustomerId}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="walk-in">Walk-in Customer</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-sm font-medium">Tax ($)</label>
                  <Input type="number" step="0.01" value={tax} onChange={(e) => setTax(e.target.value)} />
                </div>
                <div>
                  <label className="text-sm font-medium">Discount ($)</label>
                  <Input type="number" step="0.01" value={discount} onChange={(e) => setDiscount(e.target.value)} />
                </div>
                <div>
                  <label className="text-sm font-medium">Payment Method</label>
                  <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cash">Cash</SelectItem>
                      <SelectItem value="card">Card</SelectItem>
                      <SelectItem value="transfer">Transfer</SelectItem>
                      <SelectItem value="check">Check</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium">Notes</label>
                <Input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Additional notes..." />
              </div>

              <div className="space-y-2 pt-4 border-t">
                <div className="flex justify-between text-sm">
                  <span>Subtotal:</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Tax:</span>
                  <span>+${taxAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Discount:</span>
                  <span>-${discountAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-bold text-lg bg-blue-50 px-3 py-2 rounded">
                  <span>Total:</span>
                  <span>${total.toFixed(2)}</span>
                </div>
              </div>

              <Button
                onClick={handleCheckout}
                disabled={isLoading || items.length === 0}
                className="w-full bg-green-600 hover:bg-green-700"
                size="lg"
              >
                {isLoading ? "Processing..." : "Complete Sale"}
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}
