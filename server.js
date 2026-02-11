
require("dotenv").config();
const express = require("express");
const path = require("path");
const connnectDB = require("./config/db");
const cookieParser = require("cookie-parser");
const session = require("express-session");
const passport = require("passport");
require("./config/passport");


const app = express();

// middleware
// app.use(cookieParser());

connnectDB();

//passport-local
// app.use()


//Passport Using
app.use(session({
  secret: "secretkey",
  resave: false,
  saveUninitialized: false
}));

app.use(passport.initialize());
app.use(passport.session());



// middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// view engine
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// static files
app.use(express.static(path.join(__dirname, "public")));

// routes
const indexRoutes = require("./routes/indexRoutes");
app.use("/", indexRoutes);

// server
app.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});
