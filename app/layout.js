import { Inter } from "next/font/google";
import "./globals.css";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SessionWrapper from "@/components/SessionWrapper";
import ChatBot from "@/components/ChatBot";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "Get Me A Chai - Fund your projects with chai",
  description: "This website is a crowdfunding platform for creators.",
};

/* =========================
   Kadak Chai Menu (No typing, click-only flow)
========================= */
export const KADAK_MENU = {
  main: {
    title: "Main Menu",
    text: "Choose what you want to do ☕",
    actions: [
      { label: "Discover creators", next: "discover" },
      { label: "Support a creator (how to pay)", next: "support" },
      { label: "Become a creator", next: "creator" },
      { label: "Payments (UPI / card)", next: "payments" },
      { label: "Login / Signup help", next: "auth" },
      { label: "Quick website tutorial", next: "tutorial" },
    ],
  },

  discover: {
    title: "Discover creators",
    text: "You can explore creators from the creators directory, open their profiles, see their portfolio/posts, and decide who you want to support.",
    actions: [
      { label: "Open creators page", route: "/creators" },
      { label: "How to search a creator?", next: "search" },
      { label: "Back to Main Menu", next: "main" },
    ],
  },

  search: {
    title: "Search creators",
    text: "Use the search bar to find a creator by username/name. Click the result to open their public profile.",
    actions: [
      { label: "Back to Discover", next: "discover" },
      { label: "Back to Main Menu", next: "main" },
    ],
  },

  support: {
    title: "Support a creator",
    text: "Steps: 1) Open a creator profile 2) Tap Pay 3) Enter amount + message 4) Complete payment via Razorpay ☕✅",
    actions: [
      { label: "Open creators page", route: "/creators" },
      { label: "What happens after payment?", next: "afterpay" },
      { label: "Back to Main Menu", next: "main" },
    ],
  },

  afterpay: {
    title: "After payment",
    text: "After payment, your support gets recorded and the creator receives it in their earnings. You can also leave a message while paying.",
    actions: [
      { label: "Back to Support steps", next: "support" },
      { label: "Back to Main Menu", next: "main" },
    ],
  },

  creator: {
    title: "Become a creator",
    text: "Creators can make a profile (name, about, funding reason) and add portfolio/posts. Supporters see your page and can pay you.",
    actions: [
      { label: "Go to Signup", route: "/signup" },
      { label: "Creator dashboard", route: "/dashboard" },
      { label: "Back to Main Menu", next: "main" },
    ],
  },

  payments: {
    title: "Payments",
    text: "Payments are handled via Razorpay. Depending on availability, users can pay using UPI, cards, and netbanking.",
    actions: [
      { label: "Payment not working? Help", next: "payhelp" },
      { label: "Back to Main Menu", next: "main" },
    ],
  },

  payhelp: {
    title: "Payment help",
    text: "If payment fails: 1) Refresh 2) Try another method (UPI/card) 3) Ensure amount is valid 4) Try again after a minute.",
    actions: [
      { label: "Back to Payments", next: "payments" },
      { label: "Back to Main Menu", next: "main" },
    ],
  },

  auth: {
    title: "Login / Signup",
    text: "Use Login/Signup from the top navigation. Creators may be redirected to complete their profile after signing in.",
    actions: [
      { label: "Go to Login", route: "/login" },
      { label: "Go to Signup", route: "/signup" },
      { label: "Back to Main Menu", next: "main" },
    ],
  },

  tutorial: {
    title: "Quick tutorial",
    text: "New here? Try this: 1) Open creators 2) Pick a creator 3) Read about + portfolio 4) Tap Pay 5) Support with a message ☕",
    actions: [
      { label: "Open creators page", route: "/creators" },
      { label: "Back to Main Menu", next: "main" },
    ],
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${inter.className} min-h-screen`}>
        <SessionWrapper>
          <Navbar />

          {/* Main content */}
          <main className="min-h-screen">{children}</main>

          <Footer />

          {/* ✅ Kadak Chai (global bot) - hover-safe wrapper */}
          <div className="fixed bottom-6 right-6 z-[9999] pointer-events-none">
            <div className="pointer-events-auto">
              <ChatBot />
            </div>
          </div>
        </SessionWrapper>
      </body>
    </html>
  );
}
