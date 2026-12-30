
import { useEffect, useRef, useState } from "react";
import {
    createConversation,
    getConversations,
    getMessages,
    sendChatMessage,
    deleteConversation
} from "../services/api";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import "highlight.js/styles/github-dark.css";
import { FaExpand, FaCompress, FaTimes } from "react-icons/fa";
import "katex/dist/katex.min.css";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
function AIChat({
    isOpen = true,
    isFullscreen = true,
    onClose = () => { },
    onToggleFullscreen = () => { }
}) {
    const [conversations, setConversations] = useState([]);
    const [activeConversation, setActiveConversation] = useState(null);
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [sending, setSending] = useState(false);
    const [error, setError] = useState("");
    const [failedMessage, setFailedMessage] = useState("");
    const sendingRef = useRef(false);
    const messagesContainerRef = useRef(null);
    const [deleteConfirmation, setDeleteConfirmation] = useState(null);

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
    useEffect(() => {
        const container = messagesContainerRef.current;

        if (!container) return;

        const frame = requestAnimationFrame(() => {
            container.scrollTo({
                top: container.scrollHeight,
                behavior: "smooth"
            });
        });

        return () => cancelAnimationFrame(frame);
    }, [messages, sending]);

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

        const isFirstMessage = messages.length === 0;

        sendingRef.current = true;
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
            if (isFirstMessage) {
                const title = message.replace(/\s+/g, " ").slice(0, 40);

                setConversations((prev) =>
                    prev.map((conversation) =>
                        conversation.id === conversationId
                            ? { ...conversation, title }
                            : conversation
                    )
                );
            }
        } catch (err) {
            setFailedMessage(message);
            setError(
                err.response?.data?.message ||
                "Failed to generate AI response."
            );
        } finally {
            sendingRef.current = false;
            setSending(false);
        }
    };

    const handleRetry = async () => {
        if (!failedMessage || sendingRef.current) return;

        const message = failedMessage;

        try {
            sendingRef.current = true;
            setSending(true);
            setError("");

            const response = await sendChatMessage(
                activeConversation,
                message
            );

            setMessages((prev) => [
                ...prev,
                {
                    role: "assistant",
                    content: response.data.response
                }
            ]);
            setFailedMessage("");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Retry failed. Please try again."
            );
        } finally {
            sendingRef.current = false;
            setSending(false);
        }
    };
    const handleDeleteConversation = async (conversationId) => {
        try {
            console.log("Sending delete request:", conversationId);

            const response = await deleteConversation(conversationId);

            console.log("Delete response:", response.status, response.data);

            const updatedConversations = conversations.filter(
                (conversation) => conversation.id !== conversationId
            );

            setConversations(updatedConversations);

            if (activeConversation === conversationId) {
                if (updatedConversations.length > 0) {
                    await loadMessages(updatedConversations[0].id);
                } else {
                    setActiveConversation(null);
                    setMessages([]);
                }
            }
        } catch (err) {
            console.error("Delete error:", err.response?.status, err.response?.data || err.message);
            setError("Failed to delete conversation.");
        }
    };
    const handleKeyDown = (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };

    return (
        <div
            className={`${isFullscreen
                ? "fixed inset-0 z-[100] h-screen w-screen"
                : "fixed inset-x-0 bottom-0 z-[100] h-[85vh] w-full sm:inset-x-auto sm:bottom-6 sm:right-6 sm:h-[90vh] sm:w-[90vw] lg:w-[30vw] sm:min-w-0"
                } ${isOpen ? "flex" : "hidden"} overflow-hidden bg-gray-950 text-white shadow-2xl ${isFullscreen ? "" : "rounded-2xl border border-gray-700"
                }`}
        >

            {isFullscreen && (
                <aside className="w-40 shrink-0 border-r border-gray-800 bg-gray-900 p-2 flex flex-col sm:w-60 sm:p-4">

                    <h1 className="text-sm font-bold mb-4 sm:text-xl sm:mb-6">
                        CP Doctor AI
                    </h1>

                    <button
                        onClick={handleNewChat}
                        className="w-full rounded-lg bg-blue-600 px-2 py-2 text-sm hover:bg-blue-700 sm:px-4 sm:py-3"
                    >
                        + New Chat
                    </button>

                    <h2 className="mt-6 mb-2 text-sm text-gray-400">
                        Your Conversations
                    </h2>

                    <div className="flex-1 overflow-y-auto space-y-1">
                        {conversations.length === 0 ? (
                            <p className="px-2 py-6 text-center text-sm text-gray-500">
                                No conversations yet.
                                <span className="mt-1 block">
                                    Start a new chat to begin!
                                </span>
                            </p>
                        ) : (
                            conversations.map((conversation) => (
                                <div
                                    key={conversation.id}
                                    className={`group flex items-center gap-2 rounded-lg border px-3 py-2 transition-colors ${activeConversation === conversation.id
                                        ? "border-blue-500/40 bg-blue-500/15 text-white"
                                        : "border-transparent text-gray-400 hover:bg-gray-800 hover:text-white"
                                        }`}
                                >
                                    <button
                                        onClick={() => loadMessages(conversation.id)}
                                        className="min-w-0 flex-1 truncate text-left text-sm"
                                    >
                                        {conversation.title}
                                    </button>

                                    <button
                                        onClick={() => setDeleteConfirmation(conversation.id)}
                                        className="shrink-0 rounded px-2 py-1 text-sm text-gray-500 opacity-0 transition-all hover:bg-red-500/15 hover:text-red-400 group-hover:opacity-100 focus:opacity-100"
                                        title="Delete conversation"
                                        aria-label={`Delete ${conversation.title}`}
                                    >
                                        ×
                                    </button>
                                </div>
                            ))
                        )}
                    </div>

                    {deleteConfirmation !== null && (
                        <div className="mt-3 rounded-lg border border-gray-700 bg-gray-800 p-3">
                            <p className="text-sm text-white">
                                Delete this conversation?
                            </p>

                            <p className="mt-1 text-xs text-gray-400">
                                This action cannot be undone.
                            </p>

                            <div className="mt-3 flex justify-end gap-2">
                                <button
                                    onClick={() => setDeleteConfirmation(null)}
                                    className="rounded-md px-3 py-1.5 text-xs text-gray-400 hover:bg-gray-700 hover:text-white"
                                >
                                    Cancel
                                </button>

                                <button
                                    onClick={async () => {
                                        const conversationId = deleteConfirmation;
                                        setDeleteConfirmation(null);
                                        await handleDeleteConversation(conversationId);
                                    }}
                                    className="rounded-md bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700"
                                >
                                    Delete
                                </button>
                            </div>
                        </div>
                    )}

                    <div className="border-t border-gray-800 pt-4 text-xs text-gray-500">
                        Competitive Programming Assistant
                    </div>

                </aside>
            )}

            <main className="flex flex-1 flex-col min-w-0 min-h-0">

                <header className="flex items-center justify-between border-b border-gray-800 px-6 py-4">
                    <div>
                        <h2 className="font-semibold">
                            AI Assistant
                        </h2>
                        <p className="text-sm text-gray-400">
                            Ask anything about DSA and competitive programming.
                        </p>
                    </div>


                    <div className="flex items-center gap-2">
                        {!isFullscreen && (
                            <button
                                onClick={handleNewChat}
                                className="rounded-lg bg-blue-600 px-3 py-2 text-sm text-white hover:bg-blue-700"
                            >
                                + New Chat
                            </button>
                        )}
                        <button
                            onClick={onToggleFullscreen}
                            className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-gray-800 hover:text-white"
                            title={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
                            aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
                        >
                            {isFullscreen ? (
                                <FaCompress size={18} />
                            ) : (
                                <FaExpand size={18} />
                            )}
                        </button>

                        <button
                            onClick={onClose}
                            className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-red-500/15 hover:text-red-400"
                            title="Close chat"
                            aria-label="Close chat"
                        >
                            <FaTimes size={18} />
                        </button>
                    </div>

                </header>

                <div
                    ref={messagesContainerRef}
                    className="flex-1 min-h-0 overflow-y-auto p-6"
                >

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

                            <div className="mt-8 grid w-full max-w-2xl grid-cols-1 gap-3 sm:grid-cols-3">
                                <button
                                    onClick={() => setInput("Explain binary search in C++ with an example.")}
                                    className="rounded-xl border border-gray-700 bg-gray-900 p-4 text-left text-sm text-gray-300 transition-colors hover:border-blue-500 hover:bg-gray-800"
                                >
                                    <span className="mb-2 block text-lg">💡</span>
                                    **Learn DSA**
                                    <span className="mt-1 block text-xs text-gray-500">
                                        Explain a DSA concept with examples.
                                    </span>
                                </button>

                                <button
                                    onClick={() => setInput("Analyze my Codeforces performance and suggest areas to improve.")}
                                    className="rounded-xl border border-gray-700 bg-gray-900 p-4 text-left text-sm text-gray-300 transition-colors hover:border-blue-500 hover:bg-gray-800"
                                >
                                    <span className="mb-2 block text-lg">📊</span>
                                    **Analyze Performance**
                                    <span className="mt-1 block text-xs text-gray-500">
                                        Understand my Codeforces progress.
                                    </span>
                                </button>

                                <button
                                    onClick={() => setInput("Recommend Codeforces problems based on my weak topics.")}
                                    className="rounded-xl border border-gray-700 bg-gray-900 p-4 text-left text-sm text-gray-300 transition-colors hover:border-blue-500 hover:bg-gray-800"
                                >
                                    <span className="mb-2 block text-lg">🎯</span>
                                    **Practice Problems**
                                    <span className="mt-1 block text-xs text-gray-500">
                                        Get personalized problem recommendations.
                                    </span>
                                </button>
                            </div>
                        </div>
                    )}

                    <div className="mx-auto max-w-3xl space-y-6">
                        {messages.map((message, index) => (
                            <div
                                key={message.id || index}
                                className={`flex ${message.role === "user"
                                    ? "justify-end"
                                    : "justify-start"
                                    }`}
                            >
                                <div
                                    className={`max-w-[85%] rounded-xl px-5 py-3 whitespace-pre-wrap ${message.role === "user"
                                        ? "bg-blue-600"
                                        : "bg-gray-800"
                                        }`}
                                >
                                    {message.role === "assistant" ? (
                                        <ReactMarkdown
                                            remarkPlugins={[remarkGfm, remarkMath]}
                                            rehypePlugins={[rehypeHighlight, rehypeKatex]}
                                            components={{
                                                h1: ({ children }) => <h1 className="mb-3 mt-4 text-2xl font-bold">{children}</h1>,
                                                h2: ({ children }) => <h2 className="mb-3 mt-4 text-xl font-bold">{children}</h2>,
                                                h3: ({ children }) => <h3 className="mb-2 mt-3 text-lg font-semibold">{children}</h3>,
                                                p: ({ children }) => <p className="mb-3 leading-7">{children}</p>,
                                                ul: ({ children }) => <ul className="mb-3 list-disc space-y-1 pl-6">{children}</ul>,
                                                ol: ({ children }) => <ol className="mb-3 list-decimal space-y-1 pl-6">{children}</ol>,
                                                li: ({ children }) => <li>{children}</li>,
                                                pre: ({ children }) => (
                                                    <div className="relative my-4">
                                                        <button
                                                            onClick={() => {
                                                                const code = children?.props?.children || "";
                                                                navigator.clipboard.writeText(code);
                                                            }}
                                                            className="absolute right-2 top-2 rounded bg-gray-700 px-3 py-1 text-xs hover:bg-gray-600"
                                                        >
                                                            Copy
                                                        </button>
                                                        <pre className="overflow-x-auto rounded-lg bg-gray-950 p-4 pt-10 text-sm">
                                                            {children}
                                                        </pre>
                                                    </div>
                                                ),
                                                code: ({ children, className }) => <code className={className}>{children}</code>,
                                                table: ({ children }) => <table className="my-4 w-full border-collapse text-sm">{children}</table>,
                                                th: ({ children }) => <th className="border border-gray-600 bg-gray-700 p-2 text-left">{children}</th>,
                                                td: ({ children }) => <td className="border border-gray-600 p-2">{children}</td>
                                            }}
                                        >
                                            {message.content}
                                        </ReactMarkdown>
                                    ) : (
                                        message.content
                                    )}
                                </div>
                            </div>
                        ))}

                        {sending && (
                            <div className="flex justify-start">
                                <div className="flex items-center gap-3 rounded-xl bg-gray-800 px-5 py-4">
                                    <div className="flex gap-1">
                                        <span className="h-2 w-2 animate-bounce rounded-full bg-blue-400"></span>
                                        <span className="h-2 w-2 animate-bounce rounded-full bg-blue-400 [animation-delay:150ms]"></span>
                                        <span className="h-2 w-2 animate-bounce rounded-full bg-blue-400 [animation-delay:300ms]"></span>
                                    </div>
                                    <span className="text-sm text-gray-400">
                                        CP Doctor AI is thinking...
                                    </span>
                                </div>
                            </div>
                        )}
                    </div>

                    {error && (
                        <div className="mt-4 flex flex-col items-center gap-2">
                            <p className="text-center text-red-400">
                                {error}
                            </p>

                            {failedMessage && (
                                <button
                                    onClick={handleRetry}
                                    disabled={sending}
                                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm hover:bg-blue-700 disabled:opacity-50"
                                >
                                    Retry
                                </button>
                            )}
                        </div>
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
                            className="flex-1 min-w-0 max-h-32 resize-none overflow-y-auto rounded-xl border border-gray-700 bg-gray-900 px-4 py-3 text-sm leading-relaxed text-white outline-none transition-colors placeholder:text-gray-500 focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30"
                        />

                        <button
                            onClick={handleSendMessage}
                            disabled={sending || !input.trim()}
                            className="shrink-0 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700 active:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {sending ? "Sending..." : "Send"}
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
