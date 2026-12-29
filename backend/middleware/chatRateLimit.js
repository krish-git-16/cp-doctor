
const { rateLimit } = require("express-rate-limit");

const chatRateLimit = rateLimit({
    windowMs: 60 * 1000,
    limit: 10,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many messages. Please try again after a minute."
    }
});

module.exports = chatRateLimit;
