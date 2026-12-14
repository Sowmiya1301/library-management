import multer from "multer";

export default multer({
  // hold the file in memory, then send to GridFS
  storage: multer.memoryStorage(),
  // 2 MB
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) => cb(null, file.mimetype.startsWith("image/")),
});
