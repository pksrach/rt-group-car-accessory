import { neon } from "@neondatabase/serverless"
import { type NextRequest, NextResponse } from "next/server"

const sql = neon(process.env.DATABASE_URL || "")

// GET single product with details
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const product = await sql.query("SELECT * FROM products WHERE id = $1", [params.id])

    if (product.length === 0) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 })
    }

    const inventory = await sql.query("SELECT * FROM inventory WHERE product_id = $1", [params.id])

    let details = null
    if (product[0].product_type === "tire") {
      const tireDetails = await sql.query("SELECT * FROM tire_details WHERE product_id = $1", [params.id])
      details = tireDetails[0] || null
    } else if (product[0].product_type === "accessory") {
      const accessoryDetails = await sql.query("SELECT * FROM accessory_details WHERE product_id = $1", [params.id])
      details = accessoryDetails[0] || null
    }

    return NextResponse.json({
      product: product[0],
      inventory: inventory[0],
      details,
    })
  } catch (error) {
    console.error("Error fetching product:", error)
    return NextResponse.json({ error: "Failed to fetch product" }, { status: 500 })
  }
}

// PUT update product
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await request.json()
    const { name, brand_name, origin_country, description, unit_price, status } = body

    const product = await sql.query(
      `UPDATE products
       SET name = COALESCE($1, name),
           brand_name = COALESCE($2, brand_name),
           origin_country = COALESCE($3, origin_country),
           description = COALESCE($4, description),
           unit_price = COALESCE($5, unit_price),
           status = COALESCE($6, status),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $7
       RETURNING *`,
      [name, brand_name, origin_country, description, unit_price, status, params.id],
    )

    if (product.length === 0) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true, product: product[0] })
  } catch (error) {
    console.error("Error updating product:", error)
    return NextResponse.json({ error: "Failed to update product" }, { status: 500 })
  }
}

// DELETE product
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const result = await sql.query("DELETE FROM products WHERE id = $1 RETURNING id", [params.id])

    if (result.length === 0) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting product:", error)
    return NextResponse.json({ error: "Failed to delete product" }, { status: 500 })
  }
}
