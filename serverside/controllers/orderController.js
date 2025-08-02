import Order from '../models/order.model.js';
import User from '../models/user.model.js';
import Product from '../models/product.model.js';
import Company from '../models/company.model.js';
import { v4 as uuidv4 } from 'uuid';

export const createOrder = async (req, res) => {
    try {
        const userId = req.user.id;
        const {
            productId,
            farmerId,
            productName,
            productImage,
            priceAtOrder,
            quantity,
            totalAmount,
            paymentMethod,
            paymentId,
            deliveryAddress,
            expectedDeliveryDate
        } = req.body;

        // Validate required fields
        const requiredFields = {
            productId,
            farmerId,
            productName,
            priceAtOrder,
            quantity,
            totalAmount,
            paymentMethod,
            deliveryAddress
        };

        const missingFields = Object.entries(requiredFields)
            .filter(([_, value]) => !value)
            .map(([field]) => field);

        if (missingFields.length > 0) {
            return res.status(400).json({ 
                success: false, 
                message: `Missing required fields: ${missingFields.join(', ')}` 
            });
        }

        // Validate quantity
        if (quantity <= 0) {
            return res.status(400).json({
                success: false,
                message: "Quantity must be greater than 0"
            });
        }

        // Verify references exist
        const [user, product, farmer] = await Promise.all([
            User.findById(userId),
            Product.findById(productId),
            Company.findById(farmerId)
        ]);

        const notFound = [];
        if (!user) notFound.push('User');
        if (!product) notFound.push('Product');
        if (!farmer) notFound.push('Farmer/Company');

        if (notFound.length > 0) {
            return res.status(404).json({
                success: false,
                message: `${notFound.join(', ')} not found`
            });
        }

        // Check product availability
        if (product.quantity < quantity) {
            return res.status(400).json({
                success: false,
                message: `Insufficient product quantity. Only ${product.quantity} available`
            });
        }

        // Create order
        const orderData = {
            userId,
            productId,
            farmerId,
            productName,
            productImage: productImage || product.thumbnail || '',
            priceAtOrder,
            quantity,
            totalAmount,
            paymentMethod,
            paymentId: paymentId || `pay_${uuidv4()}`,
            orderId: `ord_${uuidv4()}`,
            deliveryAddress,
            expectedDeliveryDate: expectedDeliveryDate || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
            status: 'Pending',
            orderDate: new Date()
        };

        const newOrder = new Order(orderData);
        const savedOrder = await newOrder.save();

        // Update product quantity in a transaction-safe way
        await Product.findByIdAndUpdate(
            productId,
            { $inc: { quantity: -quantity } },
            { new: true }
        );

        return res.status(201).json({
            success: true,
            message: "Order created successfully",
            order: savedOrder
        });

    } catch (error) {
        console.error("Order creation error:", error);
        
        if (error.name === 'ValidationError') {
            const errors = Object.values(error.errors).map(err => err.message);
            return res.status(400).json({
                success: false,
                message: "Validation failed",
                errors
            });
        }

        if (error.code === 11000) {
            return res.status(400).json({
                success: false,
                message: "Duplicate order detected"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Internal server error",
            error: error.message
        });
    }
};




export const updateOrderStatus = async (req, res) => {
    try {
        const { orderId } = req.params;
        const { status } = req.body;

        // Validate status
        const validStatuses = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`
            });
        }

        // Check for valid transitions (optional business logic)
        const order = await Order.findById(orderId);
        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        // Example: Prevent changing from Delivered to other statuses
        if (order.status === 'Delivered' && status !== 'Delivered') {
            return res.status(400).json({
                success: false,
                message: 'Cannot change status from Delivered'
            });
        }

        const updatedOrder = await Order.findByIdAndUpdate(
            orderId,
            { 
                status,
                ...(status === 'Delivered' && { deliveredAt: new Date() }) // Set deliveredAt if status is Delivered
            },
            { new: true, runValidators: true }
        );

        return res.json({
            success: true,
            message: 'Order status updated',
            order: updatedOrder
        });

    } catch (error) {
        console.error('Error updating order status:', error);
        
        if (error.name === 'ValidationError') {
            return res.status(400).json({
                success: false,
                message: "Validation failed",
                errors: error.errors
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};
