# CarePulse — Appointment Booking Platform

CarePulse is a full-stack healthcare appointment platform with separate patient, doctor, and administrator experiences. Patients can discover doctors, book and pay for appointments, and track their history. Doctors can confirm, complete, or cancel visits, while administrators manage doctors and bookings.

## Highlights

- Patient registration, login, Google OAuth, profile management, and password reset
- Doctor discovery by speciality with real-time availability
- Appointment booking, Razorpay payments, cancellations, and refunds
- Cancellation, payment, and completion email notifications
- Doctor earnings calculated from valid paid appointments only
- Separate admin and doctor sessions so both roles can be used in different browser tabs
- Real-time dashboard refresh and role-based text chat
- Responsive React interfaces for patients and staff

## Tech stack

- React 19, Vite, Tailwind CSS, Motion, Axios
- Node.js, Express, MongoDB/Mongoose, Socket.IO
- Razorpay, Cloudinary, Nodemailer, Passport Google OAuth
- Local HTTPS for the patient app, staff panel, and API

## Project structure

```text
frontend/   Patient-facing React application (port 5173)
admin/      Admin and doctor React application (port 5175)
Backend/    Express API and Socket.IO server (port 4000)
scripts/    Local HTTPS setup helper
```

## Local setup

Requirements: Node.js 20+, npm, MongoDB, and Windows PowerShell for the included certificate helper.

1. Install dependencies in each application:

   ```powershell
   cd Backend; npm install
   cd ../frontend; npm install
   cd ../admin; npm install
   cd ..
   ```

2. Copy each `.env.example` to `.env` and replace the placeholder credentials.

3. Create the local HTTPS certificate (replace the example IP with your LAN IPv4 address):

   ```powershell
   ./scripts/setup-local-https.ps1 -LanIp 192.168.1.10
   ```

   Install `certificates/appointment-local.cer` in the current user's Trusted Root Certification Authorities store. Certificate files are intentionally excluded from Git.

4. Start the API and both web applications in separate terminals:

   ```powershell
   cd Backend; npm start
   cd frontend; npm run dev
   cd admin; npm run dev
   ```

5. Open:

   - Patient app: `https://localhost:5173`
   - Admin login: `https://localhost:5175/admin-login`
   - Doctor login: `https://localhost:5175/doctor-login`
   - API health check: `https://localhost:4000`

## Useful commands

Run `npm run lint` or `npm run build` inside `frontend` and `admin`. Use `npm run seed:doctors` inside `Backend` to seed the bundled doctors; set `SEED_DOCTOR_PASSWORD` before using it outside local development.

## Security notes

Never commit `.env` files, generated certificates, exported doctor credentials, or payment/email secrets. Use test-mode Razorpay credentials locally. The local development launcher is disabled automatically when `NODE_ENV=production`.
