const jwt = require("jsonwebtoken");
require("dotenv").config();

const userAuth = (req, res, next) => {
  try {
    const { token } = req.cookies;
    if (!token) {
      throw new Error("Token doesnot Exist");
    }
    const decodedToken = jwt.verify(token, process.env.JWT_SECRET);
    const { userid, email, name } = decodedToken;
    req.userid = userid;
    req.email = email;
    req.name = name;
    next();
  } catch (err) {
    res.status(400).send("ERROR : " + err.message);
  }
};

module.exports = {
  userAuth,
};
