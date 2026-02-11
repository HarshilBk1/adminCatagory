const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const { isAuthenticated } = require("../middleware/authMiddleware");
const passport = require("passport");

// const categoryController = require("../controllers/categoryController");


router.get("/", isAuthenticated, (req, res) => {
    res.render("index");
});

router.get("/signup", authController.showSignup);
router.post("/signup", authController.signup);

router.get("/signin", authController.showSignin);
// router.post("/signin", authController.signin);
router.post(
  "/signin",
  passport.authenticate("local", {
    successRedirect: "/",
    failureRedirect: "/signin"
  })
);


router.get("/logout", authController.logout);

router.get("/profile", isAuthenticated, (req, res) => {
    res.render("profile", {
        user: req.user
    });
});

router.get("/editProfile", isAuthenticated, authController.editprofile);
router.post("/profile/edit", isAuthenticated, authController.updateProfile);
router.get("/change-password", isAuthenticated, authController.showChangePassword);

router.post("/change-password", isAuthenticated, authController.changePassword);



// router.get("/forgotPassword", authController.showForgotPassword);
// router.post("/forgotPassword", authController.forgotPassword);



router.get("/forgotPassword", authController.showForgotPassword);
router.post("/send-otp", authController.sendOtp);
router.post("/verify-otp", authController.verifyOtp);
router.post("/reset-password", authController.resetPassword);

router.get("/category-details", authController.showCategoryDetails);
router.post("/category-details", authController.addCategoryDetails);


router.get("/add-category", isAuthenticated, authController.showAddCategoryPage);

router.post("/add-category", isAuthenticated, authController.addCategory);

router.post("/category-details", isAuthenticated, authController.addCategoryDetails);

// Add Product Page
router.get("/add-product", isAuthenticated, authController.showAddProduct);
router.post("/add-product", isAuthenticated, authController.addProduct);


router.get("/view-products", isAuthenticated, authController.viewProducts);


module.exports = router;


