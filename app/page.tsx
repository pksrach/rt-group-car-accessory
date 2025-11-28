import React from "react"
import Link from "next/link"

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 py-16 bg-gradient-to-b from-white to-slate-50 dark:from-slate-900 dark:to-slate-800">
      <div className="max-w-3xl text-center">
        <h1 className="text-4xl sm:text-5xl font-extrabold mb-4">RT Group Tire & Accessory</h1>
        <p className="text-slate-600 dark:text-slate-300 mb-8">
          Professional tire and automotive accessories management — inventory, invoices, POS
          and reporting in one place.
        </p>

        <div className="flex gap-4 justify-center">
          <Link
            href="/login"
            className="inline-flex items-center px-5 py-3 bg-sky-600 text-white rounded-md hover:bg-sky-700"
          >
            Sign in
          </Link>

          <Link
            href="/dashboard"
            className="inline-flex items-center px-5 py-3 border border-slate-200 rounded-md hover:bg-slate-50 dark:border-slate-700"
          >
            Open Dashboard
          </Link>
        </div>

        <ul className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4 text-left">
          <li className="p-4 border rounded-md">Inventory management</li>
          <li className="p-4 border rounded-md">Invoices & POS</li>
          <li className="p-4 border rounded-md">Reports & Imports</li>
        </ul>
      </div>
    </main>
  )
}
