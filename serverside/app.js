import dotenv from 'dotenv';
dotenv.config();
import express from 'express';
import router from './routes/router.js';
import uploadroutes from './routes/uploadroutes.js';
import adminrouter from './Adminsectionn/adminrouter.js';
import connect from './connection.js';
import cors from 'cors';
import path from 'path';
import cron from 'node-cron';
import { cleanupDeliveredOrders } from './controllers/requestHandler.js';


const app = express();
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));
app.use('/uploads', express.static(path.resolve('uploads')));
app.use(cors());

// Routes
app.use('/api', router);
app.use('/api', uploadroutes);
app.use('/api/admin', adminrouter);

connect().then(() => {
    app.listen(process.env.PORT, () => {
        console.log(`🚀 Server started at http://localhost:${process.env.PORT}`);
    });
}).catch((error) => {
    console.log(error);
});