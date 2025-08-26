const express = require("express")
const path = require("path")
const fs = require("fs")
const { auth } = require("../middleware/auth")

const router = express.Router()

// @route   GET /api/files/resume/:filename
// @desc    Download resume file
// @access  Private (Authenticated users only)
router.get("/resume/:filename", auth, async (req, res) => {
  try {
    const filename = req.params.filename
    const filePath = path.join(__dirname, "../uploads/resumes", filename)

    // Check if file exists
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: "File not found" })
    }

    // Security check - ensure the file belongs to the requesting user or job owner
    const userId = req.user.id
    const fileUserId = filename.split("_")[0]

    // Allow access if it's the user's own file or if they're an employer viewing applications
    if (fileUserId !== userId && req.user.role !== "employer") {
      return res.status(403).json({ message: "Not authorized to access this file" })
    }

    // Set appropriate headers for file download
    const ext = path.extname(filename).toLowerCase()
    let contentType = "application/octet-stream"

    if (ext === ".pdf") contentType = "application/pdf"
    else if (ext === ".doc") contentType = "application/msword"
    else if (ext === ".docx") contentType = "application/vnd.openxmlformats-officedocument.wordprocessingml.document"

    res.setHeader("Content-Type", contentType)
    res.setHeader("Content-Disposition", `inline; filename="${filename}"`)

    // Stream the file
    const fileStream = fs.createReadStream(filePath)
    fileStream.pipe(res)
  } catch (error) {
    console.error("File download error:", error)
    res.status(500).json({ message: "Server error downloading file" })
  }
})

module.exports = router
