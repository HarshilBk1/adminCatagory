const User = require("../models/user");

exports.isAuthenticated = async (req, res, next) => {
   if (req.isAuthenticated()) {
    return next();
  }
  res.redirect("/signin");
};
