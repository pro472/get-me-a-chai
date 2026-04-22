"use client"
import React, { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { KADAK_MENU } from "@/data/kadakChaiMenu"

function cn(...classes) {
  return classes.filter(Boolean).join(" ")
}

function Bubble({ sender, children }) {
  const isUser = sender === "user"
  return (
    <div className={cn("flex", isUser ? "justify-end" : "justify-start", "animate-[msgIn_180ms_ease-out]")}>
      <div
        className={cn(
          "max-w-[85%] rounded-2xl px-4 py-3 text-[15px] leading-relaxed",
          "will-change-transform",
          isUser
            ? "bg-black text-white rounded-tr-sm shadow-[0_14px_30px_-20px_rgba(0,0,0,0.7)]"
            : "bg-white/95 text-gray-900 border border-gray-100 rounded-tl-sm shadow-[0_12px_26px_-20px_rgba(0,0,0,0.35)]"
        )}
      >
        {children}
      </div>
    </div>
  )
}

function MenuCard({ title, actions, onAction }) {
  return (
    <div className="flex justify-start animate-[msgIn_180ms_ease-out]">
      <div className="max-w-[92%] w-full rounded-2xl border border-gray-100 bg-white/95 shadow-[0_12px_26px_-20px_rgba(0,0,0,0.35)] p-3">
        <p className="text-sm font-semibold text-gray-900 mb-2">{title}</p>

        <div className="grid gap-2">
          {actions.map((a, idx) => (
            <button
              key={idx}
              onClick={() => onAction(a)}
              className={cn(
                "h-11 rounded-full px-4 text-sm font-medium text-gray-900 text-left",
                "bg-white/80 backdrop-blur-md border border-white/40",
                "shadow-[0_10px_24px_-18px_rgba(0,0,0,0.45)]",
                "transition-all duration-300 ease-out will-change-transform",
                "hover:-translate-y-1 hover:shadow-[0_18px_40px_-22px_rgba(0,0,0,0.6)]",
                "hover:bg-white/90 active:translate-y-0.5"
              )}
              type="button"
            >
              {a.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function ChatBot() {
  const router = useRouter()

  const [isOpen, setIsOpen] = useState(false)
  const [hoverPanel, setHoverPanel] = useState(false)
  const [hoverBtn, setHoverBtn] = useState(false)

  const [menuKey, setMenuKey] = useState("main")
  const [messages, setMessages] = useState([
    { type: "text", text: "Hey 👋 Welcome to **Get Me A Chai**.", sender: "bot" },
    { type: "text", text: "I’m **Kadak Chai**. Pick a menu option below ☕", sender: "bot" },
    { type: "menu", sender: "bot", menuKey: "main" },
  ])

  const messagesEndRef = useRef(null)
  const panelRef = useRef(null)
  const buttonRef = useRef(null)

  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })

  useEffect(() => {
    if (!isOpen) return
    scrollToBottom()
  }, [messages, menuKey, isOpen])

  // ✅ Outside click + ESC close (no overlay, no hover blocking)
  useEffect(() => {
    if (!isOpen) return

    const onPointerDown = (e) => {
      const panel = panelRef.current
      const btn = buttonRef.current
      const t = e.target

      if ((panel && panel.contains(t)) || (btn && btn.contains(t))) return
      setIsOpen(false)
    }

    const onKeyDown = (e) => {
      if (e.key === "Escape") setIsOpen(false)
    }

    document.addEventListener("pointerdown", onPointerDown)
    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.removeEventListener("pointerdown", onPointerDown)
      document.removeEventListener("keydown", onKeyDown)
    }
  }, [isOpen])

  const pushBotText = (text) => setMessages((prev) => [...prev, { type: "text", text, sender: "bot" }])
  const pushUser = (text) => setMessages((prev) => [...prev, { type: "text", text, sender: "user" }])
  const pushMenu = (key) => setMessages((prev) => [...prev, { type: "menu", sender: "bot", menuKey: key }])

  const handleAction = (action) => {
    pushUser(action.label)

    if (action.route) {
      pushBotText(`Opening: **${action.route}** ✅`)
      setTimeout(() => router.push(action.route), 250)
      return
    }

    if (action.next) {
      const nextMenu = KADAK_MENU?.[action.next]
      if (nextMenu?.text) pushBotText(nextMenu.text)
      setMenuKey(action.next)
      pushMenu(action.next)
      return
    }

    pushBotText("I didn’t understand that option. Please choose from the menu.")
    setMenuKey("main")
    pushMenu("main")
  }

  const openMainMenu = () => {
    pushUser("Main Menu")
    pushBotText(KADAK_MENU.main.text)
    setMenuKey("main")
    pushMenu("main")
  }

  return (
    <>
      <style jsx global>{`
        @keyframes chaiFloat {
          0% { transform: translateY(0px); }
          50% { transform: translateY(-6px); }
          100% { transform: translateY(0px); }
        }
        @keyframes chaiPop {
          0% { transform: scale(0.94) translateY(14px); opacity: 0; }
          100% { transform: scale(1) translateY(0px); opacity: 1; }
        }
        @keyframes msgIn {
          0% { transform: translateY(6px); opacity: 0; }
          100% { transform: translateY(0px); opacity: 1; }
        }
      `}</style>

      <div className="flex flex-col items-end gap-2 font-sans pointer-events-auto">
        {/* ✅ PANEL is mounted ONLY when open (so it takes ZERO space when closed) */}
        {isOpen && (
          <div
            ref={panelRef}
            onMouseEnter={() => setHoverPanel(true)}
            onMouseLeave={() => setHoverPanel(false)}
            className={cn(
              "w-[400px] h-[610px] rounded-[32px] overflow-hidden",
              "bg-white/10 backdrop-blur-2xl border border-white/20",
              "shadow-[0_60px_160px_-90px_rgba(0,0,0,0.95)]",
              "will-change-transform origin-bottom-right",
              "animate-[chaiPop_180ms_ease-out]"
            )}
            style={{
              transform: hoverPanel ? "translate3d(0,-6px,0)" : "translate3d(0,0,0)",
            }}
          >
            {/* Header */}
            <div className="relative px-6 pt-6 pb-4 bg-black/85 backdrop-blur-xl border-b border-white/10">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-black text-white grid place-items-center shadow-lg">
                    <img src="/chaibox.gif" alt="Kadak Chai" className="h-8 w-8 object-contain" />
                  </div>
                  <div>
                    <p className="text-[15px] font-bold text-white">Kadak Chai</p>
                    <p className="text-[12px] text-white/70">Your assistant · Take a Sip of knowledge</p>
                  </div>
                </div>

                <button
                  onClick={() => setIsOpen(false)}
                  className="h-8 w-8 rounded-full hover:bg-white/10 grid place-items-center transition-colors text-white"
                  type="button"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Messages */}
            <div
              className={cn(
                "flex-1 h-[calc(100%-150px)] overflow-y-auto px-5 py-5 space-y-4",
                "bg-gradient-to-b from-white/5 to-white/15",
                "backdrop-blur-xl",
                "overscroll-contain"
              )}
            >
              {messages.map((m, i) => {
                if (m.type === "menu") {
                  const menu = KADAK_MENU?.[m.menuKey] || KADAK_MENU.main
                  return <MenuCard key={i} title={menu.title} actions={menu.actions} onAction={handleAction} />
                }

                return (
                  <Bubble key={i} sender={m.sender}>
                    <span
                      dangerouslySetInnerHTML={{
                        __html: String(m.text).replace(/\*\*(.*?)\*\*/g, "<b>$1</b>"),
                      }}
                    />
                  </Bubble>
                )
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Footer actions */}
            <div className="p-4 bg-white/10 backdrop-blur-2xl border-t border-white/15 flex items-center justify-between">
              <button
                onClick={openMainMenu}
                className="text-sm px-4 py-2 rounded-full bg-black text-white hover:opacity-90 transition"
                type="button"
              >
                Main Menu
              </button>

              <button
                onClick={() => {
                  setMessages([
                    { type: "text", text: "Hey 👋 Welcome to **Get Me A Chai**.", sender: "bot" },
                    { type: "text", text: "I’m **Kadak Chai**. Pick a menu option below ☕", sender: "bot" },
                    { type: "menu", sender: "bot", menuKey: "main" },
                  ])
                  setMenuKey("main")
                }}
                className="text-sm px-4 py-2 rounded-full bg-white/70 backdrop-blur-md border border-white/30 hover:bg-white/85 transition-all duration-300 hover:-translate-y-0.5"
                type="button"
              >
                Reset
              </button>
            </div>
          </div>
        )}

        {/* LAUNCHER BUTTON */}
        <button
          ref={buttonRef}
          onClick={() => setIsOpen((v) => !v)}
          onMouseEnter={() => setHoverBtn(true)}
          onMouseLeave={() => setHoverBtn(false)}
          className={cn(
            "h-16 bg-black text-white shadow-[0_28px_70px_-45px_rgba(0,0,0,0.9)] rounded-full flex items-center justify-center gap-3",
            "transition-[width,transform,box-shadow] duration-300 ease-out will-change-transform",
            hoverBtn && !isOpen ? "w-56 -translate-y-1" : "w-16",
            !isOpen ? "animate-[chaiFloat_2.6s_ease-in-out_infinite]" : ""
          )}
          type="button"
        >
          {isOpen ? (
            <span className="text-xl">✕</span>
          ) : (
            <>
              <img src="/chaibox.gif" alt="Kadak Chai" className="h-10 w-10 object-contain" />
              <span
                className={cn(
                  "whitespace-nowrap font-medium overflow-hidden",
                  "transition-[opacity,max-width] duration-300 ease-out",
                  hoverBtn ? "opacity-100 max-w-[140px]" : "opacity-0 max-w-0"
                )}
              >
                Kadak Chai
              </span>
            </>
          )}
        </button>
      </div>
    </>
  )
}
