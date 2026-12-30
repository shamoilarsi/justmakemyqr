const AUTHOR_URL = "https://shamoilarsi.com";
const SOURCE_URL = "https://github.com/shamoilarsi/justmakemyqr";
const LINK = "font-medium text-ink underline decoration-line underline-offset-4 hover:decoration-ink";

export default function Credits() {
  return (
    <footer className="flex justify-between gap-4 border-t border-line py-5 text-sm text-soft">
      <span>
        Built by{" "}
        <a href={AUTHOR_URL} target="_blank" rel="noopener noreferrer" className={LINK}>
          Shamoil Arsiwala
        </a>
      </span>
      <a href={SOURCE_URL} target="_blank" rel="noopener noreferrer" className={LINK}>
        Code on GitHub
      </a>
    </footer>
  );
}
