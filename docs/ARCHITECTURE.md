# CarePulse architecture

```mermaid
flowchart LR
    Patient[Patient React app] -->|HTTPS + HttpOnly user session| API[Express API]
    Staff[Admin/Doctor React app] -->|HTTPS + role session| API
    Patient <-->|Socket.IO chat| Realtime[Socket.IO namespace]
    Staff <-->|Socket.IO chat| Realtime
    Realtime --> Mongo[(MongoDB)]
    API --> Mongo
    API --> Razorpay[Razorpay orders, payments, refunds]
    Razorpay -->|signed webhook| API
    API --> Cloudinary[Cloudinary images]
    API --> Mail[Email provider]
    Scheduler[Minute scheduler] --> API
```

## Trust boundaries

- The browser never decides appointment ownership, payment success, or a state transition.
- Patient, doctor, and admin sessions use separate signed JWTs stored in role-specific `HttpOnly` cookies.
- Admin identities come only from the `admin` collection. Environment credentials are used only by the explicit seed command.
- Razorpay callbacks require an HMAC signature. The API also compares the stored order ID, receipt, amount, currency, owner, and captured payment.
- Razorpay webhooks are checked against the raw body and deduplicated by event ID.

## Appointment state machine

```mermaid
stateDiagram-v2
    [*] --> Pending: patient books
    Pending --> AwaitingPayment: doctor confirms
    AwaitingPayment --> Confirmed: captured payment verified
    Confirmed --> Completed: scheduled end reached
    Pending --> Cancelled
    AwaitingPayment --> Cancelled
    Confirmed --> Cancelled
```

`cancelled`, `payment`, and `isCompleted` remain as compatibility/read-model fields, but confirmation, completion, cancellation, refund, and scheduler transitions use shared services; payment capture uses the signature-checked payment path. The schema restricts `status` to the states above. Active bookings receive a unique `activeSlotKey`, which makes concurrent inserts for the same doctor and timestamp deterministic at the database layer.

## Runtime model

- Production uses plain HTTP behind the deployment platform or reverse proxy that terminates TLS.
- Local development runs over HTTP; production TLS should terminate at the hosting platform or reverse proxy.
- CORS is an explicit allowlist built from `CLIENT_URL`, `ADMIN_URL`, and `ALLOWED_ORIGINS`.
- In-memory Socket.IO presence and SSE broadcasts are single-instance features. Horizontal scaling still requires a Redis adapter/shared presence store.
