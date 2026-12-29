const aiService = require("../services/aiService");
const conversationService = require("../services/conversationService");
const { getUserContext } = require("../services/userContextService");

const createConversation = async (req, res) => {
    try {
        const conversationId = await conversationService.createConversation(
            req.user.id
        );

        res.status(201).json({
            message: "Conversation created successfully",
            conversationId
        });
    } catch (err) {
        res.status(500).json({
            message: "Failed to create conversation"
        });
    }
};

const getConversations = async (req, res) => {
    try {
        const conversations = await conversationService.getConversations(
            req.user.id
        );

        res.status(200).json(conversations);
    } catch (err) {
        res.status(500).json({
            message: "Failed to fetch conversations"
        });
    }
};

const getMessages = async (req, res) => {
    try {
        const conversationId = Number(req.params.id);

        if (!Number.isInteger(conversationId) || conversationId <= 0) {
            return res.status(400).json({
                message: "Invalid conversation ID"
            });
        }


        const conversationExists =
            await conversationService.isConversationOwnedByUser(
                conversationId,
                req.user.id
            );

        if (!conversationExists) {
            return res.status(404).json({
                message: "Conversation not found"
            });
        }

        const messages = await conversationService.getMessages(
            conversationId
        );

        res.status(200).json(messages);
    } catch (err) {
        res.status(500).json({
            message: "Failed to fetch messages"
        });
    }
};

const deleteConversation = async (req, res) => {
    try {
        const conversationId = Number(req.params.id);

        if (!Number.isInteger(conversationId) || conversationId <= 0) {
            return res.status(400).json({
                message: "Invalid conversation ID"
            });
        }

        const deleted = await conversationService.deleteConversation(
            conversationId,
            req.user.id
        );

        if (!deleted) {
            return res.status(404).json({
                message: "Conversation not found"
            });
        }

        res.status(200).json({
            message: "Conversation deleted successfully"
        });
    } catch (err) {
        res.status(500).json({
            message: "Failed to delete conversation"
        });
    }
};


const sendMessage = async (req, res) => {
    try {
        const conversationId = Number(req.params.id);
        const { message } = req.body;

        if (!Number.isInteger(conversationId) || conversationId <= 0) {
            return res.status(400).json({
                message: "Invalid conversation ID"
            });
        }

        if (typeof message !== "string" || !message.trim()) {
            return res.status(400).json({
                message: "Message is required"
            });
        }

        if (message.trim().length > 5000) {
            return res.status(400).json({
                message: "Message cannot exceed 5000 characters"
            });
        }


        const conversationExists =
            await conversationService.isConversationOwnedByUser(
                conversationId,
                req.user.id
            );

        if (!conversationExists) {
            return res.status(404).json({
                message: "Conversation not found"
            });
        }

        const history = await conversationService.getMessages(
            conversationId
        );

        const userContext = await getUserContext(req.user.id);

        const aiResponse = await aiService.generateResponse(
            message.trim(),
            history,
            userContext
        );

        if (history.length === 0) {
            const title = message.trim().replace(/\s+/g, " ").slice(0, 40);

            await conversationService.updateConversationTitle(
                conversationId,
                req.user.id,
                title
            );
        }

        await conversationService.saveMessage(
            conversationId,
            "user",
            message.trim()
        );

        await conversationService.saveMessage(
            conversationId,
            "assistant",
            aiResponse
        );

        res.status(200).json({
            message: "Response generated successfully",
            response: aiResponse
        });
    } catch (err) {
        console.error(err);

        res.status(500).json({
            message: "Failed to generate AI response"
        });
    }
};

module.exports = {
    createConversation,
    getConversations,
    getMessages,
    deleteConversation,
    sendMessage
};
