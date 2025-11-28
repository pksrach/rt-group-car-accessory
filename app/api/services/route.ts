import { neon } from "@neondatabase/serverless"
import { type NextRequest, NextResponse } from "next/server"

const sql = neon(process.env.DATABASE_URL || "")

// GET all services
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const status = searchParams.get("status")

    let query = "SELECT * FROM services"
    const params: string[] = []

    if (status) {
      query += " WHERE status = $1"
      params.push(status)
    }

    query += " ORDER BY created_at DESC"
    const services = await sql.query(query, params)

    return NextResponse.json({ services })
  } catch (error) {
    console.error("Error fetching services:", error)
    return NextResponse.json({ error: "Failed to fetch services" }, { status: 500 })
  }
}

// POST create new service
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { service_name, service_code, service_type, description, base_price, duration_minutes } = body

    if (!service_name || !service_code || !base_price) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const service = await sql.query(
      `INSERT INTO services (service_name, service_code, service_type, description, base_price, duration_minutes)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [service_name, service_code, service_type, description, base_price, duration_minutes],
    )

    return NextResponse.json({ success: true, service: service[0] }, { status: 201 })
  } catch (error) {
    console.error("Error creating service:", error)
    return NextResponse.json({ error: "Failed to create service" }, { status: 500 })
  }
}
