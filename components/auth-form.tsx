"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"

interface AuthFormProps {
  mode: "login" | "register"
  onSwitchMode?: () => void
}

export function AuthForm({ mode, onSwitchMode }: AuthFormProps) {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [fullName, setFullName] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setIsLoading(true)

    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register"
      const payload = mode === "login" ? { email, password } : { email, password, full_name: fullName }

      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        credentials: "include", // Ensure cookies are sent/received
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || "An error occurred")
        return
      }

      if (mode === "login") {
        // The server sets `user_id` as an httpOnly cookie, which is not
        // accessible from `document.cookie`. Polling `document.cookie` will
        // therefore always fail. Rely on the API response (status + JSON)
        // to determine success and navigate immediately.
        router.push("/dashboard")
        router.refresh()
      } else {
        setEmail("")
        setPassword("")
        setFullName("")
        alert("Registration successful! Please login.")
        onSwitchMode?.()
      }
    } catch (err) {
      setError("An unexpected error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>{mode === "login" ? "Login" : "Register"}</CardTitle>
        <CardDescription>
          {mode === "login" ? "Access your RT Group account" : "Create a new RT Group account"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "register" && (
            <div>
              <label className="text-sm font-medium">Full Name</label>
              <Input
                type="text"
                placeholder="John Doe"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>
          )}
          <div>
            <label className="text-sm font-medium">Email</label>
            <Input
              type="email"
              placeholder="email@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="text-sm font-medium">Password</label>
            <Input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {error && <div className="p-3 bg-red-50 text-red-700 rounded text-sm">{error}</div>}
          <Button type="submit" disabled={isLoading} className="w-full">
            {isLoading ? "Processing..." : mode === "login" ? "Login" : "Register"}
          </Button>
        </form>
        {onSwitchMode && (
          <div className="mt-4 text-center text-sm">
            <button onClick={onSwitchMode} className="text-blue-600 hover:underline">
              {mode === "login" ? "Don't have an account? Register" : "Already have an account? Login"}
            </button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
