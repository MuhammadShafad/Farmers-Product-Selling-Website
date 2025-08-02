import jwt from 'jsonwebtoken';
import adminSchema from '../models/admin.model.js'; // Assuming you have an admin model

// Make sure your JWT_SECRET is set in your environment variables (e.g., in a .env file)
// For example, in your main server file or a config file:
// require('dotenv').config(); // if using dotenv package

export async function authenticateAdmin(req, res, next) {
    // 1. Get token from header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
            success: false,
            message: 'Authorization token not found or malformed. Please log in.',
            code: 'AUTH_TOKEN_MISSING'
        });
    }

    const token = authHeader.split(' ')[1]; // Extract the token part

    if (!token) {
        return res.status(401).json({
            success: false,
            message: 'Authorization token is missing. Please log in.',
            code: 'AUTH_TOKEN_MISSING'
        });
    }

    try {
        // 2. Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Optional: Check if the admin still exists in the database
        // This adds an extra database call but improves security by invalidating tokens
        // if the user account is deleted after token issuance.
        const admin = await adminSchema.findById(decoded.id).select('-password');
        if (!admin) {
            return res.status(401).json({
                success: false,
                message: 'Admin associated with this token no longer exists. Please log in again.',
                code: 'ADMIN_NOT_FOUND'
            });
        }

        // 3. Attach admin data to the request object
        // This makes admin._id and admin.role available in subsequent route handlers
        req.admin = {
            id: admin._id,
            role: admin.role,
            email: admin.email // Optionally include other fields needed frequently
        };

        // 4. Proceed to the next middleware/route handler
        next();

    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                success: false,
                message: 'Authentication token has expired. Please log in again.',
                code: 'TOKEN_EXPIRED'
            });
        }
        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({
                success: false,
                message: 'Invalid authentication token. Please log in again.',
                code: 'INVALID_TOKEN'
            });
        }
        console.error('Authentication error:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error during authentication.',
            error: error.message,
            code: 'AUTH_SERVER_ERROR'
        });
    }
}

// Optional: Middleware to check for specific roles (e.g., 'superadmin')
export function requireAdminRole(roles = ['admin']) {
    return (req, res, next) => {
        if (!req.admin || !roles.includes(req.admin.role)) {
            return res.status(403).json({
                success: false,
                message: 'Forbidden: You do not have the necessary permissions.',
                code: 'FORBIDDEN_ACCESS'
            });
        }
        next();
    };
}