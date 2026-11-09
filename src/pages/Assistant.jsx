import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkBreaks from "remark-breaks";
import toast from "react-hot-toast";
import { askAssistant, getThreadMessages, getThreads } from "../api/assistant";
import '../styles/assistant.css';

const GREETING =
  "Hello. I can help you understand plagiarism reports, similarity scores, and academic writing concerns.";

const NEW_TITLE = "New conversation";
const TITLE_WORDS = 5;
const TITLE_MAX_LENGTH = 32;

function createChat() {
  const id = `draft-${Date.now()}`;

  return {
    id,
    threadId: null,
    title: NEW_TITLE,
    loaded: true,
    loading: false,
    messages: [
      {
        id: `${id}-greeting`,
        sender: "assistant",
        text: GREETING,
      },
    ],
  };
}

function createChatTitle(text) {
  const clean = String(text ?? "")
    .replace(/[`*_#>[\]]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!clean) return NEW_TITLE;

  const words = clean.split(" ");
  let title = words.slice(0, TITLE_WORDS).join(" ");
  let isCut = words.length > TITLE_WORDS;

  if (title.length > TITLE_MAX_LENGTH) {
    title = title.slice(0, TITLE_MAX_LENGTH);
    isCut = true;
  }

  title = title.replace(/[,;:\s]+$/, "");
  title = title.charAt(0).toUpperCase() + title.slice(1);

  return isCut ? `${title}...` : title;
}

function errorMessage(error, fallback) {
  return error?.response?.data?.message || error?.message || fallback;
}

function normalizeReply(text) {
  return text.replace(/\\n/g, "\n");
}

function timeOf(value) {
  const time = new Date(
    value?.updated_at ||
      value?.updatedAt ||
      value?.created_at ||
      value?.createdAt ||
      0,
  ).getTime();

  return Number.isNaN(time) ? 0 : time;
}

function threadToChat(thread) {
  const threadId = thread.id || thread._id || thread.threadId;

  return {
    id: threadId,
    threadId,
    title: createChatTitle(thread.title),
    loaded: false,
    loading: false,
    messages: [],
  };
}

function toMessages(rows) {
  return [...rows]
    .sort((a, b) => timeOf(a) - timeOf(b))
    .map((row, index) => ({
      id: row.id || row._id || `${index}-${row.role}`,
      sender: row.role === "user" ? "user" : "assistant",
      text:
        row.role === "user"
          ? String(row.content ?? "")
          : normalizeReply(String(row.content ?? "")),
    }));
}

export default function Assistant() {
  const [chats, setChats] = useState(() => [createChat()]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [message, setMessage] = useState("");
  const [sendingChatId, setSendingChatId] = useState(null);
  const [historyLoading, setHistoryLoading] = useState(true);

  const messagesEndRef = useRef(null);

  const currentChatId = activeChatId ?? chats[0]?.id;
  const activeChat = chats.find((chat) => chat.id === currentChatId);

  const isSending = sendingChatId === currentChatId;
  const isLoadingChat = Boolean(activeChat?.loading);

  useEffect(() => {
    let active = true;

    async function loadHistory() {
      try {
        const threads = await getThreads();

        if (!active) return;

        const savedChats = [...threads]
          .sort((a, b) => timeOf(b) - timeOf(a))
          .map(threadToChat)
          .filter((chat) => chat.threadId);

        setChats((currentChats) => {
          const knownThreadIds = new Set(
            currentChats.map((chat) => chat.threadId).filter(Boolean),
          );

          return [
            ...currentChats,
            ...savedChats.filter((chat) => !knownThreadIds.has(chat.threadId)),
          ];
        });
      } catch (error) {
        if (active) {
          toast.error(errorMessage(error, "Unable to load your chat history."));
        }
      } finally {
        if (active) setHistoryLoading(false);
      }
    }

    loadHistory();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [activeChat?.messages.length, isSending, isLoadingChat]);

  function updateChat(chatId, updater) {
    setChats((currentChats) =>
      currentChats.map((chat) => (chat.id === chatId ? updater(chat) : chat)),
    );
  }

  async function handleSelectChat(chat) {
    setActiveChatId(chat.id);

    if (!chat.threadId || chat.loaded || chat.loading) {
      return;
    }

    updateChat(chat.id, (current) => ({
      ...current,
      loading: true,
    }));

    try {
      const rows = await getThreadMessages(chat.threadId);

      updateChat(chat.id, (current) => ({
        ...current,
        loaded: true,
        loading: false,
        messages: toMessages(rows),
      }));
    } catch (error) {
      updateChat(chat.id, (current) => ({
        ...current,
        loading: false,
      }));

      toast.error(errorMessage(error, "Unable to load this conversation."));
    }
  }

  function handleNewChat() {
    const chat = createChat();

    setChats((currentChats) => [chat, ...currentChats]);
    setActiveChatId(chat.id);
    setMessage("");
  }

  async function sendMessage() {
    const question = message.trim();

    if (!question || !activeChat || isSending || isLoadingChat) {
      return;
    }

    const chatId = activeChat.id;
    const threadId = activeChat.threadId;

    updateChat(chatId, (chat) => ({
      ...chat,
      title: chat.title === NEW_TITLE ? createChatTitle(question) : chat.title,
      messages: [
        ...chat.messages,
        {
          id: `user-${Date.now()}`,
          sender: "user",
          text: question,
        },
      ],
    }));

    setMessage("");
    setSendingChatId(chatId);

    try {
      const data = await askAssistant(question, threadId);
      const reply = normalizeReply(String(data?.response ?? "").trim());

      updateChat(chatId, (chat) => ({
        ...chat,
        threadId: data?.threadId || chat.threadId,
        messages: [
          ...chat.messages,
          {
            id: `assistant-${Date.now()}`,
            sender: "assistant",
            text: reply || "The assistant did not return a response.",
          },
        ],
      }));
    } catch (error) {
      toast.error(
        errorMessage(error, "Unable to get a response from the assistant."),
      );
    } finally {
      setSendingChatId(null);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    sendMessage();
  }

  function handleKeyDown(event) {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing &&
      event.keyCode !== 229
    ) {
      event.preventDefault();
      sendMessage();
    }
  }

  return (
    <main className="assistant-page">
      <div className="assistant-workspace">
        <aside className="conversation-history" aria-label="Chat history">
          <div className="conversation-history-header">
            <h1>Conversations</h1>

            <button
              className="new-chat-button"
              type="button"
              onClick={handleNewChat}
            >
              New chat
            </button>
          </div>

          <p className="conversation-history-label">
            {historyLoading ? "Loading history..." : "Chat history"}
          </p>

          <div className="conversation-list">
            {chats.map((chat) => (
              <button
                key={chat.id}
                className={
                  chat.id === currentChatId
                    ? "conversation-item active"
                    : "conversation-item"
                }
                type="button"
                onClick={() => handleSelectChat(chat)}
              >
                <span>{chat.title}</span>
              </button>
            ))}
          </div>
        </aside>

        <section className="assistant-conversation">
          <header className="assistant-conversation-header">
            <div>
              <h2>{activeChat?.title || "AI Assistant"}</h2>
              <p>
                Ask questions about plagiarism, reports, and academic writing.
              </p>
            </div>

            <span className="assistant-mode">
              {isSending ? "Thinking..." : "Online"}
            </span>
          </header>

          <div className="assistant-messages" aria-live="polite">
            {isLoadingChat && (
              <article className="assistant-message bot-message">
                <span className="message-sender">PDS Assistant</span>
                <p>Loading conversation...</p>
              </article>
            )}

            {activeChat?.messages.map((item) => (
              <article
                key={item.id}
                className={
                  item.sender === "user"
                    ? "assistant-message user-message"
                    : "assistant-message bot-message"
                }
              >
                <span className="message-sender">
                  {item.sender === "user" ? "You" : "PDS Assistant"}
                </span>

                {item.sender === "user" ? (
                  <p>{item.text}</p>
                ) : (
                  <div className="message-content">
                    <ReactMarkdown remarkPlugins={[remarkGfm, remarkBreaks]}>
                      {item.text}
                    </ReactMarkdown>
                  </div>
                )}
              </article>
            ))}

            {isSending && (
              <article className="assistant-message bot-message">
                <span className="message-sender">PDS Assistant</span>
                <p>Thinking...</p>
              </article>
            )}

            <div ref={messagesEndRef} />
          </div>

          <form className="assistant-message-form" onSubmit={handleSubmit}>
            <label className="sr-only" htmlFor="assistant-message">
              Message
            </label>

            <textarea
              id="assistant-message"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask a question..."
              rows={2}
              disabled={isSending || isLoadingChat}
            />

            <button
              className="primary-button"
              type="submit"
              disabled={isSending || isLoadingChat || !message.trim()}
            >
              {isSending ? "Sending..." : "Send"}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
