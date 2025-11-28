import { neon } from "@neondatabase/serverless"
import { NextResponse } from "next/server"

const sql = neon(process.env.DATABASE_URL || "")

export async function GET() {
  try {
    // Get today's sales
    const todaysSales = await sql`
      SELECT COALESCE(SUM(total_amount), 0) as total
      FROM invoices
      WHERE DATE(invoice_date) = CURRENT_DATE
    `;

    // Get total products in stock
    const totalStock = await sql`
      SELECT COALESCE(SUM(quantity_in_stock), 0) as total
      FROM inventory
    `;

    // Get low stock items
    const lowStock = await sql`
      SELECT COUNT(*) as count
      FROM inventory
      WHERE quantity_available <= min_threshold
    `;

    // Get pending services
    const pendingServices = await sql`
      SELECT COUNT(*) as count
      FROM service_requests
      WHERE status IN ('pending', 'in_progress')
    `;

    // Get recent invoices
    const recentInvoices = await sql`
      SELECT 
        i.id,
        i.invoice_number,
        i.total_amount,
        i.invoice_date,
        COALESCE(c.name, 'Walk-in') as customer_name
      FROM invoices i
      LEFT JOIN customers c ON i.customer_id = c.id
      ORDER BY i.invoice_date DESC
      LIMIT 10
    `;

    return NextResponse.json({
      todaysSales: todaysSales[0]?.total || 0,
      totalStockItems: totalStock[0]?.total || 0,
      lowStockCount: lowStock[0]?.count || 0,
      pendingServicesCount: pendingServices[0]?.count || 0,
      recentInvoices: recentInvoices,
    })
  } catch (error) {
    console.error("Dashboard stats error:", error)
    return NextResponse.json({ error: "Failed to fetch dashboard stats" }, { status: 500 })
  }
}
