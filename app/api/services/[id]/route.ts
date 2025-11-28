import { neon } from "@neondatabase/serverless"
import { type NextRequest, NextResponse } from "next/server"

const sql = neon(process.env.DATABASE_URL || "")

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const service = await sql.query("SELECT * FROM services WHERE id = $1", [params.id])

    if (service.length === 0) {
      return NextResponse.json({ error: "Service not found" }, { status: 404 })
    }

    return NextResponse.json({ service: service[0] })
  } catch (error) {
    console.error("Error fetching service:", error)
    return NextResponse.json({ error: "Failed to fetch service" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await request.json()
    const { service_name, service_type, description, base_price, duration_minutes, status } = body

    const service = await sql.query(
      `UPDATE services
       SET service_name = COALESCE($1, service_name),
           service_type = COALESCE($2, service_type),
           description = COALESCE($3, description),
           base_price = COALESCE($4, base_price),
           duration_minutes = COALESCE($5, duration_minutes),
           status = COALESCE($6, status),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $7
       RETURNING *`,
      [service_name, service_type, description, base_price, duration_minutes, status, params.id],
    )

    if (service.length === 0) {
      return NextResponse.json({ error: "Service not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true, service: service[0] })
  } catch (error) {
    console.error("Error updating service:", error)
    return NextResponse.json({ error: "Failed to update service" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const result = await sql.query("DELETE FROM services WHERE id = $1 RETURNING id", [params.id])

    if (result.length === 0) {
      return NextResponse.json({ error: "Service not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting service:", error)
    return NextResponse.json({ error: "Failed to delete service" }, { status: 500 })
  }
}
