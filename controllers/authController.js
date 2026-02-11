const User = require("../models/user");
const bcrypt = require("bcrypt");
const transporter = require("../utils/email");
const Category = require("../models/Category");


exports.showSignup = (req, res) => {
    res.render("signUP");
};

exports.signup = async (req, res) => {
    try {
        const { username, email, password } = req.body;

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new User({
            username: username,
            email: email,
            password: hashedPassword
        });

        await newUser.save();

        res.redirect("/signin");

    } catch (error) {
        console.log(error);

        res.send("Error in signup");
    }
};
exports.showSignin = (req, res) => {
    res.render("signin");
}

//After passport using 
// exports.signin = async (req, res) => {



//     try {
//         const { email, password } = req.body;

//         const user = await User.findOne({ email });
//         if (!user) {
//             return res.send("User not found");
//         }

//         const isMatch = await bcrypt.compare(password, user.password);
//         if (!isMatch) {
//             return res.send("Invalid password");
//         }

//         // ✅ COOKIE SET
//         res.cookie("userId", user._id, {
//             httpOnly: true,
//             path: "/",
//             maxAge: 10 * 60 * 1000
//         });

//         res.redirect("/");

//     } catch (err) {
//         console.log(err);
//         res.send("Signin Error");
//     }
// };





// exports.logout = async (req, res) => {
//     try {
//         const userId = req.cookies.userId;

//         if (userId) {
//             await User.findByIdAndDelete(userId);
//         }

//         res.clearCookie("userId", {
//             httpOnly: true,
//             path: "/",
//             // maxAge: 10 * 60 * 1000
//         });

//         res.redirect("/signin");
//     } catch (err) {
//         console.log(err);
//         res.send("Logout Error");
//     }
// };

exports.logout = (req, res) => {
    req.logout(function (err) {
        if (err) {
            console.log(err);
            return res.send("Logout error");
        }
        res.redirect("/signin");
    });
};


exports.profile = (req, res) => {
    res.render("profile", {
        user: req.user
    });
};

// Edit profile page
exports.editprofile = (req, res) => {
    res.render("editProfile", { user: req.user });
};

// Update profile
exports.updateProfile = async (req, res) => {
    try {
        const { username, email } = req.body;

        await User.findByIdAndUpdate(
            req.user._id,
            { username, email },
            { new: true }
        );

        res.redirect("/profile");
    } catch (err) {
        console.log(err);
        res.send("Profile update error");
    }
};

exports.showChangePassword = (req, res) => {
    res.render("changePassword");
};


exports.changePassword = async (req, res) => {
    try {
        const { oldPassword, newPassword, confirmPassword } = req.body;

        if (newPassword !== confirmPassword) {
            return res.send("New password and confirm password not match");
        }

        const user = await User.findById(req.user._id);

        // old password check
        const isMatch = await bcrypt.compare(oldPassword, user.password);
        if (!isMatch) {
            return res.send("Old password incorrect");
        }

        // new password hash
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        user.password = hashedPassword;
        await user.save();

        // security mate logout
        res.clearCookie("userId");
        res.redirect("/signin");

    } catch (err) {
        console.log(err);
        res.send("Password change error");
    }
};


exports.showForgotPassword = (req, res) => {
    res.render("forgotPassword");
};

exports.forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return res.render("forgotPassword", {
                message: "Email not registered"
            });
        }

        res.render("forgotPassword", {
            message: "Password reset link will be sent to your email"
        });

    } catch (err) {
        console.log(err);
        res.send("Forgot password error");
    }
};

// exports.sendOtp = async (req, res) => {
//     try {
//         const { email } = req.body;

//         const user = await User.findOne({ email });
//         if (!user) {
//             return res.render("forgotPassword", {
//                 message: "Email not registered"
//             });
//         }


//         const otp = Math.floor(100000 + Math.random() * 900000);


//         global.otpStore = global.otpStore || {};
//         global.otpStore[email] = otp;


//         console.log("================================");
//         console.log("OTP GENERATED");
//         console.log("Email:", email);
//         console.log("OTP:", otp);
//         console.log("================================");


//         res.render("otp", { email });

//     } catch (err) {
//         console.log(err);
//         res.send("OTP error");
//     }
// };

exports.sendOtp = async (req, res) => {
    try {
        
        const { email } = req.body;

        const user = await User.findOne({ email });
        if (!user) {
            return res.render("forgotPassword", {
                message: "Email not registered"
            });
        }

        const otp = Math.floor(100000 + Math.random() * 900000);

        global.otpStore = global.otpStore || {};
        global.otpStore[email] = otp;

        console.log("OTP:", otp);

        res.render("otp", { email });

    } catch (err) {
        console.log(err);
        res.send("OTP error");
    }
};

exports.verifyOtp = (req, res) => {
    const { email, otp } = req.body;

    if (!global.otpStore || !global.otpStore[email]) {
        return res.render("otp", {
            email,
            message: "Invalid or expired OTP"
        });
    }

    if (Number(otp) !== global.otpStore[email]) {
        return res.render("otp", {
            email,
            message: "Invalid or expired OTP"
        });
    }

    delete global.otpStore[email];


    res.render("resetPassword", { email });
};


exports.resetPassword = async (req, res) => {
    const { email, newPassword, confirmPassword } = req.body;

    if (newPassword !== confirmPassword) {
        return res.render("resetPassword", {
            email,
            message: "Passwords do not match"
        });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await User.findOneAndUpdate(
        { email },
        { password: hashedPassword }
    );


    res.redirect("/signin");
};

// Show category page
exports.showCategoryDetails = (req, res) => {
    res.render("categoryDetails");
};

// Add category (POST)

let categories = [];


exports.showAddCategoryPage = async (req, res) => {
    try {
        const categories = await Category.find(); // fetch all categories
        res.render("addCategory", { categories });
    } catch (err) {
        console.log(err);
        res.send("Error loading categories");
    }
};

// POST - add product to logged-in user
exports.addCategory = async (req, res) => {
    try {
        const { productName, category } = req.body;

        if (!productName || !category) {
            return res.send("Product name or Category missing");
        }

        await User.findByIdAndUpdate(
            req.user._id,
            {
                $push: { products: { productName, category } },
                $set: { name: req.user.name || req.user.username, category }
            },
            { new: true }
        );

        res.redirect("/add-category");
    } catch (err) {
        console.log(err);
        res.send("Error adding product/category");
    }
};

// POST - add new category to DB
exports.addCategoryDetails = async (req, res) => {
    try {
        const { categoryName } = req.body;
        if (!categoryName) return res.send("Category name required");

        await Category.create({ name: categoryName });
        res.redirect("/add-category");
    } catch (err) {
        console.log(err);
        res.send("Category already exists or error");
    }
};


exports.showAddProduct = async (req, res) => {
    try {
        const categories = await Category.find(); // dropdown mate
        res.render("addProduct", { categories });
    } catch (err) {
        console.log(err);
        res.send("Error loading add product page");
    }
};

exports.addProduct = async (req, res) => {
    try {
        const { name, description, price, category } = req.body;

        if (!name || !description || !price || !category) {
            return res.send("All fields required");
        }

        await User.findByIdAndUpdate(
            req.user._id,
            {
                $push: {
                    products: {
                        productName: name,
                        description,
                        price,
                        category
                    }
                }
            }
        );

        res.redirect("/add-product");
    } catch (err) {
        console.log(err);
        res.send("Error adding product");
    }
};


exports.viewProducts = async (req, res) => {
    try {
        // logged in user with products
        const user = await User.findById(req.user._id);

        console.log("User Id:", user._id);



        user.products.forEach(product => {
            console.log("Product Name:", product.productName);
            // console.log("Product Description:", product.description);
            // console.log("Product Price:", product.price);
            // console.log("Product Category:", product.category);
        });



        res.render("viewProducts", {
            products: user.products
        });
    } catch (err) {
        console.log(err);
        res.send("Error loading products");
    }
};

