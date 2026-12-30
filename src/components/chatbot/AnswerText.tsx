import Link from "next/link";

// [label](address) or **bold**
const MARKUP = /\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*/g;
// A link that has not fully arrived yet
const UNFINISHED_LINK = /\[[^\]]*(\]\([^)]*|\])?$/;

const linkClass =
  "cursor-pointer font-semibold text-indigo-600 underline underline-offset-2 hover:text-indigo-800";

interface AnswerTextProps {
  text: string;
  writing: boolean;
  onContact: () => void;
}

/** The assistant's answer, with its links and bold words. Everything else stays plain text. */
export default function AnswerText({
  text,
  writing,
  onContact,
}: AnswerTextProps) {
  const shown = writing ? text.replace(UNFINISHED_LINK, "") : text;
  const parts: React.ReactNode[] = [];
  let end = 0;

  for (const match of shown.matchAll(MARKUP)) {
    const [whole, label, address, bold] = match;
    parts.push(shown.slice(end, match.index));
    end = match.index + whole.length;

    if (bold) {
      parts.push(<strong key={end}>{bold}</strong>);
    } else if (address === "#contact") {
      parts.push(
        <button
          key={end}
          type="button"
          onClick={onContact}
          className={linkClass}
        >
          {label}
        </button>,
      );
    } else if (/^\/(?!\/)/.test(address)) {
      parts.push(
        <Link key={end} href={address} className={linkClass}>
          {label}
        </Link>,
      );
    } else if (address.startsWith("https://")) {
      parts.push(
        <a
          key={end}
          href={address}
          target="_blank"
          rel="noopener noreferrer"
          className={linkClass}
        >
          {label}
        </a>,
      );
    } else {
      parts.push(label);
    }
  }
  parts.push(shown.slice(end));

  return <>{parts}</>;
}
