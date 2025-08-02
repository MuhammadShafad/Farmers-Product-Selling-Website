import mongoose from 'mongoose';

const deliveryAddressSchema = new mongoose.Schema({
    name: { type: String, required: true },
    housename: { type: String, required: true },
    district: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    pincode: { type: String, required: true },
    country: { type: String, required: true },
    phonenumber: { type: String, required: true },
}, { _id: false });

const orderSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'users',
        required: true
    },
    productId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'products',
        required: true
    },
    farmerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'companyDetails',
        required: true
    },
    productName: { type: String, required: true },
    productImage: { type: String },
    priceAtOrder: { type: Number, required: true },
    quantity: { type: Number, required: true, min: 1 },
    totalAmount: { type: Number, required: true },
    paymentMethod: { type: String, required: true },
    paymentId: { type: String },
    orderId: { type: String, required: true, unique: true },
    deliveryAddress: { type: deliveryAddressSchema, required: true },
    orderDate: { type: Date, default: Date.now },
    expectedDeliveryDate: { 
        type: Date,
        default: () => new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    },
    status: {
        type: String,
        enum: ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'],
        default: 'Pending'
    },
    deliveredAt: { type: Date }
}, { timestamps: true });

export default mongoose.models.order || mongoose.model('order', orderSchema);