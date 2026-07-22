const MINUTE_MS = 60 * 1000
const TIMEZONE_OFFSET_MINUTES = Number(process.env.APPOINTMENT_TIMEZONE_OFFSET_MINUTES || 330)

export const getAppointmentStartTime = (slotDate, slotTime) => {
    const [day, month, year] = slotDate.split('-').map(Number)
    const match = slotTime.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i)
    if (!day || !month || !year || !match) return null

    let hour = Number(match[1])
    const minute = Number(match[2])
    const period = match[3]?.toUpperCase()
    if (period === 'PM' && hour !== 12) hour += 12
    if (period === 'AM' && hour === 12) hour = 0
    if (![0, 30].includes(minute) || hour < 10 || hour >= 21) return null

    const timestamp = Date.UTC(year, month - 1, day, hour, minute) - TIMEZONE_OFFSET_MINUTES * MINUTE_MS
    return Number.isNaN(timestamp) ? null : timestamp
}

export const getPaymentDeadline = (slotDate, slotTime, confirmedAt = Date.now()) => {
    const startTime = getAppointmentStartTime(slotDate, slotTime)
    if (!startTime || startTime <= confirmedAt + MINUTE_MS) return null

    const remainingMinutes = (startTime - confirmedAt) / MINUTE_MS
    let requestedWindow
    if (remainingMinutes >= 120) requestedWindow = 60
    else if (remainingMinutes >= 60) requestedWindow = 30
    else if (remainingMinutes >= 30) requestedWindow = 10
    else if (remainingMinutes >= 15) requestedWindow = 5
    else requestedWindow = Math.max(1, Math.min(5, Math.floor(remainingMinutes / 2)))

    const paymentDueAt = Math.min(confirmedAt + requestedWindow * MINUTE_MS, startTime - MINUTE_MS)
    return {
        startTime,
        paymentDueAt,
        paymentWindowMinutes: Math.max(1, Math.floor((paymentDueAt - confirmedAt) / MINUTE_MS))
    }
}

export const requiresSpecialApproval = (slotDate, slotTime, now = Date.now()) => {
    const startTime = getAppointmentStartTime(slotDate, slotTime)
    if (!startTime) return null
    return { startTime, required: startTime - now < 15 * MINUTE_MS }
}
