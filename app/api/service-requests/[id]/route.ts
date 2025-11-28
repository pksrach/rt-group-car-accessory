import { neon } from "@neondatabase/serverless"
import { type NextRequest, NextResponse } from "next/server"

const sql = neon(process.env.DATABASE_URL || "")

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const serviceRequest = await sql.query(
      `SELECT 
        sr.*,
        c.name as customer_name,
        c.phone as customer_phone,
        c.vehicle_info,
        s.service_name,
        s.base_price,
        u.full_name as technician_name
      FROM service_requests sr
      JOIN customers c ON sr.customer_id = c.id
      JOIN services s ON sr.service_id = s.id
      LEFT JOIN users u ON sr.technician_id = u.id
      WHERE sr.id = $1`,
      [params.id],
    )

    if (serviceRequest.length === 0) {
      return NextResponse.json({ error: "Service request not found" }, { status: 404 })
    }

    return NextResponse.json({ request: serviceRequest[0] })
  } catch (error) {
    console.error("Error fetching service request:", error)
    return NextResponse.json({ error: "Failed to fetch service request" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await request.json()
    const { status, technician_id, scheduled_date, completion_date, notes } = body

    const serviceRequest = await sql.query(
      `UPDATE service_requests
       SET status = COALESCE($1, status),
           technician_id = COALESCE($2, technician_id),
           scheduled_date = COALESCE($3, scheduled_date),
           completion_date = COALESCE($4, completion_date),
           notes = COALESCE($5, notes),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $6
       RETURNING *`,
      [status, technician_id, scheduled_date, completion_date, notes, params.id],
    )

    if (serviceRequest.length === 0) {
      return NextResponse.json({ error: "Service request not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true, request: serviceRequest[0] })
  } catch (error) {
    console.error("Error updating service request:", error)
    return NextResponse.json({ error: "Failed to update service request" }, { status: 500 })
  }
}
