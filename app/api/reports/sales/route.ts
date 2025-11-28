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
        DATE(invoice_date) as date,
        COUNT(*) as total_invoices,
        COALESCE(SUM(subtotal), 0) as subtotal,
        COALESCE(SUM(tax), 0) as total_tax,
        COALESCE(SUM(discount), 0) as total_discount,
        COALESCE(SUM(total_amount), 0) as total_sales
      FROM invoices
      WHERE 1=1
    `

    const params: string[] = []

    if (startDate) {
      query += " AND DATE(invoice_date) >= $" + (params.length + 1)
      params.push(startDate)
    }

    if (endDate) {
      query += " AND DATE(invoice_date) <= $" + (params.length + 1)
      params.push(endDate)
    }

    query += " GROUP BY DATE(invoice_date) ORDER BY date DESC"

    const dailyReport = await sql.query(query, params)

    // Get top products
    const topProducts = await sql.query(
      `
      SELECT 
        p.name,
        p.brand_name,
        SUM(ii.quantity) as total_quantity_sold,
        SUM(ii.line_total) as total_revenue
      FROM invoice_items ii
      JOIN products p ON ii.product_id = p.id
      JOIN invoices i ON ii.invoice_id = i.id
      WHERE ii.item_type = 'product'
        ${startDate ? "AND DATE(i.invoice_date) >= $1" : ""}
        ${endDate ? `AND DATE(i.invoice_date) <= $${startDate ? "2" : "1"}` : ""}
      GROUP BY p.id, p.name, p.brand_name
      ORDER BY total_revenue DESC
      LIMIT 10
    `,
      startDate && endDate ? [startDate, endDate] : startDate ? [startDate] : endDate ? [endDate] : [],
    )

    // Payment method breakdown
    const paymentMethods = await sql.query(
      `
      SELECT 
        payment_method,
        COUNT(*) as count,
        SUM(total_amount) as amount
      FROM invoices
      WHERE 1=1
        ${startDate ? `AND DATE(invoice_date) >= $${params.length + 1}` : ""}
        ${endDate ? `AND DATE(invoice_date) <= $${params.length + (startDate ? 2 : 1)}` : ""}
      GROUP BY payment_method
    `,
      params.length > 0 ? params : [],
    )

    return NextResponse.json({
      dailyReport,
      topProducts,
      paymentMethods,
      summary: dailyReport.reduce(
        (acc, day) => ({
          total_sales: acc.total_sales + Number.parseFloat(day.total_sales),
          total_invoices: acc.total_invoices + day.total_invoices,
        }),
        { total_sales: 0, total_invoices: 0 },
      ),
    })
  } catch (error) {
    console.error("Error generating sales report:", error)
    return NextResponse.json({ error: "Failed to generate sales report" }, { status: 500 })
  }
}
