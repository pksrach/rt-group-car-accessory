import { neon } from "@neondatabase/serverless"
import { type NextRequest, NextResponse } from "next/server"

const sql = neon(process.env.DATABASE_URL || "")

// GET all products with pagination
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || "10")
    const productType = searchParams.get("type")
    const offset = (page - 1) * limit

    let query = "SELECT * FROM products"
    let countQuery = "SELECT COUNT(*) as count FROM products"
    const params: (string | number)[] = []

    if (productType) {
      query += " WHERE product_type = $1"
      countQuery += " WHERE product_type = $1"
      params.push(productType)
    }

    query += ` ORDER BY created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`

    const [products, countResult] = await Promise.all([
      sql.query(query, [...params, limit, offset]),
      sql.query(countQuery, params),
    ])

    return NextResponse.json({
      products,
      total: countResult[0].count,
      page,
      limit,
      pages: Math.ceil(countResult[0].count / limit),
    })
  } catch (error) {
    console.error("Error fetching products:", error)
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 })
  }
}

// POST create new product
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      product_type,
      name,
      brand_name,
      origin_country,
      product_code,
      description,
      unit_price,
      tire_size,
      tire_type,
      tread_depth,
      load_rating,
      speed_rating,
      accessory_category,
      compatibility,
    } = body

    if (!product_type || !name || !brand_name || !product_code || !unit_price) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Start transaction
    const product = await sql.query(
      `INSERT INTO products (product_type, name, brand_name, origin_country, product_code, description, unit_price)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [product_type, name, brand_name, origin_country, product_code, description, unit_price],
    )

    const productId = product[0].id

    // Create inventory record
    await sql.query("INSERT INTO inventory (product_id, quantity_in_stock) VALUES ($1, $2)", [productId, 0])

    // Add product-specific details
    if (product_type === "tire" && tire_size) {
      await sql.query(
        `INSERT INTO tire_details (product_id, tire_size, tire_type, tread_depth, load_rating, speed_rating)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [productId, tire_size, tire_type, tread_depth, load_rating, speed_rating],
      )
    } else if (product_type === "accessory" && accessory_category) {
      await sql.query(
        `INSERT INTO accessory_details (product_id, accessory_category, compatibility)
         VALUES ($1, $2, $3)`,
        [productId, accessory_category, compatibility],
      )
    }

    return NextResponse.json({ success: true, product: product[0] }, { status: 201 })
  } catch (error) {
    console.error("Error creating product:", error)
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 })
  }
}
