"use client"

import { useState } from "react"
import { AuthForm } from "@/components/auth-form"

export default function LoginPage() {
  const [mode, setMode] = useState<"login" | "register">("login")

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-900">RT Group</h1>
          <p className="text-gray-600 mt-2">Tire & Accessory Management System</p>
        </div>
        <AuthForm mode={mode} onSwitchMode={() => setMode(mode === "login" ? "register" : "login")} />
      </div>
    </div>
  )
}
