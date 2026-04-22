"use server"

import connectDb from "@/db/connectDb"
import Activity from "@/models/Activity"

export async function logActivity(payload) {
  try {
    await connectDb()
    await Activity.create(payload)
  } catch {
    // keep silent so app never breaks due to feed
  }
}
