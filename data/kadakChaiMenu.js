export const KADAK_MENU = {
  /* =========================
     MAIN
  ========================= */
  main: {
    title: "Main Menu",
    text: "Choose what you want to do ☕",
    actions: [
      { label: "Discover creators", next: "discover" },
      { label: "Support a creator (how to pay)", next: "support" },
      { label: "Become a creator", next: "creator" },
      { label: "Payments (UPI / card)", next: "payments" },

      // ✅ role-aware login entry (default supporter)
      { label: "Login / Signup help", next: "auth" },

      // 🆕 essentials
      { label: "Supporter profile help", next: "supporterProfile" },
      { label: "Creator dashboard help", next: "creatorHelp" },
      { label: "Safety & trust", next: "trust" },
      { label: "Money deducted / refunds", next: "refunds" },
      { label: "Contact / report a problem", next: "contact" },
      { label: "About the team", route: "/about" },
      { label: "Read the blog", route: "/blog" },

      { label: "Quick website tutorial", next: "tutorial" },
    ],
  },

  /* =========================
     DISCOVER
  ========================= */
  discover: {
    title: "Discover creators",
    text:
      "Explore creators from the directory, open their public pages, see their posts/portfolio, and support the ones you love.",
    actions: [
      { label: "Open creators page", route: "/creators" },
      { label: "How to search a creator?", next: "search" },
      { label: "How to share a creator page?", next: "shareCreator" },
      { label: "Back to Main Menu", next: "main" },
    ],
  },

  search: {
    title: "Search creators",
    text:
      "Use the search bar to find a creator (best: by username). Click the result to open their public profile page.",
    actions: [
      { label: "Open creators page", route: "/creators" },
      { label: "Back to Discover", next: "discover" },
      { label: "Back to Main Menu", next: "main" },
    ],
  },

  shareCreator: {
    title: "Share a creator page",
    text:
      "Each creator has a public link like: /username. Open a creator page and share the URL (WhatsApp, Instagram bio, etc.).",
    actions: [
      { label: "Open creators page", route: "/creators" },
      { label: "Back to Discover", next: "discover" },
      { label: "Back to Main Menu", next: "main" },
    ],
  },

  /* =========================
     SUPPORT (PAYMENTS FLOW)
  ========================= */
  support: {
    title: "Support a creator",
    text:
      "Steps: 1) Open a creator profile 2) Go to Support tab 3) Enter amount + message 4) Pay via Razorpay ☕✅",
    actions: [
      { label: "Open creators page", route: "/creators" },
      { label: "What happens after payment?", next: "afterpay" },
      { label: "Payment not working? Help", next: "payhelp" },
      { label: "Money deducted but not updated?", next: "refunds" },
      { label: "Back to Main Menu", next: "main" },
    ],
  },

  afterpay: {
    title: "After payment",
    text:
      "After successful payment, your support is recorded and the creator sees it in earnings. If you added a message, it is saved with the payment.",
    actions: [
      { label: "Support more creators", route: "/creators" },
      { label: "Back to Support steps", next: "support" },
      { label: "Back to Main Menu", next: "main" },
    ],
  },

  /* =========================
     CREATOR (GET STARTED)
  ========================= */
  creator: {
    title: "Become a creator",
    text:
      "Creators build a public page (name, about, funding reason) and add posts/portfolio. Supporters can discover your page and support you.",
    actions: [
      // ✅ signed-out user will always land in creator login mode
      { label: "Get started (Creator Login)", route: "/get-started/creator" },

      // dashboard: middleware decides if they should login first
      { label: "Go to dashboard", route: "/dashboard" },

      { label: "How to share my creator page?", next: "shareMyPage" },
      { label: "Back to Main Menu", next: "main" },
    ],
  },

  shareMyPage: {
    title: "Share your page",
    text:
      "Your creator page is your public link: /your-username. Share it anywhere (WhatsApp, Instagram bio, YouTube description).",
    actions: [
      { label: "Open creators directory", route: "/creators" },
      { label: "Go to dashboard", route: "/dashboard" },
      { label: "Back to Main Menu", next: "main" },
    ],
  },

  /* =========================
     PAYMENTS
  ========================= */
  payments: {
    title: "Payments (UPI / card)",
    text:
      "Payments are handled via Razorpay. Depending on availability, supporters can pay using UPI, cards, and netbanking.",
    actions: [
      { label: "Payment not working? Help", next: "payhelp" },
      { label: "Money deducted but not updated?", next: "refunds" },
      { label: "Safety & trust", next: "trust" },
      { label: "Back to Main Menu", next: "main" },
    ],
  },

  payhelp: {
    title: "Payment help",
    text:
      "If payment fails: 1) Refresh the page 2) Try a different method (UPI/card) 3) Ensure amount is valid 4) Check pop-up blocker 5) Try again after a minute.",
    actions: [
      { label: "Back to Payments", next: "payments" },
      { label: "Back to Support steps", next: "support" },
      { label: "Contact / report a problem", next: "contact" },
      { label: "Back to Main Menu", next: "main" },
    ],
  },

  refunds: {
    title: "Money deducted / refunds",
    text:
      "If money was deducted but the page didn’t update: wait 2–5 minutes, refresh, and check again. Sometimes the payment confirmation takes a little time. If it still doesn’t show, contact us with your payment reference.",
    actions: [
      { label: "Back to Payments", next: "payments" },
      { label: "Contact / report a problem", next: "contact" },
      { label: "Back to Main Menu", next: "main" },
    ],
  },

  /* =========================
     AUTH
  ========================= */
  auth: {
    title: "Login / Signup",
    text:
      "Use Login from the navbar. Your role (creator/supporter) decides where you land next. Creators may be redirected to complete profile before using dashboard features.",
    actions: [
      // ✅ default login to supporter (safest default for general users)
      { label: "Login as Supporter", route: "/get-started/supporter" },
      { label: "Login as Creator", route: "/get-started/creator" },
      { label: "Back to Main Menu", next: "main" },
    ],
  },

  /* =========================
     SUPPORTER PROFILE HELP
  ========================= */
  supporterProfile: {
    title: "Supporter profile help",
    text:
      "Supporters may need a complete profile (name + photo) to support creators smoothly. If you see a profile incomplete issue, complete it once and you’re set.",
    actions: [
      // ✅ smart route: signed-out -> supporter login then profile
      // signed-in supporter -> /supporter/profile
      // signed-in creator -> creator side (dashboard)
      { label: "Open supporter profile", route: "/go/supporter-profile" },

      { label: "Back to Support steps", next: "support" },
      { label: "Back to Main Menu", next: "main" },
    ],
  },

  /* =========================
     CREATOR DASHBOARD HELP
  ========================= */
  creatorHelp: {
    title: "Creator dashboard help",
    text:
      "Common questions: publish posts from dashboard, keep your profile updated, and share your /username page. Note: creators viewing their own public page won’t see the Pay button (supporters do).",
    actions: [
      { label: "Go to dashboard", route: "/dashboard" },
      { label: "Why I can't see Pay on my page?", next: "noPayOwner" },
      { label: "How to share my page?", next: "shareMyPage" },
      { label: "Back to Main Menu", next: "main" },
    ],
  },

  noPayOwner: {
    title: "Why Pay button is not visible to me?",
    text:
      "That’s normal ✅ When you view your own creator page, you see owner stats/earnings. The Pay/Support section is shown to supporters only.",
    actions: [
      { label: "Back to Creator help", next: "creatorHelp" },
      { label: "Back to Main Menu", next: "main" },
    ],
  },

  /* =========================
     TRUST / SAFETY
  ========================= */
  trust: {
    title: "Safety & trust",
    text:
      "Payments are processed securely via Razorpay. We don’t store card details. Creator pages are public; supporter profiles are used to show your name during support and for a smoother payment experience.",
    actions: [
      { label: "Payments info", next: "payments" },
      { label: "Money deducted / refunds", next: "refunds" },
      { label: "Back to Main Menu", next: "main" },
    ],
  },

  /* =========================
     CONTACT
  ========================= */
  contact: {
    title: "Contact / report a problem",
    text:
      "If something feels off (payment issues, bugs, or reporting a creator), contact the team. Share your username and a short description. If it’s a payment issue, include the Razorpay payment reference.",
    actions: [
      { label: "Open contact page", route: "/contact" },
      { label: "Back to Main Menu", next: "main" },
    ],
  },

  /* =========================
     TUTORIAL
  ========================= */
  tutorial: {
    title: "Quick tutorial",
    text:
      "New here? Try this: 1) Open creators 2) Pick a creator 3) Read about + posts 4) Go to Support tab 5) Pay with a message ☕",
    actions: [
      { label: "Open creators page", route: "/creators" },
      { label: "Back to Main Menu", next: "main" },
    ],
  },
}
