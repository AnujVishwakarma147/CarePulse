import { waitUntil } from '@vercel/functions'

// Keep non-blocking tasks alive after Express sends a response on Vercel.
export const scheduleBackgroundTask = promise => {
    if (process.env.VERCEL) {
        waitUntil(promise)
        return
    }

    // In local Node, active SMTP sockets keep the process alive until completion.
    void promise
}
