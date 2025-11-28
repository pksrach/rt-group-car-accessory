import { neon } from "@neondatabase/serverless"
import { type NextRequest, NextResponse } from "next/server"

const sql = neon(process.env.DATABASE_URL || "")

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || "20")
    const lowStockOnly = searchParams.get("lowStock") === "true"
    const offset = (page - 1) * limit

    let query = `
      SELECT 
        i.*,
        p.name,
        p.brand_name,
        p.product_code,
        p.product_type,
        p.unit_price
      FROM inventory i
      JOIN products p ON i.product_id = p.id
    `

    if (lowStockOnly) {
      query += " WHERE i.quantity_available <= i.min_threshold"
    }

    query += " ORDER BY p.name ASC LIMIT $1 OFFSET $2"

    const [inventory, countQuery] = await Promise.all([
      sql.query(query, [limit, offset]),
      sql.query(`
        SELECT COUNT(*) as count FROM inventory i
        ${lowStockOnly ? "WHERE i.quantity_available <= i.min_threshold" : ""}
      `),
    ])

    return NextResponse.json({
      inventory,
      total: countQuery[0].count,
      page,
      limit,
      pages: Math.ceil(countQuery[0].count / limit),
    })
  } catch (error) {
    console.error("Error fetching inventory:", error)
    return NextResponse.json({ error: "Failed to fetch inventory" }, { status: 500 })
  }
}
