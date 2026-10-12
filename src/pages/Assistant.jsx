
import { useState } from "react"

const initialChats = [
  {
    id: 1,
    title: "Understanding similarity scores",
    messages: [
      {
        id: 1,
        sender: "assistant",
        text: "Hello. I can help you understand plagiarism reports, similarity scores, and academic writing concerns.",
      },
    ],
  },
  {
    id: 2,
    title: "Academic writing help",
    messages: [
      {
        id: 2,
        sender: "assistant",
        text: "How can I help with your academic writing?",
      },
    ],
  },
]

function createChatTitle(text) {
  const title = text.trim().replace(/\s+/g, " ")

  return title.length > 30
    ? `${title.slice(0, 30)}...`
    : title
}

export default function Assistant() {
  const [chats, setChats] = useState(initialChats)
  const [activeChatId, setActiveChatId] = useState(initialChats[0].id)
  const [message, setMessage] = useState("")

  const activeChat = chats.find(
    (chat) => chat.id === activeChatId
  )

  function handleNewChat() {
    const id = Date.now()

    setChats((currentChats) => [
      {
        id,
        title: "New conversation",
        messages: [
          {
            id: id + 1,
            sender: "assistant",
            text: "Hello. What would you like to know about plagiarism or academic writing?",
          },
        ],
      },
      ...currentChats,
    ])

    setActiveChatId(id)
    setMessage("")
  }

  function handleSubmit(event) {
    event.preventDefault()

    const trimmedMessage = message.trim()

    if (!trimmedMessage || !activeChat) return

    const timestamp = Date.now()

    setChats((currentChats) =>
      currentChats.map((chat) => {
        if (chat.id !== activeChatId) return chat

        return {
          ...chat,
          title:
            chat.title === "New conversation"
              ? createChatTitle(trimmedMessage)
              : chat.title,
          messages: [
            ...chat.messages,
            {
              id: timestamp,
              sender: "user",
              text: trimmedMessage,
            },
            {
              id: timestamp + 1,
              sender: "assistant",
              text: "This is a demo response. The AI service will be connected later.",
            },
          ],
        }
      })
    )

    setMessage("")
  }

  return (
    <main className="assistant-page">
      <div className="assistant-workspace">
        <aside
          className="conversation-history"
          aria-label="Chat history"
        >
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
            Chat history
          </p>

          <div className="conversation-list">
            {chats.map((chat) => (
              <button
                key={chat.id}
                className={
                  chat.id === activeChatId
                    ? "conversation-item active"
                    : "conversation-item"
                }
                type="button"
                onClick={() => setActiveChatId(chat.id)}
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
              Demo mode
            </span>
          </header>

          <div
            className="assistant-messages"
            aria-live="polite"
          >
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
                  {item.sender === "user"
                    ? "You"
                    : "PDS Assistant"}
                </span>

                <p>{item.text}</p>
              </article>
            ))}
          </div>

          <form
            className="assistant-message-form"
            onSubmit={handleSubmit}
          >
            <label
              className="sr-only"
              htmlFor="assistant-message"
            >
              Message
            </label>

            <textarea
              id="assistant-message"
              value={message}
              onChange={(event) =>
                setMessage(event.target.value)
              }
              placeholder="Ask a question..."
              rows={2}
            />

            <button
              className="primary-button"
              type="submit"
            >
              Send
            </button>
          </form>
        </section>
      </div>
    </main>
  )
}
