import jwt from 'jsonwebtoken'

const tokenSubject = account => account._id.toString()

export const issueAuthToken = (account, role, expiresIn) => jwt.sign(
    { sub: tokenSubject(account), role, ver: account.tokenVersion || 0 },
    process.env.JWT_SECRET,
    { expiresIn }
)

export const getTokenSubject = decoded => decoded.sub || decoded.id

export const hasCurrentTokenVersion = (decoded, account) =>
    Number(decoded.ver || 0) === Number(account.tokenVersion || 0)
