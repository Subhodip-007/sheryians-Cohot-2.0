import { useEffect, useRef, useState } from "react";
import { askAiArena, checkServerHealth } from "../services/arenaApi";
import { createDemoReply, INITIAL_CHATS } from "../services/sampleData";

/**
 * LAYER 2: HOOKS (State & Flow Logic)
 * -----------------------------------
 * Manages chat sessions, loading state, API status, and sending messages.
 */
export function useArenaChat() {
  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isApiOnline, setIsApiOnline] = useState(false);

  const idCounter = useRef(1);
  const activeChat = chats.find((chat) => chat.id === activeChatId) || chats[0];

  useEffect(() => {
    let ignore = false;

    async function verifyBackend() {
      const online = await checkServerHealth();
      if (!ignore) {
        setIsApiOnline(online);
      }
    }

    verifyBackend();
    return () => {
      ignore = true;
    };
  }, []);

  function createNewChat() {
    const nextId = `chat-${idCounter.current++}`;
    const newChat = {
      id: nextId,
      title: "New chat",
      messages: [],
    };
    setChats((prev) => [newChat, ...prev]);
    setActiveChatId(nextId);
  }

  function deleteChat(chatId) {
    setChats((prev) => {
      if (prev.length <= 1) return prev;
      const updated = prev.filter((chat) => chat.id !== chatId);
      if (activeChatId === chatId) {
        setActiveChatId(updated[0].id);
      }
      return updated;
    });
  }

  function addTurnToActiveChat(turn) {
    setChats((prev) =>
      prev.map((chat) => {
        if (chat.id !== activeChatId) return chat;

        const title =
          chat.messages.length === 0 ? turn.problem.slice(0, 44) : chat.title;

        return {
          ...chat,
          title,
          messages: [...chat.messages, turn],
        };
      })
    );
  }

  async function sendMessage(text) {
    const prompt = text.trim();
    if (!prompt || isLoading) return;

    setIsLoading(true);
    const turnId = `turn-${idCounter.current++}`;

    try {
      const result = await askAiArena(prompt);
      setIsApiOnline(true);
      addTurnToActiveChat({ id: turnId, ...result });
    } catch {
      setIsApiOnline(false);
      addTurnToActiveChat(createDemoReply(prompt, turnId));
    } finally {
      setIsLoading(false);
    }
  }

  return {
    chats,
    activeChat,
    activeChatId,
    isLoading,
    isApiOnline,
    setActiveChatId,
    createNewChat,
    deleteChat,
    sendMessage,
  };
}
