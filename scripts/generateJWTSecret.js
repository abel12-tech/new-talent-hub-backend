const crypto = require("crypto")

// Generate a secure JWT secret
const generateJWTSecret = () => {
  const secret = crypto.randomBytes(64).toString("hex")
  console.log("🔐 Generated JWT Secret:")
  console.log(secret)
  console.log("\n📝 Add this to your .env file:")
  console.log(`JWT_SECRET=${secret}`)
  return secret
}

generateJWTSecret()
