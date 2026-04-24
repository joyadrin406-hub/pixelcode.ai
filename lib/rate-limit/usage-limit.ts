import { getSupabaseAdminClient } from "@/lib/supabase/admin"

const DAILY_LIMIT = 3

function isSameUtcDay(date: Date, now: Date) {
  return (
    date.getUTCFullYear() === now.getUTCFullYear() &&
    date.getUTCMonth() === now.getUTCMonth() &&
    date.getUTCDate() === now.getUTCDate()
  )
}

export async function enforceDailyLimit(userId: string) {
  const supabase = getSupabaseAdminClient()
  const now = new Date()

  const { data: row, error: selectError } = await supabase
    .from("usage_limits")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle()

  if (selectError) {
    throw new Error(`Failed to read usage limits: ${selectError.message}`)
  }

  if (!row) {
    const { error: insertError } = await supabase.from("usage_limits").insert({
      user_id: userId,
      requests_today: 1,
      last_reset: now.toISOString(),
    })
    if (insertError) {
      throw new Error(`Failed to initialize usage limits: ${insertError.message}`)
    }
    return { remaining: DAILY_LIMIT - 1, limit: DAILY_LIMIT }
  }

  const lastReset = new Date(row.last_reset)
  const requestsToday = isSameUtcDay(lastReset, now) ? row.requests_today : 0

  if (requestsToday >= DAILY_LIMIT) {
    throw new Error(`Daily generation limit reached (${DAILY_LIMIT}/day).`)
  }

  let updated = false
  let requestsAfterUpdate = requestsToday + 1
  for (let retry = 0; retry < 3; retry += 1) {
    const { data: latestRow, error: latestError } = await supabase
      .from("usage_limits")
      .select("*")
      .eq("id", row.id)
      .single()
    if (latestError || !latestRow) {
      throw new Error(`Failed to refresh usage limits: ${latestError?.message ?? "missing row"}`)
    }

    const latestLastReset = new Date(latestRow.last_reset)
    const latestRequests = isSameUtcDay(latestLastReset, now) ? latestRow.requests_today : 0
    if (latestRequests >= DAILY_LIMIT) {
      throw new Error(`Daily generation limit reached (${DAILY_LIMIT}/day).`)
    }

    const { data: updatedRow, error: updateError } = await supabase
      .from("usage_limits")
      .update({
        requests_today: latestRequests + 1,
        last_reset: isSameUtcDay(latestLastReset, now) ? latestRow.last_reset : now.toISOString(),
      })
      .eq("id", latestRow.id)
      .eq("requests_today", latestRow.requests_today)
      .select("id")
      .maybeSingle()

    if (updateError) {
      throw new Error(`Failed to update usage limits: ${updateError.message}`)
    }

    if (updatedRow?.id) {
      requestsAfterUpdate = latestRequests + 1
      updated = true
      break
    }
  }

  if (!updated) {
    throw new Error("Could not reserve daily request slot. Please retry.")
  }

  return { remaining: Math.max(0, DAILY_LIMIT - requestsAfterUpdate), limit: DAILY_LIMIT }
}
