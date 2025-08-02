export const verifyOrderOwnership = async (req, res, next) => {
    try {
        const { orderId } = req.params;
        const companyId = req.user.companyId;
        
        const order = await Order.findById(orderId)
            .populate({
                path: 'productId',
                select: 'companyID'
            });
        
        if (!order) {
            return res.status(404).json({ 
                success: false, 
                message: 'Order not found' 
            });
        }
        
        if (order.productId.companyID.toString() !== companyId.toString()) {
            return res.status(403).json({ 
                success: false, 
                message: 'Not authorized for this order' 
            });
        }
        
        req.order = order;
        next();
        
    } catch (error) {
        return res.status(500).json({ 
            success: false,
            message: 'Ownership verification failed',
            error: error.message 
        });
    }
};