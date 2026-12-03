export function StaffAvatar({ name, className = "size-10" }: { name: string; className?: string }) {
  const initial = name.trim().charAt(0) || "م";
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center rounded-full bg-primary/10 font-semibold text-primary ${className}`}
    >
      {initial}
    </span>
  );
}
