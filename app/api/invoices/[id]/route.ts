import { neon } from "@neondatabase/serverless"
import { type NextRequest, NextResponse } from "next/server"

const sql = neon(process.env.DATABASE_URL || "")

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const invoice = await sql.query(
      `SELECT 
        i.*,
        COALESCE(c.name, 'Walk-in') as customer_name,
        COALESCE(c.phone, '') as customer_phone
      FROM invoices i
      LEFT JOIN customers c ON i.customer_id = c.id
      WHERE i.id = $1`,
      [params.id],
    )

    if (invoice.length === 0) {
      return NextResponse.json({ error: "Invoice not found" }, { status: 404 })
    }

    const items = await sql.query(
      `SELECT 
        ii.*,
        COALESCE(p.name, '') as product_name,
        COALESCE(p.brand_name, '') as brand_name,
        COALESCE(s.service_name, '') as service_name
      FROM invoice_items ii
      LEFT JOIN products p ON ii.product_id = p.id
      LEFT JOIN services s ON ii.service_id = s.id
      WHERE ii.invoice_id = $1`,
      [params.id],
    )

    return NextResponse.json({
      invoice: invoice[0],
      items,
    })
  } catch (error) {
    console.error("Error fetching invoice:", error)
    return NextResponse.json({ error: "Failed to fetch invoice" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await request.json()
    const { payment_status, payment_method } = body

    const invoice = await sql.query(
      `UPDATE invoices
       SET payment_status = COALESCE($1, payment_status),
           payment_method = COALESCE($2, payment_method),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $3
       RETURNING *`,
      [payment_status, payment_method, params.id],
    )

    if (invoice.length === 0) {
      return NextResponse.json({ error: "Invoice not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true, invoice: invoice[0] })
  } catch (error) {
    console.error("Error updating invoice:", error)
    return NextResponse.json({ error: "Failed to update invoice" }, { status: 500 })
  }
}
