
const express = require("express");
const router = express.Router();

const chatController = require("../controllers/chatController");
const authMiddleware = require("../middleware/authMiddleware");
const chatRateLimit = require("../middleware/chatRateLimit");

router.post("/conversations", authMiddleware, chatController.createConversation);

router.get("/conversations", authMiddleware, chatController.getConversations);

router.get(
    "/conversations/:id/messages",
    authMiddleware,
    chatController.getMessages
);

router.post(
    "/conversations/:id/messages",
    authMiddleware,
    chatRateLimit,
    chatController.sendMessage
);

router.delete("/conversations/:id", authMiddleware, chatController.deleteConversation);

module.exports = router;
