// serverside/models/user.model.js
import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    phone: { type: String, required: true, match: /^[0-9]{10}$/ },
    email: { type: String, required: true, unique: true, lowercase: true, match: /.+\@.+\..+/ },
    password: { type: String, required: true },
    role: { type: String, enum: ['farmer', 'buyer', 'admin'], default: 'buyer' },
    profileImage: String,
    isVerified: { type: Boolean, default: false },
    // addresses: [{
    //     type: mongoose.Schema.Types.ObjectId,
    //     ref: 'userAddress',
    //     validate: {
    //         validator: async function (addressIds) {
    //             // Verify all addresses exist and belong to this user
    //             const addresses = await mongoose.model('userAddress')
    //                 .find({ _id: { $in: addressIds }, userID: this._id });
    //             return addresses.length === addressIds.length;
    //         },
    //         message: 'One or more addresses do not exist or belong to another user'
    //     }
    // }],
    createdAt: { type: Date, default: Date.now },
    companyId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'companyDetails'
    },
});

export default mongoose.models.users || mongoose.model('users', userSchema);