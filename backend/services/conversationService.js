
const db = require("../config/db");

const createConversation = (userId, title = "New Chat") => {
    return new Promise((resolve, reject) => {
        const sql = `
            INSERT INTO conversations (user_id, title)
            VALUES (?, ?)
        `;

        db.query(sql, [userId, title], (err, result) => {
            if (err) {
                return reject(err);
            }

            resolve(result.insertId);
        });
    });
};

const getConversations = (userId) => {
    return new Promise((resolve, reject) => {
        const sql = `
            SELECT id, title, created_at, updated_at
            FROM conversations
            WHERE user_id = ?
            ORDER BY updated_at DESC
        `;

        db.query(sql, [userId], (err, results) => {
            if (err) {
                return reject(err);
            }

            resolve(results);
        });
    });
};

const isConversationOwnedByUser = (conversationId, userId) => {
    return new Promise((resolve, reject) => {
        const sql = `
            SELECT id
            FROM conversations
            WHERE id = ? AND user_id = ?
        `;

        db.query(sql, [conversationId, userId], (err, results) => {
            if (err) {
                return reject(err);
            }

            resolve(results.length > 0);
        });
    });
};


const getMessages = (conversationId) => {
    return new Promise((resolve, reject) => {
        const sql = `
            SELECT id, role, content, created_at
            FROM (
                SELECT id, role, content, created_at
                FROM messages
                WHERE conversation_id = ?
                ORDER BY created_at DESC, id DESC
                LIMIT 20
            ) AS recent_messages
            ORDER BY created_at ASC, id ASC
        `;

        db.query(sql, [conversationId], (err, results) => {
            if (err) {
                return reject(err);
            }

            resolve(results);
        });
    });
};


const deleteConversation = (conversationId, userId) => {
    return new Promise((resolve, reject) => {
        const sql = `
            DELETE FROM conversations
            WHERE id = ? AND user_id = ?
        `;

        db.query(sql, [conversationId, userId], (err, result) => {
            if (err) {
                return reject(err);
            }

            resolve(result.affectedRows);
        });
    });
};

const saveMessage = (conversationId, role, content) => {
    return new Promise((resolve, reject) => {
        const sql = `
            INSERT INTO messages (conversation_id, role, content)
            VALUES (?, ?, ?)
        `;

        db.query(sql, [conversationId, role, content], (err, result) => {
            if (err) {
                return reject(err);
            }

            resolve(result.insertId);
        });
    });
};
const updateConversationTitle = (conversationId, userId, title) => {
    return new Promise((resolve, reject) => {
        const sql = `
            UPDATE conversations
            SET title = ?
            WHERE id = ? AND user_id = ?
        `;

        db.query(sql, [title, conversationId, userId], (err, result) => {
            if (err) {
                return reject(err);
            }

            resolve(result.affectedRows);
        });
    });
};
module.exports = {
    createConversation,
    getConversations,
    getMessages,
    deleteConversation,
    saveMessage,
    updateConversationTitle,
    isConversationOwnedByUser
};
