// routes/uploadRoutes.js
import express from 'express';
import multer from 'multer';
import { authenticateToken } from '../Middlewares/authmid.js';
import fs from 'fs';
import path from 'path';

const router = express.Router();

// Create 'uploads' directory if it doesn't exist
const uploadDir = 'uploads';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + '-' + file.originalname;
    cb(null, uniqueName);
  }
});

const upload = multer({ storage });

// Route to upload single thumbnail
router.post('/uploadImage', authenticateToken, upload.single('thumbnail'), (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
  const url = `http://localhost:${process.env.PORT}/uploads/${req.file.filename}`;
  res.json({ url });
});

// Route to upload multiple images
router.post('/uploadMultipleImages', authenticateToken, upload.array('images'), (req, res) => {
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({ message: 'No files uploaded' });
  }
  const urls = req.files.map(file => `http://localhost:${process.env.PORT}/uploads/${file.filename}`);
  res.json({ urls });
});

export default router;