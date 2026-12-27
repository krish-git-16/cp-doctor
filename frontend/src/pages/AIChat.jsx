
import { useEffect, useState } from "react";
import {
    createConversation,
    getConversations,
    getMessages,
    sendChatMessage
} from "../services/api";

function AIChat() {
    const [conversations, setConversations] = useState([]);
    const [activeConversation, setActiveConversation] = useState(null);
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [sending, setSending] = useState(false);
    const [error, setError] = useState("");

    const loadMessages = async (conversationId) => {
        try {
            setLoading(true);
            setError("");

            const response = await getMessages(conversationId);
            setMessages(response.data);
            setActiveConversation(conversationId);
        } catch (err) {
            setError("Failed to load messages.");
        } finally {
            setLoading(false);
        }
    };

    const loadConversations = async () => {
        try {
            setLoading(true);

            const response = await getConversations();
            setConversations(response.data);

            if (response.data.length > 0) {
                await loadMessages(response.data[0].id);
            }
        } catch (err) {
            setError("Failed to load conversations.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadConversations();
    }, []);

    const handleNewChat = async () => {
        try {
            setError("");

            const response = await createConversation();
            const conversationId = response.data.conversationId;

            const newConversation = {
                id: conversationId,
                title: "New Chat"
            };

            setConversations((prev) => [
                newConversation,
                ...prev
            ]);

            setActiveConversation(conversationId);
            setMessages([]);
        } catch (err) {
            setError("Failed to create a new conversation.");
        }
    };

    const handleSendMessage = async () => {
        const message = input.trim();

        if (!message || sending) return;

        try {
            setSending(true);
            setError("");

            let conversationId = activeConversation;

            if (!conversationId) {
                const response = await createConversation();
                conversationId = response.data.conversationId;

                setActiveConversation(conversationId);
                setConversations((prev) => [
                    {
                        id: conversationId,
                        title: "New Chat"
                    },
                    ...prev
                ]);
            }

            setMessages((prev) => [
                ...prev,
                {
                    role: "user",
                    content: message
                }
            ]);

            setInput("");

            const response = await sendChatMessage(
                conversationId,
                message
            );

            setMessages((prev) => [
                ...prev,
                {
                    role: "assistant",
                    content: response.data.response
                }
            ]);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to generate AI response."
            );
        } finally {
            setSending(false);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };

    return (
        <div className="flex h-screen bg-gray-950 text-white">

            <aside className="w-72 shrink-0 border-r border-gray-800 bg-gray-900 p-4 flex flex-col">

                <h1 className="text-xl font-bold mb-6">
                    CP Doctor AI
                </h1>

                <button
                    onClick={handleNewChat}
                    className="w-full rounded-lg bg-blue-600 px-4 py-3 hover:bg-blue-700"
                >
                    + New Chat
                </button>

                <h2 className="mt-7 mb-3 text-sm text-gray-400">
                    Your Conversations
                </h2>

                <div className="flex-1 overflow-y-auto space-y-2">
                    {conversations.map((conversation) => (
                        <button
                            key={conversation.id}
                            onClick={() => loadMessages(conversation.id)}
                            className={`w-full rounded-lg px-3 py-3 text-left text-sm truncate ${
                                activeConversation === conversation.id
                                    ? "bg-gray-700"
                                    : "hover:bg-gray-800"
                            }`}
                        >
                            {conversation.title}
                        </button>
                    ))}
                </div>

                <div className="border-t border-gray-800 pt-4 text-xs text-gray-500">
                    Competitive Programming Assistant
                </div>

            </aside>

            <main className="flex flex-1 flex-col min-w-0">

                <header className="border-b border-gray-800 px-6 py-4">
                    <h2 className="font-semibold">
                        AI Assistant
                    </h2>
                    <p className="text-sm text-gray-400">
                        Ask anything about DSA and competitive programming.
                    </p>
                </header>

                <div className="flex-1 overflow-y-auto p-6">

                    {loading && (
                        <p className="text-center text-gray-400">
                            Loading conversation...
                        </p>
                    )}

                    {!loading && messages.length === 0 && (
                        <div className="flex h-full flex-col items-center justify-center text-center">
                            <h2 className="text-3xl font-bold">
                                How can I help you?
                            </h2>
                            <p className="mt-3 text-gray-400">
                                Ask questions about DSA, C++, algorithms or Codeforces.
                            </p>
                        </div>
                    )}

                    <div className="mx-auto max-w-3xl space-y-6">
                        {messages.map((message, index) => (
                            <div
                                key={message.id || index}
                                className={`flex ${
                                    message.role === "user"
                                        ? "justify-end"
                                        : "justify-start"
                                }`}
                            >
                                <div
                                    className={`max-w-[85%] rounded-xl px-5 py-3 whitespace-pre-wrap ${
                                        message.role === "user"
                                            ? "bg-blue-600"
                                            : "bg-gray-800"
                                    }`}
                                >
                                    {message.content}
                                </div>
                            </div>
                        ))}

                        {sending && (
                            <p className="text-sm text-gray-400">
                                CP Doctor AI is thinking...
                            </p>
                        )}
                    </div>

                    {error && (
                        <p className="mt-4 text-center text-red-400">
                            {error}
                        </p>
                    )}

                </div>

                <div className="border-t border-gray-800 p-4">
                    <div className="mx-auto flex max-w-3xl gap-3">

                        <textarea
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="Ask CP Doctor AI..."
                            rows={1}
                            className="flex-1 resize-none rounded-xl border border-gray-700 bg-gray-900 px-4 py-3 text-white outline-none focus:border-blue-500"
                        />

                        <button
                            onClick={handleSendMessage}
                            disabled={sending || !input.trim()}
                            className="rounded-xl bg-blue-600 px-6 py-3 hover:bg-blue-700 disabled:opacity-50"
                        >
                            Send
                        </button>

                    </div>

                    <p className="mt-2 text-center text-xs text-gray-500">
                        Enter to send · Shift + Enter for a new line
                    </p>
                </div>

            </main>

        </div>
    );
}

export default AIChat;
