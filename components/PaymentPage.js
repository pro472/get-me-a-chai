"use client"
import React, { useEffect, useMemo, useState } from "react"
import Script from "next/script"
import { fetchuser, fetchpayments, initiate } from "@/actions/useractions"
import { useSearchParams, useRouter } from "next/navigation"
import { ToastContainer, toast, Bounce } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"
import confetti from "canvas-confetti"

const PaymentPage = ({ username, hidePay = false }) => {
  const [paymentform, setPaymentform] = useState({ name: "", message: "", amount: "" })
  const [currentUser, setcurrentUser] = useState({})
  const [payments, setPayments] = useState([])
  const [paying, setPaying] = useState(false)

  // ✅ Success popup state
  const [showSuccess, setShowSuccess] = useState(false)
  const [successData, setSuccessData] = useState(null)

  const searchParams = useSearchParams()
  const router = useRouter()

  const totalRaised = useMemo(() => payments.reduce((a, b) => a + (Number(b.amount) || 0), 0), [payments])

  const handleChange = (e) => {
    setPaymentform({ ...paymentform, [e.target.name]: e.target.value })
  }

  const getData = async () => {
    const u = await fetchuser(username)
    setcurrentUser(u || {})
    const dbpayments = await fetchpayments(username)
    setPayments(dbpayments || [])
    return dbpayments || []
  }

  const fireDualConfetti = () => {
    const base = {
      particleCount: 90,
      spread: 70,
      startVelocity: 40,
      scalar: 1.05,
      ticks: 220,
      zIndex: 9999,
    }

    confetti({
      ...base,
      origin: { x: 0.08, y: 0.62 },
      angle: 60,
    })

    confetti({
      ...base,
      origin: { x: 0.92, y: 0.62 },
      angle: 120,
    })

    setTimeout(() => {
      confetti({
        particleCount: 40,
        spread: 55,
        startVelocity: 28,
        scalar: 0.95,
        ticks: 160,
        origin: { x: 0.5, y: 0.15 },
        zIndex: 9999,
      })
    }, 180)
  }

  const getLatestPaymentFromList = (list) => {
    if (!Array.isArray(list) || list.length === 0) return null

    const hasTs = list.some((p) => p?.createdAt || p?.updatedAt)
    if (!hasTs) return list[list.length - 1]

    const sorted = [...list].sort((a, b) => {
      const ta = new Date(a?.createdAt || a?.updatedAt || 0).getTime()
      const tb = new Date(b?.createdAt || b?.updatedAt || 0).getTime()
      return tb - ta
    })

    return sorted[0] || null
  }

  useEffect(() => {
    getData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ✅ Keep this for safety if you still redirect with ?paymentdone=true anywhere
  useEffect(() => {
    const done = searchParams.get("paymentdone") === "true"
    if (!done) return

    ;(async () => {
      const fresh = await getData()
      const latest = getLatestPaymentFromList(fresh)

      setSuccessData({
        name: latest?.name || paymentform?.name || "Supporter",
        amount: latest?.amount || Number(paymentform?.amount) || "",
        message: latest?.message || paymentform?.message || "",
      })

      setShowSuccess(true)
      fireDualConfetti()
    })()

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams])

  const closeSuccess = () => {
    setShowSuccess(false)
    router.replace(`/${username}`)
  }

  const pay = async (amountPaise) => {
    if (paying) return

    try {
      setPaying(true)

      const keyId = currentUser?.razorpayKeyId
      if (!keyId) {
        toast.error("Creator has not configured Razorpay Key ID.", { transition: Bounce })
        setPaying(false)
        return
      }

      if (typeof window === "undefined" || !window.Razorpay) {
        toast.error("Razorpay SDK not loaded. Please refresh the page.", { transition: Bounce })
        setPaying(false)
        return
      }

      const a = await initiate(amountPaise, username, paymentform)
      const orderId = a?.id
      if (!orderId) throw new Error("Order creation failed (no order id returned)")

      const options = {
        key: keyId,
        amount: amountPaise,
        currency: "INR",
        name: "Get Me A Chai",
        description: "Support transaction",
        order_id: orderId,

        // ❌ REMOVE callback_url so we don't leave the page (and no more alert popup)
        // callback_url: `/api/razorpay?username=${username}`,

        prefill: {
          name: paymentform.name || "",
          email: "",
          contact: "",
        },
        notes: { creator: username },
        theme: { color: "#3399cc" },
        modal: {
          ondismiss: () => setPaying(false),
        },

        // ✅ This runs on payment success (client-side)
        handler: async (response) => {
          try {
            const res = await fetch("/api/razorpay/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            })

            const data = await res.json().catch(() => ({}))
            if (!res.ok || !data?.success) {
              throw new Error(data?.message || "Payment verification failed.")
            }

            const fresh = await getData()
            const latest = getLatestPaymentFromList(fresh)

            setSuccessData({
              name: latest?.name || paymentform?.name || "Supporter",
              amount: latest?.amount || Number(paymentform?.amount) || "",
              message: latest?.message || paymentform?.message || "",
            })

            setShowSuccess(true)
            fireDualConfetti()

            setPaymentform({ name: "", message: "", amount: "" })
            toast.success("Payment verified ✅", { transition: Bounce })
          } catch (err) {
            console.error(err)
            toast.error(err?.message || "Payment verification failed.", { transition: Bounce })
          } finally {
            setPaying(false)
          }
        },
      }

      const rzp1 = new window.Razorpay(options)

      rzp1.on("payment.failed", function (response) {
        console.error("payment.failed:", response)
        toast.error(response?.error?.description || "Payment failed.", { transition: Bounce })
        setPaying(false)
      })

      rzp1.open()
    } catch (err) {
      console.error(err)
      toast.error(err?.message || "Payment failed to start.", { transition: Bounce })
      setPaying(false)
    }
  }

  return (
    <>
      <ToastContainer position="top-right" autoClose={5000} theme="light" />
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" />

      {/* ✅ Payment Success mini page (popup card) */}
      {showSuccess && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 backdrop-blur-sm px-4">
          <div className="w-full max-w-md rounded-3xl bg-white/80 backdrop-blur-xl border border-black/10 shadow-2xl overflow-hidden animate-[pop_220ms_ease-out]">
            <div className="p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold tracking-wider text-black/50">PAYMENT STATUS</p>
                  <h2 className="mt-1 text-2xl font-semibold text-black">Payment Successful ✅</h2>
                </div>

                <button
                  onClick={closeSuccess}
                  className="rounded-full px-3 py-1 text-sm bg-black text-white active:scale-[0.97]"
                  type="button"
                >
                  Close
                </button>
              </div>

              <p className="mt-3 text-black/70">
                Thank you for supporting <span className="font-semibold">@{username}</span>. You just made someone’s day a
                little warmer ☕
              </p>

              <div className="mt-4 rounded-2xl bg-black/5 border border-black/10 p-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-black/60">Supporter</span>
                  <span className="font-semibold text-black">{successData?.name || "Supporter"}</span>
                </div>
                <div className="mt-2 flex items-center justify-between text-sm">
                  <span className="text-black/60">Amount</span>
                  <span className="font-semibold text-black">₹{successData?.amount || ""}</span>
                </div>

                {successData?.message ? (
                  <div className="mt-3 text-sm">
                    <p className="text-black/60">Message</p>
                    <p className="mt-1 italic text-black/80">“{successData.message}”</p>
                  </div>
                ) : null}
              </div>

              <div className="mt-5 flex gap-2">
                <button
                  onClick={() => {
                    closeSuccess()
                    toast("Want to support again? Another chai is always welcome ☕", {
                      position: "top-right",
                      autoClose: 3000,
                      theme: "light",
                      transition: Bounce,
                    })
                  }}
                  className="flex-1 rounded-full px-4 py-2 bg-gradient-to-br from-purple-900 to-blue-900 text-white font-medium active:scale-[0.97]"
                  type="button"
                >
                  Back to page
                </button>

                <button
                  onClick={() => {
                    fireDualConfetti()
                  }}
                  className="rounded-full px-4 py-2 bg-black/10 text-black font-medium active:scale-[0.97]"
                  type="button"
                >
                  Celebrate 🎉
                </button>
              </div>
            </div>

            <div className="h-1 w-full bg-gradient-to-r from-purple-600 via-blue-600 to-purple-600" />
          </div>

          <style jsx global>{`
            @keyframes pop {
              from {
                transform: scale(0.96);
                opacity: 0;
              }
              to {
                transform: scale(1);
                opacity: 1;
              }
            }
          `}</style>
        </div>
      )}

      <div className="cover w-full bg-red-50 relative">
        <img
          className="object-cover w-full h-48 md:h-[350px] shadow-blue-700 shadow-sm"
          src={currentUser.coverpic}
          alt=""
        />
        <div className="absolute -bottom-20 right-[33%] md:right-[46%] border-white overflow-hidden border-2 rounded-full size-36">
          <img className="rounded-full object-cover size-36" src={currentUser.profilepic} alt="" />
        </div>
      </div>

      <div className="info flex justify-center items-center my-24 mb-32 flex-col gap-2">
        <div className="font-bold text-lg">@{username}</div>
        <div className="text-slate-400">Lets help {username} get a chai!</div>
        <div className="text-slate-400">
          {payments.length} Payments . ₹{totalRaised} raised
        </div>

        <div className="payment flex gap-3 w-[80%] mt-11 flex-col md:flex-row">
          <div className="supporters w-full md:w-1/2 bg-slate-900 rounded-lg text-white px-2 md:p-10">
            <h2 className="text-2xl font-bold my-5">Top 10 Supporters</h2>
            <ul className="mx-5 text-lg">
              {payments.length === 0 && <li>No payments yet</li>}
              {payments.map((p, i) => (
                <li key={i} className="my-4 flex gap-2 items-center">
                  <img width={33} src="avatar.gif" alt="user avatar" />
                  <span>
                    {p.name} donated <span className="font-bold">₹{p.amount}</span> with a message &quot;{p.message}&quot;
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {!hidePay && (
            <div className="makePayment w-full md:w-1/2 bg-slate-900 rounded-lg text-white px-2 md:p-10">
              <h2 className="text-2xl font-bold my-5">Make a Payment</h2>

              <div className="flex gap-2 flex-col">
                <input
                  onChange={handleChange}
                  value={paymentform.name}
                  name="name"
                  type="text"
                  className="w-full p-3 rounded-lg bg-slate-800"
                  placeholder="Enter Name"
                  disabled={paying}
                />

                <input
                  onChange={handleChange}
                  value={paymentform.message}
                  name="message"
                  type="text"
                  className="w-full p-3 rounded-lg bg-slate-800"
                  placeholder="Enter Message"
                  disabled={paying}
                />

                <input
                  onChange={handleChange}
                  value={paymentform.amount}
                  name="amount"
                  type="text"
                  className="w-full p-3 rounded-lg bg-slate-800"
                  placeholder="Enter Amount"
                  disabled={paying}
                />

                <button
                  onClick={() => pay(Number.parseInt(paymentform.amount) * 100)}
                  type="button"
                  className="text-white bg-gradient-to-br from-purple-900 to-blue-900 font-medium rounded-lg text-sm px-5 py-2.5 text-center disabled:opacity-60"
                  disabled={
                    paying ||
                    paymentform.name?.length < 3 ||
                    paymentform.message?.length < 4 ||
                    paymentform.amount?.length < 1
                  }
                >
                  {paying ? "Opening..." : "Pay"}
                </button>
              </div>

              <div className="flex flex-col md:flex-row gap-2 mt-5">
                <button className="bg-slate-800 p-3 rounded-lg" disabled={paying} onClick={() => pay(1000)}>
                  Pay ₹10
                </button>
                <button className="bg-slate-800 p-3 rounded-lg" disabled={paying} onClick={() => pay(2000)}>
                  Pay ₹20
                </button>
                <button className="bg-slate-800 p-3 rounded-lg" disabled={paying} onClick={() => pay(3000)}>
                  Pay ₹30
                </button>
              </div>

              {!currentUser?.razorpayKeyId && (
                <p className="text-sm text-red-300 mt-4">
                  Creator has not configured Razorpay Key ID. Ask them to set it in Dashboard.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  )
}

export default PaymentPage
