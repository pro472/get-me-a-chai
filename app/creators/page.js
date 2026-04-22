import Link from "next/link"
import connectDb from "@/db/connectDb"
import User from "@/models/User"

export const dynamic = "force-dynamic"

function isReadyCreator(c) {
  const hasName = Boolean((c.name || "").trim())
  const hasPic = Boolean((c.profilepic || "").trim())
  const hasAbout = Boolean((c.about || "").trim())
  const hasReason = Boolean((c.fundingReason || "").trim())
  return hasName || hasPic || hasAbout || hasReason
}

export default async function CreatorsPage() {
  await connectDb()

  const creatorsRaw = await User.find({ role: "creator" })
    .select("username name profilepic about fundingReason createdAt")
    .sort({ createdAt: -1 })
    .lean()

  const creators = creatorsRaw.filter(isReadyCreator)

  return (
    <main className="min-h-screen bg-[#eaf2ff] text-black">
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-b from-[#eaf2ff] via-[#cfe0ff] to-[#9fbfff]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.8),rgba(255,255,255,0)_45%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,rgba(255,255,255,0.55),rgba(255,255,255,0)_50%)]" />
      </div>

      <div className="container mx-auto px-6 py-14">
        <div className="flex items-end justify-between gap-6 flex-wrap">
          <div>
            <h1 className="text-4xl md:text-5xl font-semibold tracking-tight">
              Explore creators
            </h1>
            <p className="mt-3 text-black/70 max-w-2xl">
              Browse creator pages and portfolios.
            </p>
          </div>

          <div className="flex gap-3 flex-wrap">
            <Link href="/">
              <button className="px-5 py-2.5 rounded-full border border-black/15 bg-white/60 hover:bg-white/80 transition">
                Back to home
              </button>
            </Link>

            <Link href="/login">
              <button className="px-5 py-2.5 rounded-full bg-black text-white hover:shadow-lg transition">
                Sign in
              </button>
            </Link>
          </div>
        </div>

        {creators.length > 0 ? (
          <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {creators.map((c) => (
              <Link
                key={c.username}
                href={`/${c.username}`}
                className="group rounded-3xl overflow-hidden border border-black/10 bg-white/65 backdrop-blur-md shadow-xl hover:-translate-y-1 transition"
              >
                <div className="relative w-full aspect-[16/10] overflow-hidden">
                  <img
                    src={c.profilepic || "/default-profile.png"}
                    alt={c.name || c.username}
                    className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-black/0 to-black/0" />
                </div>

                <div className="p-5">
                  <p className="font-semibold text-black text-lg">
                    {(c.name || "").trim() || c.username}
                  </p>
                  <p className="text-sm text-black/60">@{c.username}</p>

                  <p className="mt-3 text-sm text-black/70 line-clamp-3">
                    {(c.about || "").trim() ||
                      (c.fundingReason || "").trim() ||
                      "View profile and portfolio."}
                  </p>

                  <div className="mt-4 inline-flex items-center text-sm font-medium text-black">
                    View creator
                    <span className="ml-2 transition-transform group-hover:translate-x-1">
                      →
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="mt-14 rounded-3xl border border-black/10 bg-white/60 p-10 text-center">
            <p className="text-lg font-semibold">No creators yet</p>
            <p className="text-black/70 mt-2">
              Once creators register and add a bit of profile info, they’ll appear here.
            </p>
          </div>
        )}
      </div>
    </main>
  )
}
