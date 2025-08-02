import userSchema from '../models/user.model.js';
import productSchema from '../models/product.model.js';
import sellerSchema from '../models/company.model.js';
import addressSchema from '../models/address.model.js';
import orderSchema from '../models/order.model.js';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';


// GET All Users (Admin use only)
export async function get(req, res) {
  try {
    const data = await userSchema.find({});
    res.send({ data });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
}


// ADD USER (Register)
export async function add(req, res) {
  try {
    console.log("✅ Received registration request:", req.body);
    const { name, phone, role, email, password, confirmpassword } = req.body;

    if (!name || !phone || !role || !email || !password || !confirmpassword) {
      return res.status(400).json({ msg: "All fields are required" });
    }

    if (!/^\d{10}$/.test(phone)) {
      return res.status(400).json({ message: "Phone number must be exactly 10 digits." });
    }

    if (password.length < 6) {
      return res.status(400).json({ msg: "Password must be at least 6 characters" });
    }

    if (password !== confirmpassword) {
      return res.status(400).json({ msg: "Passwords do not match" });
    }

    const validRoles = ['farmer', 'buyer', 'admin'];
    if (!validRoles.includes(role)) {
      return res.status(400).json({ msg: "Invalid role selected" });
    }

    const existing = await userSchema.findOne({ email });
    if (existing) {
      return res.status(400).json({ msg: "Email already registered" });
    }

    const hspwd = await bcrypt.hash(password, 10);

    const newUser = await userSchema.create({
      name: name.trim().toUpperCase(),
      phone,
      email: email.trim().toLowerCase(),
      role,
      password: hspwd,
      profileImage: "https://yourapp.com/default-avatar.png"
    });

    const token = jwt.sign(
      { id: newUser._id, email: newUser.email, role: newUser.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    return res.status(201).json({
      success: true,
      msg: "Registration Successful",
      token,
      user: {
        id: newUser._id.toString(),
        name: newUser.name,
        email: newUser.email,
        role: newUser.role
      }
    });

  } catch (error) {
    console.error("Registration error:", error);
    return res.status(500).json({ msg: "Server error during registration" });
  }
}


// LOGIN
export async function login(req, res) {
  try {
    const { email, password } = req.body;
    console.log("🔐 Received login request:", req.body);

    if (!email || !password) {
      return res.status(400).json({ msg: "Email and password are required" });
    }

    const user = await userSchema.findOne({ email: email.trim().toLowerCase() });
    if (!user) {
      return res.status(401).json({ msg: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    console.log("🧪 Password match:", isMatch);

    if (!isMatch) {
      return res.status(401).json({ msg: "Invalid email or password" });
    }

    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role, companyID: user.companyID },
      process.env.JWT_SECRET,
      { expiresIn: "24h" }
    );

    res.status(200).json({
      msg: "Login successful",
      token,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ msg: "Server error during login" });
  }
}


// FORGOT PASSWORD
export async function forgotPassword(req, res) {
  try {
    const { email, newPassword } = req.body;

    if (!email || !newPassword) {
      return res.status(400).json({ msg: 'Email and new password are required' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ msg: 'Password must be at least 6 characters' });
    }

    const user = await userSchema.findOne({ email });
    if (!user) {
      return res.status(404).json({ msg: 'User not found' });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    await user.save();

    res.status(200).json({ msg: 'Password updated successfully' });
  } catch (error) {
    console.error('Password reset error:', error);
    res.status(500).json({ msg: 'Server error during password reset' });
  }
}


// ADD PRODUCT
export async function addProduct(req, res) {
  try {
    console.log("Add Product Request Body:", req.body);
    console.log("Authenticated User (req.user):", req.user); // Check if req.user is populated

    const { name, category, price, description, quantity, unit, thumbnail, images } = req.body;

    if (!name || !price || !category || !quantity) {
      console.log("Missing required fields for product.");
      return res.status(400).json({ message: "Missing required fields: name, price, category, quantity." });
    }

    const farmerId = req.user.id;
    console.log(`👤 Authenticated Farmer ID: ${farmerId}`);
    const company = await sellerSchema.findOne({ farmerID: farmerId }); // Changed CompanyDetails to sellerSchema
    console.log("Found Company:", company); // Check if company is found and what its _id is

    if (!company) {
      console.log("Company details not found for farmer:", farmerId);
      return res.status(404).json({ message: "Company profile not found for the authenticated farmer. Please set up your company profile." });
    }
    const product = await productSchema.create({ // Using productSchema (correct)
      companyID: company._id, // This is what we're sending to the schema
      name: name.toUpperCase(),
      category,
      price,
      description: description ? description.toUpperCase() : '',
      quantity,
      unit,
      thumbnail,
      images,
    });

    console.log("Product created successfully:", product);
    return res.status(201).json({ message: "Product Added Successfully", product });
  } catch (error) {
    console.error("Error adding product:", error); // Log the full error object, not just error.message
    return res.status(500).json({ message: "Server error while adding product. Please try again later." });
  }
}


// GET PRODUCTS for the authenticated farmer's company
export async function getProducts(req, res) {
  try {
    const farmerId = req.user.id;
    const company = await sellerSchema.findOne({ farmerID: farmerId });
    if (!company) {
      return res.status(404).json({ msg: "Company details not found for this farmer." });
    }
    const products = await productSchema.find({ companyID: company._id });
    res.status(200).json({
      msg: products.length > 0 ? "Products fetched successfully!" : "No products yet for your company.",
      products
    });
  } catch (error) {
    console.error("Error fetching products for company:", error);
    res.status(500).json({
      msg: "Failed to fetch products. Please try again later.",
      error: error.message,
    });
  }
}

//GET ALL PRODUCTS
export async function getAllProducts(req, res) {
  try {
    // Find all products and populate the company information
    const products = await productSchema.find({})
      .populate('companyID', 'isBanned'); // Assuming companyID references sellerSchema and has isBanned field

    // Filter out products from banned companies
    const validProducts = products.filter(product => 
      product.companyID && !product.companyID.isBanned
    );

    if (!validProducts || validProducts.length === 0) {
      return res.status(404).send({ msg: "No products found from active companies." });
    }

    res.status(200).send({ 
      msg: "Products fetched successfully!", 
      products: validProducts 
    });
  } catch (error) {
    console.error("Error fetching all products:", error);
    res.status(500).send({
      msg: "Failed to fetch products. Please try again later.",
      error: error.message,
    });
  }
}


// GET ALL OTHER PRODUCTS (products from companies NOT associated with the current farmer)
export async function getAllOtherProducts(req, res) {
  
  try {
    const farmerID = req.user.id;
    // console.log(farmerId);
    
    const company = await sellerSchema.findOne({ farmerID })
    console.log(company);
    ;

    

    if (!company) {
      return res.status(200).send({ 
        msg: "No products found from other companies (your company profile not found).", 
        products: [] 
      });
    }
    console.log(company._id);
    
    // Find products from other companies and populate company info
    const products = await productSchema.find({
      companyID: { $ne: company._id },
    }).populate('companyID', 'isBanned');

    // Filter out products from banned companies
    const validProducts = products.filter(product => 
      product.companyID && !product.companyID.isBanned
    );

    return res.status(200).send({
      msg: validProducts.length === 0 ? 
        "No other products found from active companies." : 
        "Products from other active companies fetched successfully!",
      products: validProducts,
    });
  } catch (error) {
    console.error("Error fetching other products:", error);
    res.status(500).send({
      msg: "Failed to fetch other products. Please try again later.",
      error: error.message,
    });
  }
}


//GET PRODUCT BY ID
export async function getProductById(req, res) {
  try {
    const { id } = req.params;
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ message: "Invalid product ID format" });
    }
    const product = await productSchema.findById(id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    return res.status(200).json(product);
  } catch (error) {
    console.error("Error fetching product by ID:", error.message);
    return res.status(500).json({ message: "Server error while fetching product" });
  }
}


//GET PRODUCT BY CATEGORY
export async function getProductsByCategory(req, res) {
  try {
    const category = req.params.category;
    const farmerId = req.user.id;
    const company = await sellerSchema.findOne({ farmerID: farmerId }); // Changed CompanyDetails to sellerSchema

    if (!company) {
      return res.status(404).json({ msg: "Company details not found for this farmer." });
    }
    const products = await productSchema.find({ companyID: company._id, category }); // Changed to companyID

    if (!products || products.length === 0) {
      return res.status(404).send({ msg: `No products found in the '${category}' category for your company.` });
    }
    res.status(200).send({ msg: "Products fetched successfully!", products });
  } catch (error) {
    console.error("Error fetching products by category:", error);
    res
      .status(500)
      .send({
        msg: "Failed to fetch products. Please try again later.",
        error: error.message,
      });
  }
}


// GET PRODUCT (single product by ID with authorization check)
export async function getProduct(req, res) {
  try {
    const { id } = req.params;
    const farmerId = req.user.id;
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ message: "Invalid product ID format" });
    }
    const company = await sellerSchema.findOne({ farmerID: farmerId });
    if (!company) {
      return res.status(404).json({
        message: "Company not found for this farmer. Cannot access product."
      });
    }
    const product = await productSchema.findOne({
      _id: id,
      companyID: company._id
    });

    if (!product) {
      return res.status(404).json({
        message: "Product not found or you are not authorized to access this product"
      });
    }

    return res.status(200).json(product);

  } catch (error) {
    console.error("Error fetching product:", error);
    return res.status(500).json({
      message: "Server error while fetching product",
      error: error.message
    });
  }
}


// UPDATE PRODUCT
export async function updateProduct(req, res) {
  try {
    const { id } = req.params;
    const farmerId = req.user.id;
    const updates = req.body;
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ message: "Invalid product ID format" });
    }
    const company = await sellerSchema.findOne({ farmerID: farmerId });
    if (!company) {
      return res.status(404).json({
        message: "Company not found for this farmer. Cannot update product."
      });
    }
    const updateData = {
      ...updates,
      ...(updates.images && { images: Array.isArray(updates.images) ? updates.images : [updates.images] })
    };
    const updatedProduct = await productSchema.findOneAndUpdate(
      {
        _id: id,
        companyID: company._id
      },
      updateData,
      { new: true, runValidators: true }
    );
    if (!updatedProduct) {
      return res.status(404).json({
        message: "Product not found or you are not authorized to update this product"
      });
    }
    return res.status(200).json({
      message: "Product updated successfully",
      product: updatedProduct
    });
  } catch (error) {
    console.error("Error updating product:", error);
    return res.status(500).json({
      message: "Server error while updating product"
    });
  }
}


// DELETE PRODUCT for the authenticated farmer's company
export async function deleteProduct(req, res) {
  try {
    const farmerId = req.user.id;
    const productId = req.params.id;
    const company = await sellerSchema.findOne({ farmerID: farmerId });
    if (!company) {
      return res.status(404).json({ msg: "Company details not found for this farmer. Cannot authorize product deletion." });
    }
    const product = await productSchema.findOne({ _id: productId, companyID: company._id });
    if (!product) {
      return res.status(404).json({ msg: "Product not found or you are not authorized to delete this product." });
    }
    await productSchema.deleteOne({ _id: productId });
    res.status(200).json({ msg: "Product deleted successfully." });
  } catch (error) {
    console.error("Error deleting product:", error);
    res.status(500).json({
      msg: "Failed to delete product. Please try again later.",
      error: error.message,
    });
  }
}


//ADD COMPANY (This function was already using sellerSchema, no change needed)
export async function addCompany(req, res) {
  try {
    const { companyName, place, pincode, district, state, country } = req.body;
    const company = await sellerSchema.create({
      farmerID: req.user.id,
      companyName: companyName.toUpperCase(),
      place: place.toUpperCase(),
      pincode: pincode.toUpperCase(),
      district: district.toUpperCase(),
      state: state.toUpperCase(),
      country: country.toUpperCase(),
    });
    return res
      .status(201)
      .json({ message: "Company added successfully!", company: company });
  } catch (error) {
    console.error("Error adding company:", error);
    return res
      .status(500)
      .json({ message: "Server error while adding company." });
  }
}


// GET COMPANY (This function was already using sellerSchema, no change needed)
export async function getCompany(req, res) {
  try {
    const company = await sellerSchema.findOne({ farmerID: req.user.id });
    if (!company) return res.status(404).json({ message: "Company not found" });
    res.status(200).json({ company });
  } catch (error) {
    console.error("Error fetching company:", error);
    res.status(500).json({ message: "Server error fetching company" });
  }
}


//EDIT COMPANY (This function was already using sellerSchema, no change needed)
export async function editCompany(req, res) {
  try {
    const { companyName, place, pincode, district, state, country, farmerID } = req.body;
    if (!companyName || !place || !pincode || !district || !state || !country) {
      return res.status(400).json({ message: "All fields are required" });
    }
    const updatedCompany = await sellerSchema.findOneAndUpdate(
      { farmerID: req.user.id },
      {
        companyName: companyName.toUpperCase(),
        place: place.toUpperCase(),
        pincode: pincode.toUpperCase(),
        district: district.toUpperCase(),
        state: state.toUpperCase(),
        country: country.toUpperCase(),
      },
      { new: true }
    );
    if (!updatedCompany) {
      return res.status(404).json({ message: "Company not found" });
    }
    return res.status(200).json({
      message: "Company updated successfully!",
      company: updatedCompany
    });
  } catch (error) {
    console.error("Error updating company:", error);
    return res.status(500).json({
      message: "Server error while updating company.",
      error: error.message
    });
  }
}


//FETCHING DATA FOR PROFILE PAGE
export const getUserData = async (req, res) => {
  try {
    console.log('Fetching user data for ID:', req.user.id);
    const user = await userSchema.findById(req.user.id);
    if (!user) {
      console.log('User not found for ID:', req.user.id);
      return res.status(404).json({ message: 'User not found' });
    }
    console.log('User found:', user);
    res.status(200).json({
      usr: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        profileImage: user.profileImage,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    console.error('Error in getUserData:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};


//UPDATE THE PROFILE
export async function updateUserData(req, res) {
  try {
    const { name, email, phone, role } = req.body;
    console.log("Updating profile for user ID:", req.user.id);
    const updatedData = await userSchema.updateOne(
      { _id: req.user.id },
      { $set: { name, email, phone, role } }
    );
    res.status(200).send({ msg: "Data updated successfully!", data: updatedData });
  } catch (error) {
    console.error(error);
    res.status(500).send({ msg: "Failed to update data. Please try again." });
  }
}


// ADD ADDRESS
export async function addAddress(req, res) {
  try {
    const userId = req.user.id; // Get user ID from authenticated token
    // console.log('user from',userId);
    
    const { name, phonenumber, housename, city, pincode, district, state, country, type } = req.body;
    // console.log(req.body);
    
    const requiredFields = ['name', 'phonenumber', 'housename', 'city', 'pincode', 'district', 'country'];
    const missingFields = requiredFields.filter(field => !req.body[field]);
    console.log(missingFields);
    

    if (missingFields.length > 0) {
      return res.status(400).json({
        success: false,
        msg: "All address fields are required.",
        missingFields
      });
    }

    if (!/^\d{10}$/.test(phonenumber)) {
      return res.status(400).json({
        success: false,
        msg: "Phone number must be 10 digits.",
      });
    }
    if (!/^\d{6}$/.test(pincode)) {
      return res.status(400).json({
        success: false,
        msg: "Pincode must be exactly 6 digits.",
      });
    }
    const validTypes = ['Home', 'Work'];
    // console.log('home');
    
    if (type && !validTypes.includes(type)) {
      return res.status(400).json({
        success: false,
        msg: "Type must be either 'Home' or 'Work'.",
      });
    }

    // 1. Create the new address document
    const newAddress = await addressSchema.create({
      userID: userId, // CRITICAL: Link the address to the user's ID
      name: name.trim().toUpperCase(),
      phonenumber,
      housename: housename.trim().toUpperCase(),
      city: city.trim().toUpperCase(),
      pincode,
      district: district.trim().toUpperCase(),
      state: state?.trim().toUpperCase(), // Handle state being optional or undefined
      country: country.trim().toUpperCase(),
      type: type,
    });
    // console.log(newAddress);
    
    // 2. Find the user and add the new address's _id to their 'addresses' array
    const user = await userSchema.findById(userId);
    // console.log(userId);
    
    if (!user) {
      console.error(`addAddress: User with ID ${userId} not found after token authentication. This should not happen.`);
      // You might want to delete the newly created address here to clean up if the user is truly not found.
      // await addressSchema.findByIdAndDelete(newAddress._id);
      return res.status(404).json({ success: false, msg: "User not found to link address." });
    }

    // Add the new address ID to the user's addresses array if it's not already there
    if (!user.addresses.includes(newAddress._id)) {
      user.addresses.push(newAddress._id);
      await user.save(); // Save the updated user document
      console.log(`addAddress: New address ID ${newAddress._id} added to user ${userId}'s addresses array.`);
    } else {
      console.warn(`addAddress: Address ID ${newAddress._id} already exists in user ${userId}'s addresses array. Skipping push.`);
    }

    return res.status(201).json({
      success: true,
      msg: "Address added successfully and linked to your account!",
      data: newAddress,
    });

  } catch (error) {
    console.error("Error adding address:", error);
    return res.status(500).json({
      success: false,
      msg: "Failed to add address due to server error.",
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}


// GET ADDRESSES
export async function getAddresses(req, res) {
  try {
    const addresses = await addressSchema.find({ userID: req.user.id })
      .select('-__v -createdAt -updatedAt')
      .lean();

    return res.status(200).json({
      success: true,
      msg: addresses.length ? "Addresses fetched successfully!" : "No addresses found.",
      count: addresses.length,
      data: addresses,
    });
  } catch (error) {
    console.error("Error fetching addresses:", error);
    return res.status(500).json({
      success: false,
      msg: "Failed to fetch addresses due to server error.",
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}


//EDIT ADDRESS
export async function editAddress(req, res) {
  try {
    const { id } = req.params;
    const { name, phonenumber, housename, city, pincode, district, state, country, type } = req.body;
    if (!id) {
      return res.status(400).json({
        success: false,
        msg: "Address ID is required for editing."
      });
    }
    const updateFields = {};
    if (name) updateFields.name = name.trim().toUpperCase();
    if (phonenumber) updateFields.phonenumber = phonenumber;
    if (housename) updateFields.housename = housename.trim().toUpperCase();
    if (city) updateFields.city = city.trim().toUpperCase();
    if (pincode) updateFields.pincode = pincode;
    if (district) updateFields.district = district.trim().toUpperCase();
    if (state) updateFields.state = state.trim().toUpperCase();
    if (country) updateFields.country = country.trim().toUpperCase();
    if (type) updateFields.type = type;

    if (phonenumber && !/^\d{10}$/.test(phonenumber)) {
      return res.status(400).json({
        success: false,
        msg: "Phone number must be 10 digits if provided."
      });
    }
    if (pincode && !/^\d{6}$/.test(pincode)) {
      return res.status(400).json({
        success: false,
        msg: "Pincode must be exactly 6 digits if provided."
      });
    }
    const validTypes = ['Home', 'Work'];
    if (type && !validTypes.includes(type)) {
      return res.status(400).json({
        success: false,
        msg: "Type must be either 'Home' or 'Work' if provided."
      });
    }

    const updatedAddress = await addressSchema.findOneAndUpdate(
      { _id: id, userID: req.user.id },
      { $set: updateFields },
      { new: true, runValidators: true }
    );

    if (!updatedAddress) {
      return res.status(404).json({
        success: false,
        msg: "Address not found or you are not authorized to edit this address."
      });
    }

    return res.status(200).json({
      success: true,
      msg: "Address updated successfully!",
      data: updatedAddress,
    });
  } catch (error) {
    console.error("Error editing address:", error);
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        msg: "Invalid address ID format.",
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
    return res.status(500).json({
      success: false,
      msg: "Failed to edit address due to server error.",
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}


// DELETE ADDRESS
export async function deleteAddress(req, res) {
  try {
    const { id } = req.params; // Get the address ID from the URL parameter

    if (!id) {
      return res.status(400).json({
        success: false,
        msg: "Address ID is required for deletion."
      });
    }

    // Find and delete the address, ensuring it belongs to the authenticated user
    const deletedAddress = await addressSchema.findOneAndDelete({
      _id: id,
      userID: req.user.id // Crucially, ensure the user owns this address
    });

    if (!deletedAddress) {
      // If no address was found or it didn't belong to the user
      return res.status(404).json({
        success: false,
        msg: "Address not found or you are not authorized to delete this address."
      });
    }

    // Optional: After deleting the address, you might want to remove its ObjectId
    // from the user's 'addresses' array if it's still there.
    // This isn't strictly necessary if your 'populate' already relies on existing Address documents,
    // but it's good for data consistency.
    // Uncomment and use if your userSchema has an 'addresses' array:

    const user = await userSchema.findById(req.user.id);
    if (user && user.addresses) {
      user.addresses = user.addresses.filter(addrId => addrId.toString() !== id);
      await user.save();
    }

    return res.status(200).json({
      success: true,
      msg: "Address deleted successfully!",
      data: deletedAddress,
    });

  } catch (error) {
    console.error("Error deleting address:", error);
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        msg: "Invalid address ID format.",
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
    return res.status(500).json({
      success: false,
      msg: "Failed to delete address due to server error.",
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}


//PAYMENT
export async function processPayment(req, res) {
  try {
    console.log("Process Payment Request Body:", req.body);
    const {
      paymentMethod,
      paymentAmount,
      orderId,
      billingAddressId,
      productId,
      quantityPurchased,
      cardNumber, cardExpiry, cardCVC, // For credit card
      upiId // For UPI
    } = req.body;

    if (!req.user || !req.user.id) {
      console.error("Authentication failed: User ID not found in token.");
      return res.status(401).json({ message: "Unauthorized: User not authenticated." });
    }
    const userId = req.user.id;

    // Validate required fields
    const requiredFields = ['productId', 'quantityPurchased', 'paymentMethod', 'paymentAmount', 'orderId', 'billingAddressId'];
    const missingFields = requiredFields.filter(field => !req.body[field]);
    if (missingFields.length > 0) {
      console.error("Missing required fields:", missingFields);
      return res.status(400).json({
        message: "Missing required payment or order details.",
        missingFields
      });
    }

    // Mock payment processing
    const mockPaymentStatus = 'success';
    const mockPaymentGatewayId = `PG_${Date.now()}_${Math.random().toString(36).substring(7)}`;
    if (mockPaymentStatus !== 'success') {
      return res.status(400).json({ msg: "Payment failed at gateway." });
    }

    // Verify product and stock
    const product = await productSchema.findById(productId);
    if (!product) {
      console.error(`Product not found for ID: ${productId}`);
      return res.status(404).json({ message: "Product not found for order creation." });
    }

    if (typeof product.quantity !== 'number' || product.quantity < quantityPurchased) {
      console.error(`Insufficient stock for ${product.name}. Available: ${product.quantity}, Requested: ${quantityPurchased}`);
      return res.status(400).json({
        message: "Not enough stock available for this product.",
        availableQuantity: product.quantity
      });
    }

    // Verify seller company
    if (!product.companyID) {
      console.error(`Product ${product.name} has no associated companyID.`);
      return res.status(404).json({ message: "Product is not associated with a seller company." });
    }

    const sellerCompany = await sellerSchema.findById(product.companyID);
    if (!sellerCompany) {
      console.error(`Seller company not found for companyID: ${product.companyID}`);
      return res.status(404).json({ message: "Seller company not found for product." });
    }

    if (!sellerCompany.farmerID) {
      console.error(`Seller company has no associated farmerID.`);
      return res.status(500).json({ message: "Seller company data incomplete." });
    }
    const sellerId = sellerCompany.farmerID;

    // Get user with populated addresses
    const user = await userSchema.findById(userId).populate({
      path: 'addresses',
      model: 'userAddress'
    });

    if (!user) {
      console.error(`User not found for ID: ${userId}`);
      return res.status(404).json({ message: "User not found." });
    }

    // Find the selected address
    const selectedAddress = user.addresses.find(addr =>
      addr._id.toString() === billingAddressId.toString()
    );

    if (!selectedAddress) {
      console.error(`Address not found for ID: ${billingAddressId}`);
      const availableAddresses = user.addresses.map(addr => addr._id.toString());
      return res.status(404).json({
        message: "Delivery address not found.",
        availableAddresses
      });
    }

    // Update product quantity
    product.quantity -= quantityPurchased;
    await product.save();
    console.log(`Stock updated for ${product.name}. New quantity: ${product.quantity}`);

    // Create order
    const newOrder = await orderSchema.create({
      userId: userId,
      productId: productId,
      sellerId: sellerId,
      productName: product.name,
      productImage: product.thumbnail || (product.images?.[0]) || 'https://placehold.co/100x100/A0A0A0/FFFFFF?text=No+Image',
      priceAtOrder: product.price,
      quantity: quantityPurchased,
      totalAmount: paymentAmount,
      paymentMethod: paymentMethod,
      paymentId: mockPaymentGatewayId,
      orderId: orderId,
      deliveryAddress: {
        name: selectedAddress.name,
        phonenumber: selectedAddress.phonenumber,
        housename: selectedAddress.housename,
        district: selectedAddress.district,
        city: selectedAddress.city,
        state: selectedAddress.state,
        pincode: selectedAddress.pincode,
        country: selectedAddress.country,
      },
      status: 'Pending',
      orderDate: new Date(),
      expectedDeliveryDate: new Date(Date.now() + (7 * 24 * 60 * 60 * 1000)) // 7 days from now
    });

    console.log("Order created successfully:", newOrder);

    return res.status(200).json({
      success: true,
      message: "Payment processed and order created successfully",
      data: {
        paymentId: mockPaymentGatewayId,
        orderId: newOrder.orderId,
        status: newOrder.status,
        orderDetails: {
          productName: newOrder.productName,
          quantity: newOrder.quantity,
          totalAmount: newOrder.totalAmount,
          expectedDeliveryDate: newOrder.expectedDeliveryDate
        }
      }
    });

  } catch (error) {
    console.error("Error processing payment:", error);
    return res.status(500).json({
      success: false,
      message: "Server error during payment processing. Please try again later.",
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}


//DECREASE PRODUCT QUANTITY
export async function decreaseProductQuantity(req, res) {
  try {
    const { id } = req.params; // Get product ID from URL parameters (using 'id' as per your route convention)
    const { quantityPurchased } = req.body; // Get purchased quantity from request body

    console.log(`Attempting to decrease quantity for product ID: ${id}`);
    console.log(`Quantity to decrease: ${quantityPurchased}`);

    if (!quantityPurchased || typeof quantityPurchased !== 'number' || quantityPurchased <= 0) {
      console.log("Invalid quantity purchased provided.");
      return res.status(400).json({ message: "Invalid quantity purchased. Must be a positive number." });
    }

    const updatedProduct = await productSchema.findOneAndUpdate(
      { _id: id, quantity: { $gte: quantityPurchased } },
      { $inc: { quantity: -quantityPurchased } },
      { new: true }
    );

    if (!updatedProduct) {
      const productCheck = await productSchema.findById(id);
      if (!productCheck) {
        console.log(`Product with ID ${id} not found.`);
        return res.status(404).json({ message: "Product not found." });
      } else {
        console.log(`Insufficient stock for product ID ${id}. Available: ${productCheck.quantity}, Requested: ${quantityPurchased}`);
        return res.status(400).json({ message: `Insufficient stock. Only ${productCheck.quantity} units available.` });
      }
    }

    console.log(`✅ Product quantity updated for ${updatedProduct.name}. New quantity: ${updatedProduct.quantity}`);
    return res.status(200).json({
      message: "Product quantity decreased successfully.",
      newQuantity: updatedProduct.quantity,
      product: updatedProduct
    });

  } catch (error) {
    console.error("❌ Error decreasing product quantity:", error);
    return res.status(500).json({ message: "Server error while decreasing product quantity. Please try again later." });
  }
}

//GET ORDER PLACED BY THE LOGGED IN USER
export async function getMyOrders(req, res) {
  try {
    const userId = req.user.id;
    const orders = await orderSchema.find({ userId: userId })
      .populate('productId', 'name thumbnail images') // Populate product details if needed
      .sort({ orderDate: -1 }); // Latest orders first
    return res.status(200).json({ orders });
  } catch (error) {
    console.error("Error fetching user's orders:", error);
    return res.status(500).json({ message: "Server error fetching your orders." });
  }
}


// Get orders received by the logged-in seller
export async function getReceivedOrders(req, res) {
  try {
    console.log("[Debug] User ID from token:", req.user.id);

    // 1. Find the company linked to this user
    const company = await sellerSchema.findOne({ farmerID: req.user.id });
    if (!company) {
      console.error("[Error] No company found for user:", req.user.id);
      return res.status(404).json({
        success: false,
        error: "Company profile not found. Please complete your company registration."
      });
    }

    console.log("[Debug] Found company ID:", company._id);

    // 2. Find orders for this company
    const orders = await orderSchema.find({ farmerId: company._id })
      .populate('userId', 'name email phone')
      .populate('productId', 'name price thumbnail');

    if (!orders || orders.length === 0) {
      console.log("[Info] No orders found for company:", company._id);
      return res.json({ success: true, orders: [] }); // Return empty array instead of error
    }

    console.log("[Debug] Orders fetched successfully");
    return res.json({ success: true, orders });

  } catch (error) {
    console.error("[Critical Error] Failed to fetch orders:", error);
    return res.status(500).json({
      success: false,
      error: "Server error while fetching orders. Please try again later."
    });
  }
}


// Seller confirms product delivered
export const confirmOrderDelivered = async (req, res) => {
    try {
        const { orderId } = req.params;

        // 1. Debugging: Log incoming request
        console.log(`Marking order ${orderId} as delivered`);

        // 2. Find the order
        const order = await orderSchema.findById(orderId);
        
        if (!order) {
            console.log('Order not found');
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        // 3. Debugging: Log current order status
        console.log('Current order status:', order.status);

        // 4. Check if already delivered
        if (order.status === 'Delivered') {
            console.log('Order already delivered');
            return res.status(400).json({
                success: false,
                message: 'Order already marked as delivered'
            });
        }

        // 5. Update order status
        order.status = 'Delivered';
        order.deliveredAt = new Date();
        
        // 6. Debugging: Log before save
        console.log('Updating order to delivered');
        
        await order.save();

        // 7. Debugging: Log successful update
        console.log('Order marked as delivered successfully');
        
        return res.json({
            success: true,
            message: 'Order marked as delivered successfully',
            order
        });

    } catch (error) {
        // 8. Enhanced error logging
        console.error('Delivery confirmation error:', error);
        console.error('Error stack:', error.stack);
        console.error('Full error object:', JSON.stringify(error, null, 2));
        
        return res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};


// Function to automatically delete/archive old delivered orders
export async function cleanupDeliveredOrders() {
  try {
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000); // 1 hour ago
    const result = await orderSchema.deleteMany({
      status: 'Delivered',
      deliveredAt: { $lte: oneHourAgo } // Orders delivered more than an hour ago
    });
    console.log(`Cleaned up ${result.deletedCount} delivered orders.`);
    return result.deletedCount;
  } catch (error) {
    console.error("Error cleaning up delivered orders:", error);
    return 0;
  }
}


//ADDRESS VERIFY
export const verifyAddress = async (req, res) => {
  try {
    const address = await addressSchema.findOne({
      _id: req.params.addressId,
      userID: req.user.id
    });

    res.json({
      exists: !!address,
      address
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
