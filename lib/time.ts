// IST is UTC+5:30 (offset = 5.5 hours = 19800 seconds)
// "Tomorrow IST" is the calendar day after today in IST.
// It starts when IST midnight occurs in UTC: UTC 18:30:00 of the *previous* UTC day.
// Concretely, today IST midnight = today UTC 18:30:00 (previous UTC day),
// so tomorrow IST starts at today UTC 18:30:00 and ends at tomorrow UTC 18:30:00.

export function tomorrowISTRange(): { start: string; end: string } {
  const now = new Date()

  // Build a Date for today at 18:30:00 UTC (= IST midnight today)
  const startUTC = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 18, 30, 0, 0)
  )

  // End is exactly 24 hours later (= IST midnight tomorrow)
  const endUTC = new Date(startUTC.getTime() + 24 * 60 * 60 * 1000)

  return {
    start: startUTC.toISOString(),
    end: endUTC.toISOString(),
  }
}

export function formatAppointmentTime(isoString: string): string {
  const date = new Date(isoString)

  // Convert to IST by adding 5h30m (19800000 ms)
  const istOffset = 5.5 * 60 * 60 * 1000
  const istDate = new Date(date.getTime() + istOffset)

  let hours = istDate.getUTCHours()
  const minutes = istDate.getUTCMinutes()
  const period = hours >= 12 ? 'PM' : 'AM'

  hours = hours % 12
  if (hours === 0) hours = 12

  const paddedMinutes = minutes.toString().padStart(2, '0')
  return `${hours}:${paddedMinutes} ${period}`
}
