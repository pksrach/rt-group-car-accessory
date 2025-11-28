import { neon } from "@neondatabase/serverless"
import { type NextRequest, NextResponse } from "next/server"

const sql = neon(process.env.DATABASE_URL || "")

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const status = searchParams.get("status")
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || "20")
    const offset = (page - 1) * limit

    let query = `
      SELECT 
        sr.*,
        c.name as customer_name,
        c.phone as customer_phone,
        s.service_name,
        u.full_name as technician_name
      FROM service_requests sr
      JOIN customers c ON sr.customer_id = c.id
      JOIN services s ON sr.service_id = s.id
      LEFT JOIN users u ON sr.technician_id = u.id
    `

    const params: string[] = []

    if (status) {
      query += " WHERE sr.status = $1"
      params.push(status)
    }

    query += " ORDER BY sr.request_date DESC LIMIT $" + (params.length + 1) + " OFFSET $" + (params.length + 2)

    const [requests, countResult] = await Promise.all([
      sql.query(query, [...params, limit, offset]),
      sql.query(
        `
        SELECT COUNT(*) as count FROM service_requests
        ${status ? "WHERE status = $1" : ""}
      `,
        status ? [status] : [],
      ),
    ])

    return NextResponse.json({
      requests,
      total: countResult[0].count,
      page,
      limit,
      pages: Math.ceil(countResult[0].count / limit),
    })
  } catch (error) {
    console.error("Error fetching service requests:", error)
    return NextResponse.json({ error: "Failed to fetch service requests" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { customer_id, service_id, scheduled_date, notes, created_by } = body

    if (!customer_id || !service_id) {
      return NextResponse.json({ error: "Customer and service are required" }, { status: 400 })
    }

    // Generate request number
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, "")
    const requestNumber = `SR-${dateStr}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`

    const serviceRequest = await sql.query(
      `INSERT INTO service_requests (request_number, customer_id, service_id, scheduled_date, created_by)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [requestNumber, customer_id, service_id, scheduled_date || null, created_by],
    )

    return NextResponse.json({ success: true, request: serviceRequest[0] }, { status: 201 })
  } catch (error) {
    console.error("Error creating service request:", error)
    return NextResponse.json({ error: "Failed to create service request" }, { status: 500 })
  }
}
