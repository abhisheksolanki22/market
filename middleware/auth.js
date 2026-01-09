const jwt = require("jsonwebtoken")
const jwtSecret =
  "d05d41d525a5cc9c0df5af90e5c51f188949a72390bf16f0296a79b041f9d22f3061bf"
exports.adminAuth = (req, res, next) => {
  const token = req.cookies.jwt
  if (token) {
    jwt.verify(token, jwtSecret, (err, decodedToken) => {
      if (err) {
        return res.redirect('/')
      } else {
        if (decodedToken.role !== "admin") {
          return res.redirect('/')
        } else {
          next()
        }
      }
    })
  } else {
    return res.redirect('/login');
  }
}



exports.userAuth = (req, res, next) => {
    const token = req.cookies.jwt
    if (token) {
      jwt.verify(token, jwtSecret, (err, decodedToken) => {
        if (err) {
          return res.redirect('/')
        } else {
          if (decodedToken.role !== "basic") {
            return res.redirect('/')
          } else {
            next()
          }
        }
      })
    } else {
      return res.redirect('/')
    }
  }