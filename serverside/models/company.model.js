import mongoose from "mongoose";

const sellerSchema = new mongoose.Schema({
    farmerID: { type: String, unique: true, required: true },
    companyName: { type: String },
    place: { type: String },
    pincode: { type: String },
    district: { type: String },
    state: { type: String },
    country: { type: String },
    isBanned: { type: Boolean, default: false },
    banStartDate: { type: Date },
    banEndDate: { type: Date },
    banMessage: { type: String },
})

const Company = mongoose.model('companyDetails', sellerSchema);
export default Company;