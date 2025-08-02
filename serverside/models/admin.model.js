import mongoose from "mongoose";

const adminSchema = new mongoose.Schema({
    name: { type: String, required: true },
    phone: { type: String, required: true, match: /^[0-9]{10}$/ },
    email: { type: String, required: true, unique: true, lowercase: true, match: /.+\@.+\..+/ },
    password: { type: String, required: true },
    role: { type: String, enum: ['admin'], },
    profileImage: String,
    createdAt: { type: Date, default: Date.now },
});

export default mongoose.models.admin || mongoose.model('admin', adminSchema);