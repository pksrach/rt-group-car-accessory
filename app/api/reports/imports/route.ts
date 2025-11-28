import { neon } from "@neondatabase/serverless"
import { type NextRequest, NextResponse } from "next/server"

const sql = neon(process.env.DATABASE_URL || "")

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const startDate = searchParams.get("startDate")
    const endDate = searchParams.get("endDate")

    let query = `
      SELECT 
        DATE(import_date) as date,
        s.name as supplier_name,
        COUNT(*) as item_count,
        SUM(ii.quantity) as total_quantity,
        COALESCE(SUM(si.total_cost), 0) as total_cost
      FROM stock_imports si
      LEFT JOIN suppliers s ON si.supplier_id = s.id
      LEFT JOIN import_items ii ON si.id = ii.import_id
      WHERE 1=1
    `

    const params: string[] = []

    if (startDate) {
      query += " AND DATE(si.import_date) >= $" + (params.length + 1)
      params.push(startDate)
    }

    if (endDate) {
      query += " AND DATE(si.import_date) <= $" + (params.length + 1)
      params.push(endDate)
    }

    query += " GROUP BY DATE(si.import_date), s.name ORDER BY date DESC"

    const imports = await sql.query(query, params)

    // Supplier breakdown
    const supplierTotal = await sql.query(
      `
      SELECT 
        s.name,
        COUNT(si.id) as import_count,
        SUM(si.total_cost) as total_spent
      FROM stock_imports si
      LEFT JOIN suppliers s ON si.supplier_id = s.id
      WHERE 1=1
        ${startDate ? `AND DATE(si.import_date) >= $${params.length + 1}` : ""}
        ${endDate ? `AND DATE(si.import_date) <= $${params.length + (startDate ? 2 : 1)}` : ""}
      GROUP BY s.name
      ORDER BY total_spent DESC
    `,
      params.length > 0 ? params : [],
    )

    return NextResponse.json({
      imports,
      supplierTotal,
      summary: {
        total_imports: imports.length,
        total_cost: imports.reduce((sum, imp) => sum + Number.parseFloat(imp.total_cost || 0), 0),
        total_items: imports.reduce((sum, imp) => sum + (imp.total_quantity || 0), 0),
      },
    })
  } catch (error) {
    console.error("Error generating import report:", error)
    return NextResponse.json({ error: "Failed to generate import report" }, { status: 500 })
  }
}
