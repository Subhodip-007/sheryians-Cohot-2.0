
import { chatModel } from "../model/chat.model.js";
import { messageModel } from "../model/message.model.js";
import mongoose from "mongoose";
import { generateChatTitle, generateResponseStream } from "../services/ai.service.js";

export const sendMessageController = async (req, res) => {
  let streamStarted = false;

  try {
    const { message, chat: chatId } = req.body || {};
    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({ message: "A message is required" });
    }

    let chat;
    if (chatId) {
      if (!mongoose.isValidObjectId(chatId)) {
        return res.status(400).json({ message: "Invalid chat ID" });
      }

      chat = await chatModel.findById(chatId);
      if (!chat) {
        return res.status(404).json({ message: "Chat does not exist" });
      }
      if (chat.user.toString() !== req.user.id) {
        return res.status(403).json({
          message: "Forbidden: You do not have permission to access this chat",
        });
      }
    } else {
      const title = await generateChatTitle(message);
      chat = await chatModel.create({
        user: req.user.id,
        title,
      });
    }

    const userMessage = await messageModel.create({
      chat: chat._id,
      content: message,
      role: "user",
    });
    const allMessages = await messageModel
      .find({ chat: chat._id })
      .sort({ createdAt: 1, _id: 1 });

    res.status(200).set({
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "X-Accel-Buffering": "no",
    });
    res.flushHeaders();
    streamStarted = true;

    const writeEvent = (event) => res.write(`${JSON.stringify(event)}\n`);
    writeEvent({ type: "start", chat, userMessage });

    let responseContent = "";
    for await (const content of generateResponseStream(allMessages)) {
      if (!content) continue;
      responseContent += content;
      writeEvent({ type: "token", content });
    }

    if (!responseContent.trim()) {
      throw new Error("The AI returned an empty response");
    }

    const aiMessage = await messageModel.create({
      chat: chat._id,
      content: responseContent,
      role: "ai",
    });
    writeEvent({ type: "done", aiMessage });
    return res.end();
  } catch (err) {
    console.error("Error in sendMessageController:", err);

    if (streamStarted) {
      if (!res.destroyed && !res.writableEnded) {
        res.write(
          `${JSON.stringify({
            type: "error",
            message: "Failed to generate response",
          })}\n`
        );
        return res.end();
      }
      return;
    }

    return res.status(500).json({
      message: "Failed to process message",
      error: err.message,
    });
  }
};
export const getChats = async (req, res) => {
  try {
    if (!req.user?.id) {
      return res.status(401).json({ message: "Unauthorized access" });
    }

    const chats = await chatModel.find({ user: req.user.id });

    return res.status(200).json({
      chats,
    });
  } catch (err) {
    console.error("Error in getChats:", err);
    return res.status(500).json({
      message: "Failed to fetch chats",
      error: err.message,
    });
  }
};

export const getMessages = async (req, res) => {
  try {
    const { chatId } = req.params;

    // 1. Ensure user is authenticated
    if (!req.user?.id) {
      return res.status(401).json({ message: "Unauthorized access" });
    }

    // 2. Check if the chat exists in the database
    const chat = await chatModel.findById(chatId);
    if (!chat) {
      return res.status(404).json({ message: "Chat does not exist" });
    }

    // 4. Check if the chat belongs to the logged-in user
    if (chat.user.toString() !== req.user.id) {
      return res.status(403).json({
        message: "Forbidden: You do not have permission to access this chat",
      });
    }

    // 5. Fetch messages for the verified chat
    const messages = await messageModel.find({ chat: chatId });

    return res.status(200).json({
      messages,
    });
  } catch (err) {
    console.error("Error in getMessages:", err);
    return res.status(500).json({
      message: "Failed to fetch messages",
      error: err.message,
    });
  }
};


export const deleteChat = async (req, res) => {
  try {
    const { chatId } = req.params;

    // 1. Ensure user is authenticated
    if (!req.user?.id) {
      return res.status(401).json({ message: "Unauthorized access" });
    }

    // 3. Check if the chat exists
    const chat = await chatModel.findById(chatId);
    if (!chat) {
      return res.status(404).json({ message: "Chat does not exist" });
    }

    // 4. Verify the chat belongs to the logged-in user
    if (chat.user.toString() !== req.user.id) {
      return res.status(403).json({
        message: "Forbidden: You do not have permission to delete this chat",
      });
    }
    // 5. Delete all associated messages and the chat itself
    await Promise.all([
      messageModel.deleteMany({ chat: chatId }),
      chatModel.findByIdAndDelete(chatId),
    ]);

    return res.status(200).json({
      message: "Chat deleted successfully",
      chatId,
    });
  } catch (err) {
    console.error("Error in deleteChat:", err);
    return res.status(500).json({
      message: "Failed to delete chat",
      error: err.message,
    });
  }
};
// right now every time  i send a message req a new chat with title is created of if i want to have folowup in same chat
/// now lets built a feature in which we type comething in input and ai decide the chat title by itself
// now to continue in same chat
//{
// message:""
// chatid:""
//}
