import mongoose from 'mongoose';
import adminSchema from '../models/admin.model.js';
import userSchema from '../models/user.model.js';
import productSchema from '../models/product.model.js';
import sellerSchema from '../models/company.model.js';
import addressSchema from '../models/address.model.js'
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';


export async function getAuthenticatedAdminDetails(req, res) {
    try {
        // The authenticateAdmin middleware should have attached the admin's ID to req.admin.id (or req.user.id)
        // If your authenticateAdmin middleware puts the full admin object, you can use req.admin directly.
        if (!req.admin || !req.admin.id) {
            return res.status(401).json({
                success: false,
                message: 'Unauthorized: Admin ID not found in token.'
            });
        }

        const admin = await adminSchema.findById(req.admin.id).select('-password'); // Exclude password

        if (!admin) {
            return res.status(404).json({
                success: false,
                message: 'Admin not found.'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Authenticated admin details retrieved successfully.',
            admin: admin
        });

    } catch (error) {
        console.error('Error fetching authenticated admin details:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error while fetching authenticated admin details.',
            error: error.message
        });
    }
}


export async function adminregister(req, res) {
    try {
        const { name, phone, email, password } = req.body;

        // Validation
        if (!name || !phone || !email || !password) {
            return res.status(400).json({
                success: false,
                code: 'MISSING_FIELDS',
                message: 'All fields are required'
            });
        }

        // Check existing admin
        const existingAdmin = await adminSchema.findOne({ email: email.toLowerCase() });
        if (existingAdmin) {
            return res.status(409).json({
                success: false,
                code: 'ADMIN_EXISTS',
                message: 'Admin already exists'
            });
        }

        // Create new admin
        const hashedPassword = await bcrypt.hash(password, 10);
        const newAdmin = new adminSchema({
            name,
            phone,
            email: email.toLowerCase(),
            password: hashedPassword,
            role: 'admin'
        });

        await newAdmin.save();

        // Generate token
        const token = jwt.sign(
            { id: newAdmin._id, role: newAdmin.role },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        return res.status(201).json({
            success: true,
            message: 'Admin registered successfully',
            data: {
                id: newAdmin._id,
                name: newAdmin.name,
                email: newAdmin.email,
                role: newAdmin.role
            },
            token
        });

    } catch (error) {
        console.error('Registration error:', error);
        return res.status(500).json({
            success: false,
            code: 'SERVER_ERROR',
            message: 'Registration failed',
            error: error.message
        });
    }
}


export async function adminlogin(req, res) {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                code: 'MISSING_CREDENTIALS',
                message: 'Email and password required'
            });
        }

        const admin = await adminSchema.findOne({ email: email.toLowerCase() });
        if (!admin) {
            return res.status(401).json({
                success: false,
                code: 'INVALID_CREDENTIALS',
                message: 'Invalid credentials'
            });
        }

        const isMatch = await bcrypt.compare(password, admin.password);
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                code: 'INVALID_CREDENTIALS',
                message: 'Invalid credentials'
            });
        }

        // Generate JWT token
        const token = jwt.sign(
            {
                id: admin._id,
                email: admin.email,
                role: admin.role
            },
            process.env.JWT_SECRET, // Make sure this is in your environment variables
            { expiresIn: '1d' } // Token expires in 1 day
        );

        return res.status(200).json({
            success: true,
            message: 'Login successful',
            admin: {  // Rename "data" to "admin" to match frontend
                id: admin._id,
                name: admin.name,
                email: admin.email,
                role: admin.role
            },
            token
        });

    } catch (error) {
        console.error('Login error:', error);
        return res.status(500).json({
            success: false,
            code: 'SERVER_ERROR',
            message: 'Login failed',
            error: error.message
        });
    }
}


export async function getadmindetails(req, res) {
    try {
        const { id } = req.params;

        if (!id) {
            return res.status(400).json({
                success: false,
                message: 'Admin ID is required.'
            });
        }

        const admin = await adminSchema.findById(id);

        if (!admin) {
            return res.status(404).json({
                success: false,
                message: 'Admin not found.'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Admin details retrieved successfully.',
            admin: admin
        });

    } catch (error) {
        console.error('Error fetching admin details:', error);

        if (error.name === 'CastError') {
            return res.status(400).json({
                success: false,
                message: 'Invalid Admin ID format.',
                error: error.message
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Internal server error while fetching admin details.',
            error: error.message
        });
    }
}


export async function editadmindetails(req, res) {
    try {
        const { id } = req.params;
        const updateData = { ...req.body };

        if (!id) {
            return res.status(400).json({
                success: false,
                message: 'Admin ID is required for editing.'
            });
        }

        if (updateData.name !== undefined && (updateData.name.trim().length < 3 || updateData.name.trim().length > 50)) {
            return res.status(400).json({
                success: false,
                message: 'Name must be between 3 and 50 characters.',
            });
        }

        if (updateData.phone !== undefined && !/^\d{10}$/.test(updateData.phone.trim())) {
            return res.status(400).json({
                success: false,
                message: 'Phone number must be exactly 10 digits.',
            });
        }

        if (updateData.email !== undefined && !/.+\@.+\..+/.test(updateData.email.trim())) {
            return res.status(400).json({
                success: false,
                message: 'Email must be a valid email format.',
            });
        }

        if (updateData.password !== undefined && updateData.password.length < 8) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 8 characters long.',
            });
        }

        delete updateData.role;
        delete updateData.createdAt;

        if (updateData.password) {
            const salt = await bcrypt.genSalt(10);
            updateData.password = await bcrypt.hash(updateData.password, salt);
        }

        if (updateData.email) {
            updateData.email = updateData.email.toLowerCase();
        }

        const updatedAdmin = await adminSchema.findByIdAndUpdate(
            id,
            updateData,
            { new: true, runValidators: true }
        );

        if (!updatedAdmin) {
            return res.status(404).json({
                success: false,
                message: 'Admin not found or could not be updated.'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Admin details updated successfully.',
            admin: updatedAdmin
        });

    } catch (error) {
        console.error('Error editing admin details:', error);

        if (error.name === 'CastError') {
            return res.status(400).json({
                success: false,
                message: 'Invalid Admin ID format.',
                error: error.message
            });
        }

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: 'An admin with this email already exists.',
                error: error.message
            });
        }

        if (error.name === 'ValidationError') {
            const errors = {};
            for (let field in error.errors) {
                errors[field] = error.errors[field].message;
            }
            return res.status(400).json({
                success: false,
                message: 'Validation failed during database update.',
                errors: errors,
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Internal server error while editing admin details.',
            error: error.message
        });
    }
}


export async function getalluserdetails(req, res) {
    try {
        const users = await userSchema.find({});

        if (!users || users.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'No users found.'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Successfully retrieved all user details.',
            users: users
        });
    } catch (error) {
        console.error('Error fetching all user details:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error while fetching user details.',
            error: error.message
        });
    }
}


export async function edituserdetails(req, res) {
    try {
        const { id } = req.params;
        const updateData = { ...req.body };

        if (!id) {
            return res.status(400).json({ success: false, message: 'User ID is required for editing.' });
        }

        delete updateData.createdAt;
        delete updateData._id;
        delete updateData.confirmpassword;

        // Handle email case sensitivity
        if (updateData.email) {
            updateData.email = updateData.email.toLowerCase();
        }

        if (updateData.password) {
            if (updateData.password.length < 6) {
                return res.status(400).json({ success: false, message: "New password must be at least 6 characters." });
            }
            updateData.password = await bcrypt.hash(updateData.password, 10);
        }

        const updatedUser = await userSchema.findByIdAndUpdate(
            id,
            updateData,
            { new: true, runValidators: true }
        ).select('-password');

        if (!updatedUser) {
            return res.status(404).json({ success: false, message: 'User not found or could not be updated.' });
        }

        return res.status(200).json({ success: true, message: 'User details updated successfully.', user: updatedUser });

    } catch (error) {
        console.error('Error editing user details:', error);
        if (error.name === 'CastError') {
            return res.status(400).json({ success: false, message: 'Invalid User ID format.', error: error.message });
        }
        if (error.code === 11000) {
            // Duplicate key error (e.g., email already exists)
            return res.status(409).json({ success: false, message: 'A user with this email or phone already exists.', error: error.message });
        }
        if (error.name === 'ValidationError') {
            // Mongoose validation error
            return res.status(400).json({ success: false, message: error.message, errors: error.errors });
        }
        return res.status(500).json({ success: false, message: 'Internal server error while editing user details.', error: error.message });
    }
}


export async function deleteUser(req, res) {
    try {
        const { id } = req.params;

        if (!id) {
            return res.status(400).json({
                success: false,
                message: 'User ID is required for deletion.'
            });
        }

        const deletedUser = await userSchema.findByIdAndDelete(id);

        if (!deletedUser) {
            return res.status(404).json({
                success: false,
                message: 'User not found.'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'User deleted successfully.'
        });

    } catch (error) {
        console.error('Error deleting user:', error);
        if (error.name === 'CastError') {
            return res.status(400).json({
                success: false,
                message: 'Invalid User ID format.'
            });
        }
        return res.status(500).json({
            success: false,
            message: 'Internal server error while deleting user.'
        });
    }
}


export async function getallproductdetails(req, res) {
    try {
        const products = await mongoose.model('products').find({})
            .populate({
                path: 'companyID',
                model: 'companyDetails',
                select: 'companyName place -_id'
            })
            .lean();

        if (!products) {
            return res.status(404).json({
                success: false,
                message: 'No products found.'
            });
        }

        // Keep the companyID reference but add flat companyName
        const transformedProducts = products.map(product => ({
            ...product,
            companyName: product.companyID?.companyName || 'N/A',
            // Don't remove companyID as it might be needed for other operations
        }));

        return res.status(200).json({
            success: true,
            message: 'Successfully retrieved all product details.',
            products: transformedProducts
        });
    } catch (error) {
        console.error('Error fetching products:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error while fetching product details.',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
}


export async function editproductdetails(req, res) {
    try {
        const { id } = req.params;
        const updateData = { ...req.body };

        if (!id) {
            return res.status(400).json({ success: false, message: 'Product ID is required for editing.' });
        }

        delete updateData.companyID;
        delete updateData.createdAt;
        delete updateData.updatedAt;
        delete updateData._id;

        const updatedProduct = await productSchema.findByIdAndUpdate(
            id,
            updateData,
            { new: true, runValidators: true }
        );

        if (!updatedProduct) {
            return res.status(404).json({ success: false, message: 'Product not found or could not be updated.' });
        }

        return res.status(200).json({ success: true, message: 'Product details updated successfully.', product: updatedProduct });

    } catch (error) {
        console.error('Error editing product details:', error);
        if (error.name === 'CastError') {
            return res.status(400).json({ success: false, message: 'Invalid Product ID format.', error: error.message });
        }
        if (error.name === 'ValidationError') {
            return res.status(400).json({ success: false, message: error.message, errors: error.errors });
        }
        return res.status(500).json({ success: false, message: 'Internal server error while editing product details.', error: error.message });
    }
}


export async function deleteProduct(req, res) {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid product ID format'
            });
        }

        const deletedProduct = await mongoose.model('products').findByIdAndDelete(id);

        if (!deletedProduct) {
            return res.status(404).json({
                success: false,
                message: 'Product not found or already deleted'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Product deleted successfully',
            product: deletedProduct
        });

    } catch (error) {
        console.error('Error deleting product:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error while deleting product',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
}


export async function getallcompanydetails(req, res) {
    try {
        const companies = await mongoose.model('companyDetails')
            .find({})
            .populate({
                path: 'farmerID',
                model: 'users',
                select: 'name phone'
            })
            .lean();

        if (!companies || companies.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'No companies found.'
            });
        }

        // Transform data to include farmer name
        const transformedCompanies = companies.map(company => ({
            ...company,
            farmerName: company.farmerID?.name || 'N/A',
            farmerPhone: company.farmerID?.phone || 'N/A'
        }));

        return res.status(200).json({
            success: true,
            message: 'Successfully retrieved all company details.',
            companies: transformedCompanies
        });
    } catch (error) {
        console.error('Error fetching companies:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error while fetching company details.',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
}


export async function editcompanydetails(req, res) {
    try {
        const { id } = req.params;
        const updateData = { ...req.body };

        if (!id) {
            return res.status(400).json({ success: false, message: 'Company ID is required for editing.' });
        }

        delete updateData.farmerID;
        delete updateData._id;

        const updatedCompany = await sellerSchema.findByIdAndUpdate(
            id,
            updateData,
            { new: true, runValidators: true }
        );

        if (!updatedCompany) {
            return res.status(404).json({ success: false, message: 'Company not found or could not be updated.' });
        }

        return res.status(200).json({ success: true, message: 'Company details updated successfully.', company: updatedCompany });

    } catch (error) {
        console.error('Error editing company details:', error);
        if (error.name === 'CastError') {
            return res.status(400).json({ success: false, message: 'Invalid Company ID format.', error: error.message });
        }
        if (error.code === 11000) {
            return res.status(409).json({ success: false, message: 'A company with similar details already exists.', error: error.message });
        }
        if (error.name === 'ValidationError') {
            return res.status(400).json({ success: false, message: error.message, errors: error.errors });
        }
        return res.status(500).json({ success: false, message: 'Internal server error while editing company details.', error: error.message });
    }
}


export async function deleteCompany(req, res) {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid company ID format'
            });
        }

        const deletedCompany = await mongoose.model('companyDetails').findByIdAndDelete(id);

        if (!deletedCompany) {
            return res.status(404).json({
                success: false,
                message: 'Company not found or already deleted'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Company deleted successfully',
            company: deletedCompany
        });

    } catch (error) {
        console.error('Error deleting company:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error while deleting company',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
}


export async function getalluseraddresses(req, res) {
    try {
        const addresses = await addressSchema.find({}).populate('userID', '-password');
        if (!addresses || addresses.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'No user addresses found.'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Successfully retrieved all user addresses.',
            addresses: addresses
        });
    } catch (error) {
        console.error('Error fetching all user addresses:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error while fetching user addresses.',
            error: error.message
        });
    }
}


export async function edituseraddress(req, res) {
    try {
        const { id } = req.params;
        const updateData = { ...req.body };

        if (!id) {
            return res.status(400).json({ success: false, message: 'Address ID is required for editing.' });
        }

        delete updateData.userID;
        delete updateData.createdAt;
        delete updateData.updatedAt;
        delete updateData._id;

        const updatedAddress = await addressSchema.findByIdAndUpdate(
            id,
            updateData,
            { new: true, runValidators: true }
        );

        if (!updatedAddress) {
            return res.status(404).json({ success: false, message: 'Address not found or could not be updated.' });
        }

        return res.status(200).json({ success: true, message: 'User address updated successfully.', address: updatedAddress });

    } catch (error) {
        console.error('Error editing user address:', error);
        if (error.name === 'CastError') {
            return res.status(400).json({ success: false, message: 'Invalid Address ID format.', error: error.message });
        }
        if (error.name === 'ValidationError') {
            return res.status(400).json({ success: false, message: error.message, errors: error.errors });
        }
        return res.status(500).json({ success: false, message: 'Internal server error while editing user address.', error: error.message });
    }
}


export async function deleteuseraddress(req, res) {
    try {
        const { id } = req.params;

        if (!id) {
            return res.status(400).json({ success: false, message: 'Address ID is required for deletion.' });
        }

        const deletedAddress = await addressSchema.findByIdAndDelete(id);

        if (!deletedAddress) {
            return res.status(404).json({ success: false, message: 'Address not found or could not be deleted.' });
        }

        return res.status(200).json({ success: true, message: 'User address deleted successfully.' });

    } catch (error) {
        console.error('Error deleting user address:', error);
        if (error.name === 'CastError') {
            return res.status(400).json({ success: false, message: 'Invalid Address ID format.', error: error.message });
        }
        return res.status(500).json({ success: false, message: 'Internal server error while deleting user address.', error: error.message });
    }
}


export async function bancompany(req, res) {
  try {
    const { companyId } = req.params;
    const { banReason } = req.body; // Get the ban reason from the request body
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ success: false, message: 'Authorization token missing' });
    }

    // Find the company
    const company = await sellerSchema.findById(companyId);
    if (!company) {
      return res.status(404).json({ success: false, message: 'Company not found' });
    }

    // Set ban details
    company.isBanned = true;
    company.banStartDate = new Date();
    company.banEndDate = new Date(Date.now() + 15 * 24 * 60 * 60 * 1000); // 15 days from now
    company.banMessage = `This company has been temporarily deactivated for 15 days due to ${banReason}. If no response is received within this period, the company will be permanently removed.`;
    
    await company.save();

    // Deactivate all products from this company
    await productSchema.updateMany(
      { company: companyId },
      { $set: { isActive: false } }
    );

    res.status(200).json({
      success: true,
      message: 'Company has been temporarily banned for 15 days',
      company
    });
  } catch (error) {
    console.error('Error banning company:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to ban company',
      error: error.message 
    });
  }
}


export async function unbancompany(req, res) {
  try {
    const { companyId } = req.params;
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ success: false, message: 'Authorization token missing' });
    }

    const company = await sellerSchema.findById(companyId);
    if (!company) {
      return res.status(404).json({ success: false, message: 'Company not found' });
    }

    // Remove ban details
    company.isBanned = false;
    company.banStartDate = undefined;
    company.banEndDate = undefined;
    company.banMessage = undefined;
    
    await company.save();

    // Reactivate all products from this company
    await productSchema.updateMany(
      { company: companyId },
      { $set: { isActive: true } }
    );

    res.status(200).json({
      success: true,
      message: 'Company has been unbanned successfully',
      company
    });
  } catch (error) {
    console.error('Error unbanning company:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to unban company',
      error: error.message 
    });
  }
}