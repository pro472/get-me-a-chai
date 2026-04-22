import { NextResponse } from "next/server"
import fs from "fs"
import path from "path"

// Important: use Node runtime (fs is not allowed in edge)
export const runtime = "nodejs"

export async function POST(req) {
  try {
    const formData = await req.formData()
    const file = formData.get("file")

    if (!file) {
      return NextResponse.json(
        { ok: false, error: "No file provided" },
        { status: 400 }
      )
    }

    // ✅ allowed mime types
    const allowedTypes = [
      "image/png",
      "image/jpeg",
      "image/jpg",
      "image/webp",
      "image/gif",
    ]

    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { ok: false, error: "Only PNG, JPG, WEBP, GIF allowed" },
        { status: 400 }
      )
    }

    // convert to buffer
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    // ensure uploads folder exists
    const uploadDir = path.join(process.cwd(), "public", "uploads")
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true })
    }

    // safe extension
    const ext =
      file.name?.split(".").pop()?.toLowerCase() || "jpg"

    const allowedExt = ["png", "jpg", "jpeg", "webp", "gif"]
    const safeExt = allowedExt.includes(ext) ? ext : "jpg"

    const fileName = `${Date.now()}-${Math.random()
      .toString(16)
      .slice(2)}.${safeExt}`

    const filePath = path.join(uploadDir, fileName)

    // write file
    fs.writeFileSync(filePath, buffer)

    // return public url
    return NextResponse.json({
      ok: true,
      url: `/uploads/${fileName}`,
    })
  } catch (err) {
    console.error("Upload error:", err)
    return NextResponse.json(
      { ok: false, error: "Upload failed" },
      { status: 500 }
    )
  }
}
