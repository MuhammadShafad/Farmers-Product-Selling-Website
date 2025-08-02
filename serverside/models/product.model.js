import mongoose from 'mongoose'

const productSchema = new mongoose.Schema({
    companyID: { type: mongoose.Schema.Types.ObjectId, ref: 'companyDetails', required: true },
    name: { type: String },
    category: { type: String },
    price: { type: Number },
    description: { type: String },
    quantity: { type: Number }, //available quantity of product
    unit: { type: String },
    thumbnail: { type: String },
    images: { type: [String] }
}, { timestamps: true });

const Product = mongoose.model.products || mongoose.model('products', productSchema);
export default Product;