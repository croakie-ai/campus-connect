"use client"

import { useState } from "react"
import { FloatingInput } from "@/components/floating-input"
import { ArrowRight, Loader2 } from "lucide-react"

export function OtpVerification() {

  const [formData, setFormData] = useState({
    email: "",
    otp: "",
  })

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isLoading, setIsLoading] = useState(false)

  const handleChange =
    (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {

      setFormData((prev) => ({
        ...prev,
        [field]: e.target.value,
      }))

      if (errors[field]) {
        setErrors((prev) => {
          const next = { ...prev }
          delete next[field]
          return next
        })
      }
    }

  const validate = () => {

    const newErrors: Record<string, string> = {}

    if (!formData.email.trim())
      newErrors.email = "Email is required"

    if (!formData.otp.trim())
      newErrors.otp = "OTP is required"

    setErrors(newErrors)

    return Object.keys(newErrors).length === 0
  }

  const handleVerify = async () => {

    if (!validate()) return

    setIsLoading(true)

    try {

      const res = await fetch(
        "http://localhost:5000/api/auth/verify-otp",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: formData.email + "@stu.upes.ac.in",
            otp: formData.otp,
          }),
        }
      )

      const data = await res.json()

      if (!res.ok) {
        alert(data.message)
        return
      }

      alert("Account verified successfully. You can now login.")

    } catch (err) {

      console.error(err)
      alert("Server error")

    }

    setIsLoading(false)
  }

  return (

    <div className="flex h-full w-full flex-col items-center justify-center px-6 lg:px-12">

      {/* Header */}
      <div className="mb-10 text-center">

        <h1 className="font-[family-name:var(--font-heading)] text-2xl font-bold tracking-tight text-foreground lg:text-3xl">
          Verify your account
        </h1>

        <p className="mt-2 text-sm text-muted-foreground">
          Enter the OTP sent to your university email
        </p>

      </div>

      {/* Form */}
      <div className="w-full max-w-sm space-y-4">

        <FloatingInput
          id="email"
          label="University Email"
          type="text"
          value={formData.email}
          onChange={handleChange("email")}
          error={errors.email}
          suffix="@stu.upes.ac.in"
        />

        <FloatingInput
          id="otp"
          label="Enter OTP"
          type="text"
          value={formData.otp}
          onChange={handleChange("otp")}
          error={errors.otp}
        />

        <button
          onClick={handleVerify}
          disabled={isLoading}
          className="group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition-all duration-300 hover:shadow-xl hover:shadow-primary/30 disabled:opacity-70"
        >

          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Verifying...
            </>
          ) : (
            <>
              Verify OTP
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </>
          )}

        </button>

      </div>

    </div>

  )

}