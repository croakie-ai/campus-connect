"use client"

import { useState, useEffect, FormEvent } from "react"
import { FloatingInput } from "@/components/floating-input"
import { Eye, EyeOff } from "lucide-react"

type AuthMode = "signin" | "signup"

export function AuthForm() {

  const [mode, setMode] = useState<AuthMode>("signin")

  const [isOtpStep, setIsOtpStep] = useState(false)
  const [isForgotPasswordStep, setIsForgotPasswordStep] = useState(false)

  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const [resendTimer, setResendTimer] = useState(60)
  const [canResend, setCanResend] = useState(false)

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    otp: "",
    newPassword: ""
  })

  // OTP resend timer
  useEffect(() => {

    let timer: NodeJS.Timeout

    if (isOtpStep && resendTimer > 0) {

      timer = setTimeout(() => {
        setResendTimer(prev => prev - 1)
      }, 1000)

    }
    else if (resendTimer === 0) {

      setCanResend(true)

    }

    return () => {
      if (timer) clearTimeout(timer)
    }

  }, [isOtpStep, resendTimer])

  const getEmail = () =>
    formData.email.includes("@")
      ? formData.email
      : formData.email + "@stu.upes.ac.in"

  const handleChange =
    (field:string)=>
    (e:React.ChangeEvent<HTMLInputElement>)=>{

      setFormData(prev=>({
        ...prev,
        [field]: e.target.value
      }))

    }

  const handleSubmit=async(e:FormEvent)=>{

    e.preventDefault()

    setIsLoading(true)

    const email = getEmail()

    try{

      // FORGOT PASSWORD SEND OTP
      if(isForgotPasswordStep && !isOtpStep){

        const res = await fetch(
          "http://localhost:5000/api/auth/forgot-password",
          {
            method:"POST",
            headers:{ "Content-Type":"application/json" },
            body:JSON.stringify({ email })
          }
        )

        const data = await res.json()

        if(!res.ok){
          alert(data.message)
          setIsLoading(false)
          return
        }

        alert("Reset OTP sent")

        setIsOtpStep(true)
        setResendTimer(60)
        setCanResend(false)

        setIsLoading(false)
        return
      }

      // RESET PASSWORD
      if(isForgotPasswordStep && isOtpStep){

        const res = await fetch(
          "http://localhost:5000/api/auth/reset-password",
          {
            method:"POST",
            headers:{ "Content-Type":"application/json" },
            body:JSON.stringify({
              email,
              otp:formData.otp,
              newPassword:formData.newPassword
            })
          }
        )

        const data = await res.json()

        if(!res.ok){
          alert(data.message)
          setIsLoading(false)
          return
        }

        alert("Password reset successful")

        resetAll()
        setMode("signin")

        setIsLoading(false)
        return
      }

      // SIGNUP OTP VERIFY
      if(isOtpStep && mode==="signup"){

        const res = await fetch(
          "http://localhost:5000/api/auth/verify-otp",
          {
            method:"POST",
            headers:{ "Content-Type":"application/json" },
            body:JSON.stringify({
              email,
              otp:formData.otp
            })
          }
        )

        const data = await res.json()

        if(!res.ok){
          alert(data.message)
          setIsLoading(false)
          return
        }

        alert("Account verified")

        resetAll()
        setMode("signin")

        setIsLoading(false)
        return
      }

      // LOGIN
      if(mode==="signin"){

        const res = await fetch(
          "http://localhost:5000/api/auth/login",
          {
            method:"POST",
            headers:{ "Content-Type":"application/json" },
            body:JSON.stringify({
              email,
              password:formData.password
            })
          }
        )

        const data = await res.json()

        if(!res.ok){
          alert(data.message)
          setIsLoading(false)
          return
        }

        localStorage.setItem("token",data.token)

        alert("Login successful")

        setIsLoading(false)
        return
      }

      // SIGNUP
      if(mode==="signup"){

        const res = await fetch(
          "http://localhost:5000/api/auth/register",
          {
            method:"POST",
            headers:{ "Content-Type":"application/json" },
            body:JSON.stringify({
              name:formData.fullName,
              email,
              password:formData.password
            })
          }
        )

        const data = await res.json()

        if(!res.ok){
          alert(data.message)
          setIsLoading(false)
          return
        }

        alert("OTP sent")

        setIsOtpStep(true)
        setResendTimer(60)
        setCanResend(false)

      }

    }
    catch{

      alert("Server error")

    }

    setIsLoading(false)
  }

  const handleResendOtp = async () => {

    if (!canResend) return

    const email = getEmail()

    await fetch(
      "http://localhost:5000/api/auth/resend-otp",
      {
        method:"POST",
        headers:{ "Content-Type":"application/json" },
        body:JSON.stringify({ email })
      }
    )

    alert("OTP resent")

    setResendTimer(60)
    setCanResend(false)
  }

  const resetAll=()=>{

    setIsOtpStep(false)
    setIsForgotPasswordStep(false)

    setFormData({
      fullName:"",
      email:"",
      password:"",
      confirmPassword:"",
      otp:"",
      newPassword:""
    })

  }

  return(

    <div className="flex flex-col items-center justify-center w-full px-6">

      {/* TITLE */}
      <h1 className="text-2xl font-bold mb-4">

        {isForgotPasswordStep
          ? isOtpStep ? "Reset Password" : "Forgot Password"
          : isOtpStep
          ? "Verify OTP"
          : mode==="signin"
          ? "Welcome back"
          : "Create account"}

      </h1>

      {/* BACK BUTTON */}
      {(isForgotPasswordStep || isOtpStep) && (
        <button
          type="button"
          onClick={()=>{
            resetAll()
            setMode("signin")
          }}
          className="mb-4 text-sm text-muted-foreground hover:text-primary"
        >
          ← Back to Sign In
        </button>
      )}

      {/* TOGGLE */}
      {!isOtpStep && !isForgotPasswordStep && (

        <div className="relative mb-6 flex w-full max-w-sm items-center rounded-xl bg-secondary/50 p-1 ring-1 ring-border">

          <div
            className={`absolute h-[calc(100%-8px)] w-[calc(50%-4px)] rounded-lg bg-primary/10 ring-1 ring-primary/20 transition-all duration-300 ${
              mode === "signin"
                ? "left-1"
                : "left-[calc(50%+2px)]"
            }`}
          />

          <button
            type="button"
            onClick={()=>{
              resetAll()
              setMode("signin")
            }}
            className={`relative z-10 flex-1 rounded-lg py-2.5 text-sm font-medium ${
              mode==="signin" ? "text-primary" : "text-muted-foreground"
            }`}
          >
            Sign In
          </button>

          <button
            type="button"
            onClick={()=>{
              resetAll()
              setMode("signup")
            }}
            className={`relative z-10 flex-1 rounded-lg py-2.5 text-sm font-medium ${
              mode==="signup" ? "text-primary" : "text-muted-foreground"
            }`}
          >
            Sign Up
          </button>

        </div>

      )}

      {/* FORM */}
      <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-4">

        {!isOtpStep && !isForgotPasswordStep && mode==="signup" && (

          <FloatingInput
            id="name"
            label="Full Name"
            value={formData.fullName}
            onChange={handleChange("fullName")}
          />

        )}

        <FloatingInput
          id="email"
          label="University Email"
          value={formData.email}
          onChange={handleChange("email")}
          suffix="@stu.upes.ac.in"
          disabled={isOtpStep}
        />

        {!isOtpStep && !isForgotPasswordStep && (

          <FloatingInput
            id="password"
            label="Password"
            type={showPassword?"text":"password"}
            value={formData.password}
            onChange={handleChange("password")}
          />

        )}

        {isOtpStep && (

          <>
            <FloatingInput
              id="otp"
              label="Enter OTP"
              value={formData.otp}
              onChange={handleChange("otp")}
            />

            {isForgotPasswordStep && (

              <FloatingInput
                id="newPassword"
                label="New Password"
                type="password"
                value={formData.newPassword}
                onChange={handleChange("newPassword")}
              />

            )}

            <div className="flex justify-between text-sm">

              {!canResend ? (
                <span>Resend in {resendTimer}s</span>
              ) : (
                <button
                  type="button"
                  onClick={handleResendOtp}
                  className="text-blue-500"
                >
                  Resend OTP
                </button>
              )}

            </div>

          </>

        )}

        {!isOtpStep && mode==="signin" && (

          <button
            type="button"
            onClick={()=>setIsForgotPasswordStep(true)}
            className="text-sm"
          >
            Forgot password?
          </button>

        )}

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-primary text-white py-3 rounded-xl"
        >
          {isLoading
            ? "Processing..."
            : isForgotPasswordStep
              ? isOtpStep ? "Reset Password" : "Send Reset OTP"
              : isOtpStep
              ? "Verify OTP"
              : mode==="signin"
              ? "Sign In"
              : "Create Account"}
        </button>

      </form>

    </div>

  )

}