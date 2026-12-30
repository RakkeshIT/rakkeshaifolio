"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { X } from "lucide-react";
import { TbMessageChatbotFilled } from "react-icons/tb";
import ChatPanel from "./ChatPanel";

const EASE = [0.22, 0.61, 0.36, 1] as const;

/** Floating chat button and its window. `onContact` scrolls to the contact form. */
export default function ChatBot({ onContact }: { onContact: () => void }) {
  const [open, setOpen] = useState(false);
  const launcherRef = useRef<HTMLButtonElement>(null);

  const close = () => {
    setOpen(false);
    launcherRef.current?.focus({ preventScroll: true });
  };

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <MotionConfig reducedMotion="user">
      <button
        ref={launcherRef}
        type="button"
        aria-expanded={open}
        aria-label={open ? "Close chat" : "Ask my assistant"}
        onClick={() => (open ? close() : setOpen(true))}
        className="group fixed right-4 bottom-4 z-40 flex h-14 cursor-pointer items-center rounded-full bg-indigo-600 px-4 text-white shadow-xl ring-4 shadow-indigo-600/30 ring-white/80 transition-colors duration-300 outline-none hover:bg-indigo-700 focus-visible:ring-indigo-300 sm:right-6 sm:bottom-6"
      >
        <span className="relative grid size-6 place-items-center">
          <AnimatePresence initial={false}>
            <motion.span
              key={open ? "close" : "bot"}
              initial={{ opacity: 0, rotate: -60, scale: 0.6 }}
              animate={{ opacity: 1, rotate: 0, scale: 1 }}
              exit={{ opacity: 0, rotate: 60, scale: 0.6 }}
              transition={{ duration: 0.3, ease: EASE }}
              className="absolute"
            >
              {open ? <X size={24} /> : <TbMessageChatbotFilled size={30} />}
            </motion.span>
          </AnimatePresence>
        </span>
        {/* The label slides out on hover */}
        {!open && (
          <span className="grid grid-cols-[0fr] transition-[grid-template-columns] duration-400 ease-[cubic-bezier(0.22,0.61,0.36,1)] sm:group-hover:grid-cols-[1fr] sm:group-focus-visible:grid-cols-[1fr] motion-reduce:transition-none">
            <span className="overflow-hidden text-sm font-semibold whitespace-nowrap">
              <span className="pr-1 pl-2.5">Ask my assistant</span>
            </span>
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label="Chat with Rakkesh's assistant"
            initial={{ opacity: 0, y: 24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.35, ease: EASE }}
            className="fixed inset-0 z-[60] origin-bottom-right overflow-hidden bg-white sm:inset-auto sm:right-6 sm:bottom-24 sm:h-[min(600px,calc(100dvh-13rem))] sm:w-[390px] sm:rounded-3xl sm:border sm:border-gray-200 sm:shadow-2xl sm:shadow-gray-900/20"
          >
            <ChatPanel
              onClose={close}
              onContact={() => {
                setOpen(false);
                onContact();
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
