import { ApiError } from "../utils/ApiError.js"

// ─────────────────────────────────────────
// globalErrorHandler
// app.js mein SABSE LAST mein lagta hai
// app.use(globalErrorHandler)
//
// Ye 4 parameters leta hai — Express isse
// automatically error handler samajhta hai
// (err, req, res, next) — ye signature zaroori hai
//
// Kahan se aate hain errors?
// → throw new ApiError() → asyncHandler → next(err) → yahan
// → Mongoose errors → next(err) → yahan
// → JWT errors → next(err) → yahan
// ─────────────────────────────────────────

const globalErrorHandler = (err, req, res, next) => {

  // ─────────────────────────────────────────
  // 1. ApiError — tumhare controllers se throw hota hai
  //    throw new ApiError(401, "Unauthorized")
  // ─────────────────────────────────────────
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      statusCode: err.statusCode,
      message:    err.message,
      success:    err.success,   // already false hai ApiError mein
      errors:     err.errors,    // detailed errors array
      data:       err.data,      // always null in ApiError
    })
  }

  // ─────────────────────────────────────────
  // 2. Mongoose Validation Error
  //    Jab required field missing ho ya type galat ho
  //    e.g. User.create({ email: "notanemail" })
  // ─────────────────────────────────────────
  if (err.name === "ValidationError") {
    const errors = Object.values(err.errors).map((e) => e.message)
    return res.status(400).json({
      statusCode: 400,
      message:    "Validation failed",
      success:    false,
      errors,
      data:       null,
    })
  }

  // ─────────────────────────────────────────
  // 3. Mongoose Duplicate Key Error (code 11000)
  //    Jab unique field repeat ho
  //    e.g. same email se dobara register karo
  // ─────────────────────────────────────────
  if (err.code === 11000) {
    const field   = Object.keys(err.keyValue)[0]   // konsa field duplicate hai
    const value   = Object.values(err.keyValue)[0]  // kya value duplicate hai
    return res.status(409).json({
      statusCode: 409,
      message:    `${field} "${value}" already exists`,
      success:    false,
      errors:     [],
      data:       null,
    })
  }

  // ─────────────────────────────────────────
  // 4. Mongoose CastError
  //    Jab invalid MongoDB ObjectId diya ho
  //    e.g. /api/posts/invalidid → CastError
  // ─────────────────────────────────────────
  if (err.name === "CastError") {
    return res.status(400).json({
      statusCode: 400,
      message:    `Invalid ${err.path}: ${err.value}`,
      success:    false,
      errors:     [],
      data:       null,
    })
  }

  // ─────────────────────────────────────────
  // 5. JWT Errors — jsonwebtoken library throw karta hai
  // ─────────────────────────────────────────

  // token tampered / invalid
  if (err.name === "JsonWebTokenError") {
    return res.status(401).json({
      statusCode: 401,
      message:    "Invalid token. Please login again.",
      success:    false,
      errors:     [],
      data:       null,
    })
  }

  // token expired
  if (err.name === "TokenExpiredError") {
    return res.status(401).json({
      statusCode: 401,
      message:    "Token expired. Please login again.",
      success:    false,
      errors:     [],
      data:       null,
    })
  }

  // ─────────────────────────────────────────
  // 6. Multer Errors — file upload errors
  // ─────────────────────────────────────────
  if (err.name === "MulterError") {
    let message = "File upload error"

    if (err.code === "LIMIT_FILE_SIZE") {
      message = "File too large. Maximum size is 100MB"
    }
    if (err.code === "LIMIT_FILE_COUNT") {
      message = "Too many files uploaded"
    }
    if (err.code === "LIMIT_UNEXPECTED_FILE") {
      message = "Unexpected file field"
    }

    return res.status(400).json({
      statusCode: 400,
      message,
      success:    false,
      errors:     [],
      data:       null,
    })
  }

  // ─────────────────────────────────────────
  // 7. Unknown / Unexpected errors
  //    Koi bhi aur error jo upar handle nahi hua
  // ─────────────────────────────────────────
  console.error("UNHANDLED ERROR:", err) // server logs mein dikhe

  return res.status(500).json({
    statusCode: 500,
    message:    err.message || "Internal Server Error",
    success:    false,
    errors:     [],
    data:       null,
  })
}

export  {globalErrorHandler};
