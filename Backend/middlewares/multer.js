import multer from 'multer'
import path from 'path'

const storage = multer.diskStorage({
    filename: function (req, file, callback) {
        // Unique filename prevents collisions/overwrites between different uploads
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9)
        callback(null, uniqueSuffix + path.extname(file.originalname))
    }
})

// Only allow image uploads
const fileFilter = (req, file, callback) => {
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
    if (allowedTypes.includes(file.mimetype)) {
        callback(null, true)
    } else {
        callback(new Error('Only JPEG, PNG, and WEBP images are allowed'))
    }
}

const upload = multer({
    storage,
    fileFilter,
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB max
})

export default upload