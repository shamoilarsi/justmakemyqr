export default function Section({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-4 border-t border-line py-6 first:border-t-0 first:pt-0">
      <header>
        <h2 className="text-lg font-bold">{title}</h2>
        {hint && <p className="text-sm text-soft">{hint}</p>}
      </header>
      {children}
    </section>
  );
}
