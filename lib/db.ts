import { neon } from "@neondatabase/serverless"

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL environment variable is not configured. Add it to a local `.env.local` file (e.g. `DATABASE_URL=postgresql://...`) or set it in your deployment platform (Vercel/Netlify).",
  )
}

const sql = neon(process.env.DATABASE_URL)

export default sql
