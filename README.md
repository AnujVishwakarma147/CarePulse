# CarePulse — Appointment Booking Platform

CarePulse is a full-stack healthcare appointment platform with separate patient, doctor, and administrator experiences. Patients can discover doctors, book and pay for appointments, and track their history. Doctors can confirm, complete, or cancel visits, while administrators manage doctors and bookings.

## Highlights

- Patient registration, login, one-time-code Google OAuth, profile management, and hardened password reset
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
- HTTP for local development and proxy-managed TLS in production

## Project structure

```text
frontend/   Patient-facing React application (port 5173)
admin/      Admin and doctor React application (port 5175)
Backend/    Express API and Socket.IO server (port 4000)
```

## Local setup

Requirements: Node.js 20+, npm, and MongoDB.

1. Install dependencies in each application:

   ```powershell
   cd Backend; npm install
   cd ../frontend; npm install
   cd ../admin; npm install
   cd ..
   ```

2. Copy each `.env.example` to `.env` and replace the placeholder credentials.

3. Create the first database-backed admin:

   ```powershell
   cd Backend
   npm run seed:admin
   cd ..
   ```

   Environment admin credentials are not accepted by login; they are read only by this seed command.

4. If this database contains appointments from an older version, backfill the state/index fields once:

   ```powershell
   cd Backend
   npm run migrate:appointments
   cd ..
   ```

5. Start the API and both web applications in separate terminals:

   ```powershell
   cd Backend; npm start
   cd frontend; npm run dev
   cd admin; npm run dev
   ```

6. Open the URLs configured in the three environment files. With the provided defaults they are:

   - Patient app: `http://localhost:5173`
   - Admin login: `http://localhost:5175/admin-login`
   - Doctor login: `http://localhost:5175/doctor-login`
   - API health check: `http://localhost:4000`

## Useful commands

- Backend tests: `cd Backend; npm test`
- Web checks: `npm run lint` and `npm run build` inside `frontend` and `admin`
- Seed doctors: `cd Backend; npm run seed:doctors`

GitHub Actions runs backend tests plus both web lint/build pipelines on pushes and pull requests.

## Documentation

- [Architecture and state machine](docs/ARCHITECTURE.md)
- [API overview](docs/API.md)

## Security notes

Never commit `.env` files, exported credentials, or payment/email secrets. Use test-mode Razorpay credentials locally. JWTs are held in role-specific `HttpOnly` cookies, allowed origins are explicit, image uploads are decoded before use and temporary files are deleted, and production TLS should terminate at the hosting platform or reverse proxy.
