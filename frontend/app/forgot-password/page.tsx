"use client"

import { useState } from "react"
import { FloatingInput } from "@/components/floating-input"

export default function ForgotPasswordPage() {

  const [email, setEmail] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e:any) => {

    e.preventDefault()

    setLoading(true)

    try {

      const res = await fetch(
        "http://localhost:5000/api/auth/forgot-password",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: email + "@stu.upes.ac.in",
          }),
        }
      )

      const data = await res.json()

      if (!res.ok) {
        alert(data.message)
        setLoading(false)
        return
      }

      alert("Reset OTP sent to email")

      setEmail("")

    } catch {

      alert("Server error")

    }

    setLoading(false)
  }

  return (

    <div className="flex h-screen items-center justify-center">

      <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-4">

        <h1 className="text-2xl font-bold text-center">
          Forgot Password
        </h1>

        <FloatingInput
          id="email"
          label="University Email"
          value={email}
          onChange={(e)=>setEmail(e.target.value)}
          suffix="@stu.upes.ac.in"
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-primary text-white py-3 rounded-xl"
        >
          {loading ? "Sending..." : "Send Reset OTP"}
        </button>

      </form>

    </div>

  )
}