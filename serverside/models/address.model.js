import mongoose from "mongoose";

const addressSchema = new mongoose.Schema({
    userID: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'users',
        required: true,
    },
    name: { type: String, required: true },
    phonenumber: { type: String, required: true },
    housename: { type: String, required: true },
    district: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    pincode: { type: String, required: true },
    country: { type: String, required: true },
    type: { type: String, enum: ['Home', 'Work'], required: true },
}, { timestamps: true });

export default mongoose.models.userAddress || mongoose.model('userAddress', addressSchema);