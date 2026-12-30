"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowUp, RotateCcw, X } from "lucide-react";
import Avatar from "@/assets/profile-badge.webp";
import AnswerText from "./AnswerText";
import {
  askAssistant,
  GREETING,
  SUGGESTIONS,
  type ChatMessage,
} from "./assistant";

type Message = ChatMessage & {
  id: number;
  /** An error shown in the chat. It is not sent to the AI. */
  failed?: boolean;
};

const iconButton =
  "grid size-10 cursor-pointer place-items-center rounded-full text-gray-600 transition-colors duration-300 outline-none hover:bg-indigo-50 hover:text-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-gray-600";

interface ChatPanelProps {
  onClose: () => void;
  onContact: () => void;
}

export default function ChatPanel({ onClose, onContact }: ChatPanelProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [waiting, setWaiting] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const requestRef = useRef<AbortController | null>(null);

  useEffect(() => {
    // On phones this would open the keyboard over the suggestions
    if (window.matchMedia("(pointer: fine)").matches) inputRef.current?.focus();
    return () => requestRef.current?.abort();
  }, []);

  const count = messages.length;
  useEffect(() => {
    const list = listRef.current;
    list?.scrollTo({ top: list.scrollHeight, behavior: "smooth" });
  }, [count]);

  useEffect(() => {
    // Follow the answer while it is written, unless the visitor scrolled up
    const list = listRef.current;
    if (!list) return;
    const below = list.scrollHeight - list.scrollTop - list.clientHeight;
    if (below < 100) list.scrollTop = list.scrollHeight;
  }, [messages]);

  const send = async (text: string) => {
    const question = text.trim();
    if (!question || waiting) return;

    const request = new AbortController();
    requestRef.current = request;
    const asked: Message[] = [
      ...messages,
      { id: messages.length, role: "user", content: question },
    ];
    const show = (content: string, failed = false) => {
      if (request.signal.aborted) return;
      setMessages([
        ...asked,
        { id: asked.length, role: "assistant", content, failed },
      ]);
    };

    setMessages(asked);
    setDraft("");
    setWaiting(true);
    try {
      await askAssistant(forAssistant(asked), show, request.signal);
    } catch (error) {
      const reason =
        error instanceof Error && error.name === "Error"
          ? error.message
          : "The connection was lost.";
      show(`${reason} You can also use [the contact form](#contact).`, true);
    }
    if (!request.signal.aborted) setWaiting(false);
  };

  const startAgain = () => {
    requestRef.current?.abort();
    setMessages([]);
    setDraft("");
    setWaiting(false);
  };

  const isNew = count === 0;
  const isWriting = waiting && messages.at(-1)?.role === "assistant";

  return (
    <div className="flex h-full flex-col">
      <header className="flex shrink-0 items-center gap-3 border-b border-gray-200 py-3 pr-3 pl-4">
        <Image
          src={Avatar}
          alt=""
          sizes="44px"
          className="size-11 rounded-full bg-indigo-50 object-cover object-top"
        />
        <div className="min-w-0 flex-1">
          <h2 className="truncate font-semibold text-gray-900">
            Rakkesh&apos;s assistant
          </h2>
          <p className="truncate text-sm text-gray-500">
            Ask about work and skills
          </p>
        </div>
        <button
          type="button"
          aria-label="Start a new chat"
          title="Start a new chat"
          disabled={isNew}
          onClick={startAgain}
          className={iconButton}
        >
          <RotateCcw size={18} />
        </button>
        <button
          type="button"
          aria-label="Close chat"
          onClick={onClose}
          className={iconButton}
        >
          <X size={20} />
        </button>
      </header>

      <div
        ref={listRef}
        role="log"
        aria-busy={waiting}
        aria-label="Messages"
        className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-5"
      >
        <Bubble role="assistant">{GREETING}</Bubble>
        {messages.map(({ id, role, content }) => (
          <Bubble key={id} role={role}>
            {role === "user" ? (
              content
            ) : (
              <AnswerText
                text={content}
                writing={isWriting && id === count - 1}
                onContact={onContact}
              />
            )}
          </Bubble>
        ))}
        {waiting && !isWriting && <Typing />}

        {isNew && (
          <ul className="flex flex-col items-start gap-2 pt-2">
            {SUGGESTIONS.map((question, i) => (
              <motion.li
                key={question}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.2 + i * 0.06 }}
              >
                <button
                  type="button"
                  onClick={() => send(question)}
                  className="min-h-11 cursor-pointer rounded-full border border-indigo-200 px-4 py-2 text-left text-sm font-medium text-indigo-600 transition-colors duration-300 outline-none hover:border-indigo-600 hover:bg-indigo-600 hover:text-white focus-visible:ring-2 focus-visible:ring-indigo-500"
                >
                  {question}
                </button>
              </motion.li>
            ))}
          </ul>
        )}
      </div>

      <form
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          send(draft);
        }}
        className="shrink-0 p-3 pt-1 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
      >
        <div className="flex items-end gap-2 rounded-3xl border border-gray-300 bg-white p-1.5 pl-4 transition-colors focus-within:border-indigo-600">
          <textarea
            ref={inputRef}
            rows={1}
            maxLength={500}
            aria-label="Your question"
            placeholder="Type your question"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing)
                return;
              e.preventDefault();
              send(draft);
            }}
            className="field-sizing-content max-h-28 min-h-10 min-w-0 flex-1 resize-none bg-transparent py-2 text-base text-gray-900 outline-none placeholder:text-gray-500"
          />
          <button
            type="submit"
            aria-label="Send"
            disabled={!draft.trim() || waiting}
            className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full bg-indigo-600 text-white transition-colors duration-300 outline-none hover:bg-indigo-700 focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-default disabled:bg-gray-200 disabled:text-gray-500"
          >
            <ArrowUp size={20} />
          </button>
        </div>
        <p className="mt-2 text-center text-xs text-gray-500">
          AI can make mistakes. Please don&apos;t share private details.
        </p>
      </form>
    </div>
  );
}

/** The questions that got an answer, and the new one. */
function forAssistant(messages: Message[]): ChatMessage[] {
  return messages
    .filter((message, i) => !message.failed && !messages[i + 1]?.failed)
    .map(({ role, content }) => ({ role, content }));
}

function Bubble({
  role,
  children,
}: {
  role: Message["role"];
  children: ReactNode;
}) {
  const isVisitor = role === "user";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.3, ease: [0.22, 0.61, 0.36, 1] }}
      className={`w-fit max-w-[85%] rounded-3xl px-4 py-2.5 text-[15px] leading-relaxed break-words whitespace-pre-wrap ${
        isVisitor
          ? "ml-auto origin-bottom-right rounded-br-lg bg-indigo-600 text-white"
          : "origin-bottom-left rounded-bl-lg bg-gray-100 text-gray-900"
      }`}
    >
      <span className="sr-only">{isVisitor ? "You: " : "Assistant: "}</span>
      {children}
    </motion.div>
  );
}

function Typing() {
  return (
    <div className="flex h-11 w-fit items-center gap-1.5 rounded-3xl rounded-bl-lg bg-gray-100 px-4">
      <span className="sr-only">Assistant is typing</span>
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          aria-hidden="true"
          className="size-2 rounded-full bg-indigo-600"
          animate={{ y: [0, -5, 0], opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
        />
      ))}
    </div>
  );
}
