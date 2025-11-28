import { neon } from "@neondatabase/serverless"
import { type NextRequest, NextResponse } from "next/server"

const sql = neon(process.env.DATABASE_URL || "")

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const supplier = await sql`SELECT * FROM suppliers WHERE id = ${params.id}`

    if (supplier.length === 0) {
      return NextResponse.json({ error: "Supplier not found" }, { status: 404 })
    }

    return NextResponse.json({ supplier: supplier[0] })
  } catch (error) {
    console.error("Error fetching supplier:", error)
    return NextResponse.json({ error: "Failed to fetch supplier" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await request.json()
    const { name, phone, email, address, city, country, status } = body

    const supplier = await sql`
      UPDATE suppliers
       SET name = COALESCE(${name}, name),
           phone = COALESCE(${phone}, phone),
           email = COALESCE(${email}, email),
           address = COALESCE(${address}, address),
           city = COALESCE(${city}, city),
           country = COALESCE(${country}, country),
           status = COALESCE(${status}, status),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = ${params.id}
       RETURNING *`

    if (supplier.length === 0) {
      return NextResponse.json({ error: "Supplier not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true, supplier: supplier[0] })
  } catch (error) {
    console.error("Error updating supplier:", error)
    return NextResponse.json({ error: "Failed to update supplier" }, { status: 500 })
  }
}
