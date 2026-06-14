const jwt = require("jsonwebtoken");

const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader) {
    const token = authHeader.split(" ")[1];
    jwt.verify(token, process.env.JWT_SK, (err, user) => {
      if (err) res.status(403).json({ status: 403, msg: "Token is not valid!" });
      console.log(user, "hjhxjhxjsnjk");
      req.user = user;
      console.log(req.user);
      next();
    });
  } else {
    return res.status(401).json({ status: 401, msg: "You are not authenticated!" });
  }
};


const verifyTokenAndUser = (req, res, next) => {
  verifyToken(req, res, () => {
    if (req.user.type === "user") {
      next();
    } else {
      res.status(403).json({ status: 403, msg: "You are not allowed to do that!" });
    }
  });
};
const verifyTokenAndAdmin = (req, res, next) => {
  verifyToken(req, res, () => {
    if (req.user.type === "admin") {
      next();
    } else {
      res.status(403).json({ status: 403, msg: "You are not allowed to do that!" });
    }
  });
};


module.exports = {
  verifyToken,
  verifyTokenAndUser,
  verifyTokenAndAdmin,
};
