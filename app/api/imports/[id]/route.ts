import { neon } from "@neondatabase/serverless"
import { type NextRequest, NextResponse } from "next/server"

const sql = neon(process.env.DATABASE_URL || "")

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const importRecord = await sql.query(
      `SELECT 
        i.*,
        s.name as supplier_name
      FROM stock_imports i
      LEFT JOIN suppliers s ON i.supplier_id = s.id
      WHERE i.id = $1`,
      [params.id],
    )

    if (importRecord.length === 0) {
      return NextResponse.json({ error: "Import not found" }, { status: 404 })
    }

    const items = await sql.query(
      `SELECT 
        ii.*,
        p.name as product_name,
        p.brand_name
      FROM import_items ii
      JOIN products p ON ii.product_id = p.id
      WHERE ii.import_id = $1`,
      [params.id],
    )

    return NextResponse.json({
      import: importRecord[0],
      items,
    })
  } catch (error) {
    console.error("Error fetching import:", error)
    return NextResponse.json({ error: "Failed to fetch import" }, { status: 500 })
  }
}
