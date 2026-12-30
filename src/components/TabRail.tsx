import PixelIcon, { GlyphName } from "./ui/PixelIcon";

export type TabId = "start" | "pattern" | "color" | "picture" | "finish" | "frame";

const TABS: { id: TabId & GlyphName; label: string }[] = [
  { id: "start", label: "Start" },
  { id: "pattern", label: "Pattern" },
  { id: "color", label: "Colour" },
  { id: "picture", label: "Picture" },
  { id: "finish", label: "Finish" },
  { id: "frame", label: "Frame" },
];

export const PANEL_ID = "settings";

const STEPS: Record<string, number> = {
  ArrowRight: 1,
  ArrowDown: 1,
  ArrowLeft: -1,
  ArrowUp: -1,
};

export default function TabRail({
  active,
  onChange,
}: {
  active: TabId;
  onChange: (tab: TabId) => void;
}) {
  const move = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const step = STEPS[event.key];
    if (!step) return;
    event.preventDefault();
    const from = TABS.findIndex((tab) => tab.id === active);
    const to = (from + step + TABS.length) % TABS.length;
    onChange(TABS[to].id);
    (event.currentTarget.children[to] as HTMLElement).focus();
  };

  return (
    <div
      role="tablist"
      aria-label="Settings"
      onKeyDown={move}
      className="top-[56dvh] z-10 grid shrink-0 grid-cols-6 border-b border-line bg-panel max-lg:tall:sticky lg:flex lg:w-20 lg:flex-col lg:border-r lg:border-b-0 lg:pt-6"
    >
      {TABS.map(({ id, label }) => (
        <button
          key={id}
          type="button"
          role="tab"
          aria-selected={id === active}
          aria-controls={PANEL_ID}
          tabIndex={id === active ? 0 : -1}
          onClick={() => onChange(id)}
          className="flex flex-col items-center gap-1.5 py-2 text-xs font-medium text-soft hover:text-ink aria-selected:bg-ink aria-selected:text-white lg:py-4 lg:text-sm"
        >
          <PixelIcon name={id} />
          {label}
        </button>
      ))}
    </div>
  );
}
