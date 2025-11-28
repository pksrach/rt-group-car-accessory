import { neon } from "@neondatabase/serverless"
import { type NextRequest, NextResponse } from "next/server"

const sql = neon(process.env.DATABASE_URL || "")

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || "20")
    const offset = (page - 1) * limit

    const [invoices, countResult] = await Promise.all([
      sql.query(
        `
        SELECT 
          i.*,
          COALESCE(c.name, 'Walk-in') as customer_name
        FROM invoices i
        LEFT JOIN customers c ON i.customer_id = c.id
        ORDER BY i.invoice_date DESC
        LIMIT $1 OFFSET $2
      `,
        [limit, offset],
      ),
      sql.query("SELECT COUNT(*) as count FROM invoices"),
    ])

    return NextResponse.json({
      invoices,
      total: countResult[0].count,
      page,
      limit,
      pages: Math.ceil(countResult[0].count / limit),
    })
  } catch (error) {
    console.error("Error fetching invoices:", error)
    return NextResponse.json({ error: "Failed to fetch invoices" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { customer_id, invoice_type, items, tax = 0, discount = 0, payment_method, notes, created_by } = body

    if (!items || items.length === 0) {
      return NextResponse.json({ error: "At least one item is required" }, { status: 400 })
    }

    // Generate invoice number
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, "")
    const invoiceNumber = `INV-${dateStr}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`

    // Calculate totals
    let subtotal = 0
    items.forEach((item: any) => {
      subtotal += item.quantity * item.unit_price
    })

    const totalAmount = subtotal + tax - discount

    // Create invoice
    const invoice = await sql.query(
      `INSERT INTO invoices (invoice_number, customer_id, invoice_type, subtotal, tax, discount, total_amount, payment_method, notes, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING *`,
      [
        invoiceNumber,
        customer_id || null,
        invoice_type,
        subtotal,
        tax,
        discount,
        totalAmount,
        payment_method,
        notes,
        created_by,
      ],
    )

    const invoiceId = invoice[0].id

    // Add line items and update inventory for products
    for (const item of items) {
      await sql.query(
        `INSERT INTO invoice_items (invoice_id, item_type, product_id, service_id, quantity, unit_price)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [invoiceId, item.item_type, item.product_id || null, item.service_id || null, item.quantity, item.unit_price],
      )

      // Update inventory if it's a product
      if (item.item_type === "product" && item.product_id) {
        await sql.query(
          `UPDATE inventory
           SET quantity_in_stock = quantity_in_stock - $1,
               quantity_reserved = CASE WHEN quantity_reserved >= $1 THEN quantity_reserved - $1 ELSE 0 END
           WHERE product_id = $2`,
          [item.quantity, item.product_id],
        )
      }
    }

    return NextResponse.json({ success: true, invoice: invoice[0] }, { status: 201 })
  } catch (error) {
    console.error("Error creating invoice:", error)
    return NextResponse.json({ error: "Failed to create invoice" }, { status: 500 })
  }
}
