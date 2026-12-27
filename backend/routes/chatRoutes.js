
const express = require("express");
const router = express.Router();

const chatController = require("../controllers/chatController");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/conversations", authMiddleware, chatController.createConversation);

router.get("/conversations", authMiddleware, chatController.getConversations);

router.get("/conversations/:id/messages", authMiddleware, chatController.getMessages);

router.delete("/conversations/:id", authMiddleware, chatController.deleteConversation);

router.post("/conversations/:id/messages",authMiddleware,chatController.sendMessage);
module.exports = router;
