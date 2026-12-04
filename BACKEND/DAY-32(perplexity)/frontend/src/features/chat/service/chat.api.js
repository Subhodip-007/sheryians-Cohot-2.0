import axios from "axios";

const api = axios.create({
    baseURL: "http://localhost:3000",
    withCredentials: true
});

export const sendMessage = async ({ message, chatId, onEvent }) => {
    const response = await fetch(`${api.defaults.baseURL}/api/chats/message`, {
        method: "POST",
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ message, chat: chatId }),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to send message");
    }

    if (!response.body) {
        throw new Error("Streaming is not supported by this browser");
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let completionEvent = null;

    const processLine = async (line) => {
        if (!line.trim()) return;

        let event;
        try {
            event = JSON.parse(line);
        } catch {
            throw new Error("Received an invalid streaming response");
        }

        if (event.type === "error") {
            throw new Error(event.message || "Failed to generate response");
        }

        if (event.type === "done") {
            completionEvent = event;
        }
        await onEvent?.(event);
    };

    while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";
        for (const line of lines) {
            await processLine(line);
        }
    }

    buffer += decoder.decode();
    await processLine(buffer);

    if (!completionEvent) {
        throw new Error("The response stream ended before completion");
    }

    return completionEvent;
};

// GET /chats
export const getChats = async () => {
    try {
        const response = await api.get("/api/chats/chats");
        return response.data;
    } catch (err) {
        return err;
    }
};

// GET /:chatId/messages
export const getMessages = async (chatId) => {
    try {
        const response = await api.get(`/api/chats/${chatId}/messages`);
        return response.data;
    } catch (err) {
        return err;
    }
};

// DELETE /delete/:chatId
export const deleteChat = async (chatId) => {
    try {
        const response = await api.delete(`/api/chats/delete/${chatId}`);
        return response.data;
    } catch (err) {
        return err;
    }
};