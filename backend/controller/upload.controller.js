// backend/controller/upload.controller.js
exports.uploadFile = (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No file uploaded' });
  }

  // Folder can come from body or query
  const folder = req.body.folderName || req.query.folderName || 'bankImages';

  return res.status(200).json({
    message: 'File uploaded successfully',
    filePath: `/${folder}/${req.file.filename}`,  // ✅ Correct file path
    filename: req.file.filename,                  // ✅ Actual saved filename
  });
};
