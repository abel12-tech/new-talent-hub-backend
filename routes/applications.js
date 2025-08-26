const express = require("express")
const Application = require("../models/Application")
const Job = require("../models/Job")
const { auth, authorize } = require("../middleware/auth")
const { validateApplication } = require("../middleware/validation")
const upload = require("../middleware/upload")

const router = express.Router()

// @route   POST /api/applications
// @desc    Apply for a job
// @access  Private (Applicant only)
router.post("/", auth, authorize("applicant"), upload.single("resume"), validateApplication, async (req, res) => {
  try {
    const { jobId, coverLetter, notes } = req.body

    // Check if job exists and is active
    const job = await Job.findById(jobId)
    if (!job) {
      return res.status(404).json({ message: "Job not found" })
    }

    if (job.status !== "active") {
      return res.status(400).json({ message: "This job is no longer accepting applications" })
    }

    // Check if user already applied
    const existingApplication = await Application.findOne({
      job: jobId,
      applicant: req.user.id,
    })

    if (existingApplication) {
      return res.status(400).json({ message: "You have already applied for this job" })
    }

   

    const resumePath = req.file ? req.file.path : null


    // Create application
    const application = await Application.create({
      job: jobId,
      applicant: req.user.id,
      coverLetter,
      resume: resumePath,
      notes,
    })


    // Increment application count
    await Job.findByIdAndUpdate(jobId, { $inc: { applicationCount: 1 } })

    await application.populate([
      { path: "job", select: "title company location" },
      { path: "applicant", select: "name email" },
    ])

    res.status(201).json({
      message: "Application submitted successfully",
      application,
    })
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: "You have already applied for this job" })
    }
    res.status(500).json({ message: "Server error submitting application" })
  }
})

// @route   GET /api/applications/user/:userId
// @desc    Get all applications by a user
// @access  Private (Own applications only)
router.get("/user/:userId", auth, async (req, res) => {
  try {
    // Users can only view their own applications
    if (req.params.userId !== req.user.id) {
      return res.status(403).json({ message: "Not authorized to view these applications" })
    }

    const page = Number.parseInt(req.query.page) || 1
    const limit = Number.parseInt(req.query.limit) || 10
    const skip = (page - 1) * limit

    const applications = await Application.find({ applicant: req.params.userId })
      .populate("job", "title company location salary jobType status")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)

    const total = await Application.countDocuments({ applicant: req.params.userId })

    res.json({
      applications,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total,
      },
    })
  } catch (error) {
    console.error("Get user applications error:", error)
    res.status(500).json({ message: "Server error fetching applications" })
  }
})

// @route   GET /api/applications/job/:jobId
// @desc    Get all applications for a job
// @access  Private (Employer only - own jobs)
router.get("/job/:jobId", auth, authorize("employer"), async (req, res) => {
  try {
    // Check if job exists and belongs to the employer
    const job = await Job.findById(req.params.jobId)
    if (!job) {
      return res.status(404).json({ message: "Job not found" })
    }

    if (job.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized to view applications for this job" })
    }

    const page = Number.parseInt(req.query.page) || 1
    const limit = Number.parseInt(req.query.limit) || 10
    const skip = (page - 1) * limit

    const applications = await Application.find({ job: req.params.jobId })
      .populate("applicant", "name email profile")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)

    const total = await Application.countDocuments({ job: req.params.jobId })

    res.json({
      applications,
      job: {
        id: job._id,
        title: job.title,
        company: job.company,
      },
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total,
      },
    })
  } catch (error) {
    console.error("Get job applications error:", error)
    if (error.name === "CastError") {
      return res.status(404).json({ message: "Job not found" })
    }
    res.status(500).json({ message: "Server error fetching job applications" })
  }
})

// @route   PUT /api/applications/:id/status
// @desc    Update application status
// @access  Private (Employer only)
router.put("/:id/status", auth, authorize("employer"), async (req, res) => {
  try {
    const { status, notes } = req.body

    if (!["applied", "shortlisted", "rejected", "hired"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" })
    }

    const application = await Application.findById(req.params.id).populate("job")

    if (!application) {
      return res.status(404).json({ message: "Application not found" })
    }

    // Check if the employer owns the job
    if (application.job.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized to update this application" })
    }

    application.status = status
    if (notes) application.notes = notes

    await application.save()
    await application.populate("applicant", "name email")

    res.json({
      message: "Application status updated successfully",
      application,
    })
  } catch (error) {
    console.error("Update application status error:", error)
    if (error.name === "CastError") {
      return res.status(404).json({ message: "Application not found" })
    }
    res.status(500).json({ message: "Server error updating application status" })
  }
})

// @route   GET /api/applications/:id
// @desc    Get single application
// @access  Private (Applicant or Employer)
router.get("/:id", auth, async (req, res) => {
  try {
    const application = await Application.findById(req.params.id)
      .populate("job", "title company location salary jobType createdBy")
      .populate("applicant", "name email profile")

    if (!application) {
      return res.status(404).json({ message: "Application not found" })
    }

    // Check authorization - applicant can view own application, employer can view applications for their jobs
    const isApplicant = application.applicant._id.toString() === req.user.id
    const isJobOwner = application.job.createdBy.toString() === req.user.id

    if (!isApplicant && !isJobOwner) {
      return res.status(403).json({ message: "Not authorized to view this application" })
    }

    res.json({ application })
  } catch (error) {
    console.error("Get application error:", error)
    if (error.name === "CastError") {
      return res.status(404).json({ message: "Application not found" })
    }
    res.status(500).json({ message: "Server error fetching application" })
  }
})

module.exports = router
