import { neon } from "@neondatabase/serverless"
import { type NextRequest, NextResponse } from "next/server"

const sql = neon(process.env.DATABASE_URL || "")

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || "20")
    const offset = (page - 1) * limit

    const [imports, countResult] = await Promise.all([
      sql.query(
        `
        SELECT 
          i.*,
          s.name as supplier_name,
          u.full_name as created_by_name
        FROM stock_imports i
        LEFT JOIN suppliers s ON i.supplier_id = s.id
        LEFT JOIN users u ON i.created_by = u.id
        ORDER BY i.import_date DESC
        LIMIT $1 OFFSET $2
      `,
        [limit, offset],
      ),
      sql.query("SELECT COUNT(*) as count FROM stock_imports"),
    ])

    return NextResponse.json({
      imports,
      total: countResult[0].count,
      page,
      limit,
      pages: Math.ceil(countResult[0].count / limit),
    })
  } catch (error) {
    console.error("Error fetching imports:", error)
    return NextResponse.json({ error: "Failed to fetch imports" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    let { supplier_id, notes, items, created_by } = body

    // If the client sends a sentinel like 'none' or an empty string, treat as null
    if (supplier_id === "none" || supplier_id === "") {
      supplier_id = null
    }

    // If the client didn't include `created_by`, try to read it from the
    // server-side httpOnly cookie set at login. This avoids requiring client
    // JS access to an httpOnly cookie.
    if (!created_by) {
      const cookieUserId = request.cookies.get("user_id")?.value
      if (cookieUserId) {
        created_by = cookieUserId
      } else {
        return NextResponse.json({ error: "created_by (user id) is required" }, { status: 401 })
      }
    }

    if (!items || items.length === 0) {
      return NextResponse.json({ error: "At least one item is required" }, { status: 400 })
    }

    // Calculate total cost
    let totalCost = 0
    items.forEach((item: any) => {
      totalCost += item.quantity * item.unit_cost
    })

    // Create import record
    const importRecord = await sql.query(
      `INSERT INTO stock_imports (supplier_id, total_cost, notes, created_by)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [supplier_id, totalCost, notes, created_by],
    )

    const importId = importRecord[0].id

    // Add import items and update inventory
    for (const item of items) {
      await sql.query(
        `INSERT INTO import_items (import_id, product_id, quantity, unit_cost)
         VALUES ($1, $2, $3, $4)`,
        [importId, item.product_id, item.quantity, item.unit_cost],
      )

      // Update inventory
      await sql.query(
        `UPDATE inventory
         SET quantity_in_stock = quantity_in_stock + $1,
             last_restock_date = CURRENT_TIMESTAMP
         WHERE product_id = $2`,
        [item.quantity, item.product_id],
      )
    }

    return NextResponse.json({ success: true, import: importRecord[0] }, { status: 201 })
  } catch (error) {
    console.error("Error creating import:", error)
    return NextResponse.json({ error: "Failed to create import" }, { status: 500 })
  }
}
