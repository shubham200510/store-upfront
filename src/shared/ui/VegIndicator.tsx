export function VegIndicator({ isVeg }: { isVeg?: boolean | null }) {
  if (isVeg == null) return null;

  return (
    <span
      role="img"
      aria-label={isVeg ? 'Vegetarian' : 'Non-vegetarian'}
      className={`inline-grid size-4 shrink-0 place-items-center border ${isVeg ? 'text-green-700' : 'text-[#9A3412]'}`}
    >
      {isVeg
        ? <span aria-hidden="true" className="size-2 rounded-full bg-current" />
        : <span
            aria-hidden="true"
            className="size-2.5 bg-current [clip-path:polygon(50%_0,100%_100%,0_100%)]"
          />}
    </span>
  );
}
