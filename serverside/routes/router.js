import { Router } from "express";
import * as rh from '../controllers/requestHandler.js';
import * as oc from '../controllers/orderController.js';
import { authenticateToken, validatePaymentRequest, verifyAddressExists } from "../Middlewares/authmid.js";
import { verifyOrderOwnership } from "../Middlewares/orderOwnership.js";

const router = Router();

/* ---------- GET Routes ---------- */
router.get('/', authenticateToken, rh.get);
router.get('/getProducts', authenticateToken, rh.getProducts);
router.get('/getProductsByCategory/:category', authenticateToken, rh.getProductsByCategory);
router.get('/getAllProducts', rh.getAllProducts);
router.get('/getAllOtherProducts', authenticateToken, rh.getAllOtherProducts);
router.get('/getProductById/:id', authenticateToken, rh.getProductById);
router.get('/getCompany', authenticateToken, rh.getCompany);
router.get('/getAddresses', authenticateToken, rh.getAddresses);
router.get('/getUserData', authenticateToken, rh.getUserData);
router.get('/getProduct/:id', authenticateToken, rh.getProduct);
router.get('/myorders', authenticateToken, rh.getMyOrders);
router.get('/receivedorders', authenticateToken, rh.getReceivedOrders);
router.get('/verifyAddress/:addressId', authenticateToken, rh.verifyAddress);

/* ---------- POST Routes ---------- */
router.post('/addUser', rh.add);
router.post('/login', rh.login);
router.post('/addProduct', authenticateToken, rh.addProduct);
router.post('/addCompany', authenticateToken, rh.addCompany);
router.post('/addAddress', authenticateToken, rh.addAddress);
router.post('/processPayment', authenticateToken, verifyAddressExists, validatePaymentRequest, rh.processPayment);
router.post('/createOrder', authenticateToken, oc.createOrder);

/* ---------- PATCH Routes ---------- */
router.patch('/orders/:orderId/status', authenticateToken, oc.updateOrderStatus); // Status update route

/* ---------- DELETE Routes ---------- */
router.delete('/deleteProduct/:id', authenticateToken, rh.deleteProduct);
router.delete('/deleteAddress/:id', authenticateToken, rh.deleteAddress);

/* ---------- PUT Routes ---------- */
router.put('/forgotPassword', rh.forgotPassword);
router.put('/updateUserData', authenticateToken, rh.updateUserData);
router.put('/editCompany', authenticateToken, rh.editCompany);
router.put('/updateProduct/:id', authenticateToken, rh.updateProduct);
router.put('/editAddress/:id', authenticateToken, rh.editAddress);
router.put('/decreaseProductQuantity/:id', authenticateToken, rh.decreaseProductQuantity);
router.put('/confirmOrderDelivered/:orderId', authenticateToken, rh.confirmOrderDelivered);

export default router;