const { body, validationResult } = require("express-validator")

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: "Validation failed",
      errors: errors.array(),
    })
  }
  next()
}

const validateRegister = [
  body("name").trim().isLength({ min: 2, max: 50 }).withMessage("Name must be between 2 and 50 characters"),
  body("email").isEmail().normalizeEmail().withMessage("Please provide a valid email"),
  body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters long"),
  body("role").optional().isIn(["applicant", "employer"]).withMessage("Role must be either applicant or employer"),
  handleValidationErrors,
]

const validateLogin = [
  body("email").isEmail().normalizeEmail().withMessage("Please provide a valid email"),
  body("password").notEmpty().withMessage("Password is required"),
  handleValidationErrors,
]

const validateJob = [
  body("title").trim().isLength({ min: 3, max: 100 }).withMessage("Job title must be between 3 and 100 characters"),
  body("description")
    .trim()
    .isLength({ min: 10, max: 2000 })
    .withMessage("Job description must be between 10 and 2000 characters"),
  body("company")
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage("Company name must be between 2 and 100 characters"),
  body("location").trim().isLength({ min: 2, max: 100 }).withMessage("Location must be between 2 and 100 characters"),
  body("jobType").optional().isIn(["full-time", "part-time", "contract", "internship"]).withMessage("Invalid job type"),
  body("skills").optional().isArray().withMessage("Skills must be an array"),
  body("requirements").optional().isArray().withMessage("Requirements must be an array"),
  handleValidationErrors,
]

const validateApplication = [
  body("jobId").isMongoId().withMessage("Invalid job ID"),
  body("coverLetter").optional().isLength({ max: 1000 }).withMessage("Cover letter cannot exceed 1000 characters"),
  handleValidationErrors,
]

module.exports = {
  validateRegister,
  validateLogin,
  validateJob,
  validateApplication,
  handleValidationErrors,
}
