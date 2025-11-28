import { neon } from "@neondatabase/serverless"
import { type NextRequest, NextResponse } from "next/server"

const sql = neon(process.env.DATABASE_URL || "")

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const status = searchParams.get("status")

    let suppliers
    if (status) {
      suppliers = await sql`SELECT * FROM suppliers WHERE status = ${status} ORDER BY name ASC`
    } else {
      suppliers = await sql`SELECT * FROM suppliers ORDER BY name ASC`
    }

    return NextResponse.json({ suppliers })
  } catch (error) {
    console.error("Error fetching suppliers:", error)
    return NextResponse.json({ error: "Failed to fetch suppliers" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, phone, email, address, city, country } = body

    if (!name) {
      return NextResponse.json({ error: "Supplier name is required" }, { status: 400 })
    }

    const supplier = await sql`INSERT INTO suppliers (name, phone, email, address, city, country)
       VALUES (${name}, ${phone}, ${email}, ${address}, ${city}, ${country})
       RETURNING *`

    return NextResponse.json({ supplier: supplier[0] }, { status: 201 })
  } catch (error) {
    console.error("Error creating supplier:", error)
    return NextResponse.json({ error: "Failed to create supplier" }, { status: 500 })
  }
}
