const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: "harshilbk1@gmail.com",
        pass: "zmribdentfwutrrv"
    }
});

module.exports = transporter;
