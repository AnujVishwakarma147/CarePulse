import express from 'express';

import { addDoctor, loginAdmin, logoutAdmin, allDoctors, appointmentsAdmin, appointmentCancel, adminDashboard, changeAvailability } from '../controllers/adminController.js';
import authAdmin from '../middlewares/authAdmin.js';
import upload from '../middlewares/multer.js';
import { authLimiter } from '../middlewares/rateLimiter.js';

const adminRouter = express.Router();

adminRouter.post('/add-doctor', authAdmin, upload.single('image'), addDoctor);
adminRouter.post('/login', authLimiter, loginAdmin);
adminRouter.post('/logout', logoutAdmin);
adminRouter.post('/all-doctors', authAdmin, allDoctors);
adminRouter.post('/change-availability', authAdmin, changeAvailability); // Yeh ab sahi controller use karega
adminRouter.get('/appointments', authAdmin, appointmentsAdmin);
adminRouter.post('/cancel-appointment', authAdmin, appointmentCancel);
adminRouter.get('/dashboard', authAdmin, adminDashboard);

export default adminRouter;
