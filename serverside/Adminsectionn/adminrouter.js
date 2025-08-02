import * as ah from './adminhandler.js';
import { authenticateAdmin, requireAdminRole } from '../Middlewares/adminauth.js';
import express from 'express';

const router = express.Router();

// Public routes
router.post('/register', ah.adminregister);
router.post('/adminlogin', ah.adminlogin);
router.post('/companies/:companyId/ban', ah.bancompany);
router.post('/companies/:companyId/unban', ah.unbancompany);

// Protected read routes
router.get('/me', authenticateAdmin, ah.getAuthenticatedAdminDetails);
router.get('/users', ah.getalluserdetails);
router.get('/products',authenticateAdmin ,ah.getallproductdetails);
router.get('/companies',authenticateAdmin ,ah.getallcompanydetails);
router.get('/addresses', ah.getalluseraddresses);
router.get('/:id', ah.getadmindetails);

// Protected write routes (require admin role)
router.put('/:id', authenticateAdmin, ah.editadmindetails);
router.put('/users/:id', ah.edituserdetails);
router.put('/products/:id', ah.editproductdetails);
router.put('/companies/:id', ah.editcompanydetails);
router.put('/addresses/:id', ah.edituseraddress);


// In your admin routes file
router.delete('/users/:id', ah.deleteUser);
router.delete('/products/:id', authenticateAdmin, ah.deleteProduct);
router.delete('/companies/:id', authenticateAdmin, ah.deleteCompany);
router.delete('/addresses/:id', ah.deleteuseraddress);

export default router;