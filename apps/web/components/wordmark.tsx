/** The learnthrou name with its highlighter stroke. Size it with a text class. */
export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`font-marker leading-none font-extrabold ${className}`}>
      learn<span className="ml-0.5 rounded-[0.3em_0.5em_0.3em_0.6em] bg-hl px-1">throu</span>
    </span>
  );
}
