import { neon } from "@neondatabase/serverless"
import { type NextRequest, NextResponse } from "next/server"

const sql = neon(process.env.DATABASE_URL || "")

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || "20")
    const offset = (page - 1) * limit

    const [expenses, countResult] = await Promise.all([
      sql.query(
        `
        SELECT 
          e.*,
          u.full_name as created_by_name
        FROM expenses e
        JOIN users u ON e.created_by = u.id
        ORDER BY e.expense_date DESC
        LIMIT $1 OFFSET $2
      `,
        [limit, offset],
      ),
      sql.query("SELECT COUNT(*) as count FROM expenses"),
    ])

    return NextResponse.json({
      expenses,
      total: countResult[0].count,
      page,
      limit,
      pages: Math.ceil(countResult[0].count / limit),
    })
  } catch (error) {
    console.error("Error fetching expenses:", error)
    return NextResponse.json({ error: "Failed to fetch expenses" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { category, description, amount, payment_method, notes, created_by } = body

    if (!category || !description || !amount) {
      return NextResponse.json({ error: "Category, description, and amount are required" }, { status: 400 })
    }

    const expense = await sql.query(
      `INSERT INTO expenses (category, description, amount, payment_method, notes, created_by)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [category, description, amount, payment_method, notes, created_by],
    )

    return NextResponse.json({ success: true, expense: expense[0] }, { status: 201 })
  } catch (error) {
    console.error("Error creating expense:", error)
    return NextResponse.json({ error: "Failed to create expense" }, { status: 500 })
  }
}
