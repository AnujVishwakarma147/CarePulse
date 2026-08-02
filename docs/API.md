# API overview

All JSON responses include `success`. Protected endpoints authenticate through role-specific `HttpOnly` cookies; legacy token headers remain temporarily accepted for migration.

## Patient

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/api/user/register` | Create patient and session |
| POST | `/api/user/login` | Start patient session |
| POST | `/api/user/logout` | Clear patient session |
| GET | `/api/user/get-profile` | Read own profile |
| POST | `/api/user/update-profile` | Update own profile/image |
| POST | `/api/user/book-appointment` | Atomically reserve a doctor slot |
| GET | `/api/user/appointments` | List own appointments |
| POST | `/api/user/cancel-appointment` | Cancel own appointment and refund when paid |
| POST | `/api/user/payment-razorpay` | Create/reuse an owned Razorpay order |
| POST | `/api/user/verify-razorpay` | Verify signed captured payment |

## Doctor and admin

Doctor transition endpoints are `/api/doctor/confirm-appointment`, `/complete-appointment`, and `/cancel-appointment`. Admin cancellation uses `/api/admin/cancel-appointment`; it shares the same refund/state service as patient and doctor cancellation.

Create the first database-backed admin with:

```powershell
cd Backend
npm run seed:admin
```

## Password reset and OAuth

- `POST /api/password-reset/:role/request`
- `POST /api/password-reset/:role/verify`
- `POST /api/password-reset/:role/reset`
- `GET /api/auth/google`
- `POST /api/auth/google/exchange`

Valid reset roles are `user`, `doctor`, and `admin`. Reset requests intentionally return the same message for existing and unknown emails. OTPs and reset nonces are stored as hashes, failed OTP attempts are capped, reset tokens are one-use, and a completed reset revokes active JWTs.

## Webhooks

Configure Razorpay to send `payment.captured`, `refund.processed`, and `refund.failed` to:

```text
POST /api/webhooks/razorpay
```

Set the same secret in Razorpay and `RAZORPAY_WEBHOOK_SECRET`.

## Realtime communication

The authenticated `/chat` Socket.IO namespace supports text-chat and presence events. User/doctor communication is authorized only for paid, non-cancelled appointments from 15 minutes before to 60 minutes after the scheduled time (configurable on the backend).
