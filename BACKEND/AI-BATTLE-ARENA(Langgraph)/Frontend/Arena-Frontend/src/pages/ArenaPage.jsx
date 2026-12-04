import { useEffect, useRef } from "react";
import ChatHeader from "../components/ChatHeader";
import ChatSidebar from "../components/ChatSidebar";
import JudgeCard from "../components/JudgeCard";
import MessageInput from "../components/MessageInput";
import SolutionCard from "../components/SolutionCard";
import { useArenaChat } from "../hooks/useArenaChat";

/**
 * LAYER 4: PAGES (ArenaPage)
 * --------------------------
 * Connects Layer 2 (useArenaChat hook) with Layer 3 (UI components)
 * to render the complete desktop AI Chat Arena screen.
 */
export default function ArenaPage() {
  const {
    chats,
    activeChat,
    activeChatId,
    isLoading,
    isApiOnline,
    setActiveChatId,
    createNewChat,
    deleteChat,
    sendMessage,
  } = useArenaChat();

  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeChat?.messages?.length, isLoading]);

  const messageCount = activeChat?.messages?.length ?? 0;

  return (
    <div className="arena-shell">
      <ChatSidebar
        chats={chats}
        activeChatId={activeChatId}
        isApiOnline={isApiOnline}
        onSelectChat={setActiveChatId}
        onNewChat={createNewChat}
        onDeleteChat={deleteChat}
      />

      <div className="main-area">
        <ChatHeader title={activeChat?.title} onNewChat={createNewChat} />

        <main className="feed">
          {messageCount === 0 ? (
            <div className="empty-state">
              <h1>Ask anything.</h1>
              <p>Compare Solution 1 and Solution 2 with a Judge recommendation.</p>
            </div>
          ) : (
            activeChat.messages.map((turn) => {
              const s1Score = Number(turn.judge?.solution_1_score ?? 0);
              const s2Score = Number(turn.judge?.solution_2_score ?? 0);
              const isTie = s1Score === s2Score;

              return (
                <section key={turn.id} className="turn-block">
                  <div className="user-prompt-box">
                    <span className="user-tag">You</span>
                    <p className="user-prompt-text">{turn.problem}</p>
                  </div>

                  <div className="solutions-grid">
                    <SolutionCard
                      label="Solution 1"
                      modelName="Mistral"
                      content={turn.solution_1}
                      score={s1Score}
                      isRecommended={s1Score >= s2Score}
                      isTie={isTie}
                    />
                    <SolutionCard
                      label="Solution 2"
                      modelName="Cohere"
                      content={turn.solution_2}
                      score={s2Score}
                      isRecommended={s2Score > s1Score}
                      isTie={false}
                    />
                  </div>

                  <JudgeCard judge={turn.judge} />
                </section>
              );
            })
          )}

          {isLoading && (
            <div className="loading-grid">
              <div className="loading-card">
                <div className="loading-bar" style={{ width: "35%" }} />
                <div className="loading-bar" style={{ width: "85%" }} />
                <div className="loading-bar" style={{ width: "60%" }} />
              </div>
              <div className="loading-card">
                <div className="loading-bar" style={{ width: "35%" }} />
                <div className="loading-bar" style={{ width: "85%" }} />
                <div className="loading-bar" style={{ width: "60%" }} />
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </main>

        <MessageInput isLoading={isLoading} onSend={sendMessage} />
      </div>
    </div>
  );
}