import { neon } from "@neondatabase/serverless"
import { type NextRequest, NextResponse } from "next/server"

const sql = neon(process.env.DATABASE_URL || "")

export async function PUT(request: NextRequest, { params }: { params: { productId: string } }) {
  try {
    const body = await request.json()
    const { quantity_in_stock, min_threshold } = body

    const inventory = await sql.query(
      `UPDATE inventory
       SET quantity_in_stock = COALESCE($1, quantity_in_stock),
           min_threshold = COALESCE($2, min_threshold)
       WHERE product_id = $3
       RETURNING *`,
      [quantity_in_stock, min_threshold, params.productId],
    )

    if (inventory.length === 0) {
      return NextResponse.json({ error: "Inventory not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true, inventory: inventory[0] })
  } catch (error) {
    console.error("Error updating inventory:", error)
    return NextResponse.json({ error: "Failed to update inventory" }, { status: 500 })
  }
}
