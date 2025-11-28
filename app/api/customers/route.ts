import { neon } from "@neondatabase/serverless"
import { type NextRequest, NextResponse } from "next/server"

const sql = neon(process.env.DATABASE_URL || "")

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const type = searchParams.get("type")

    let query = "SELECT * FROM customers"
    const params: string[] = []

    if (type) {
      query += " WHERE customer_type = $1"
      params.push(type)
    }

    query += " ORDER BY name ASC"
    const customers = await sql.query(query, params)

    return NextResponse.json({ customers })
  } catch (error) {
    console.error("Error fetching customers:", error)
    return NextResponse.json({ error: "Failed to fetch customers" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { customer_type, name, phone, email, address, city, country, vehicle_info } = body

    if (!customer_type || !name) {
      return NextResponse.json({ error: "Customer type and name are required" }, { status: 400 })
    }

    const customer = await sql.query(
      `INSERT INTO customers (customer_type, name, phone, email, address, city, country, vehicle_info)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [customer_type, name, phone, email, address, city, country, vehicle_info],
    )

    return NextResponse.json({ success: true, customer: customer[0] }, { status: 201 })
  } catch (error) {
    console.error("Error creating customer:", error)
    return NextResponse.json({ error: "Failed to create customer" }, { status: 500 })
  }
}
