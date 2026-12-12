const normalized = value => String(value ?? '').trim().toLowerCase().replace(/\s+/g, ' ')

// Older databases can contain duplicate demo profiles with different IDs.
// Keep one display record while preserving every Mongo document and its bookings.
export const uniqueDoctorProfiles = doctors => {
    const seen = new Set()
    return [...doctors]
        .sort((left, right) => Number(left.date || 0) - Number(right.date || 0))
        .filter(doctor => {
            const address = doctor.address || {}
            const key = [
                normalized(doctor.name),
                normalized(doctor.speciality),
                normalized(doctor.degree),
                normalized(doctor.experience),
                Number(doctor.fees) || 0,
                normalized(address.line1),
                normalized(address.line2)
            ].join('|')
            if (seen.has(key)) return false
            seen.add(key)
            return true
        })
}
