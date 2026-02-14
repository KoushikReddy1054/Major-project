import { ChainKey, CHAINS } from "@/config/chains";

export function ChainSelector({
  selected,
  onChange,
}: {
  selected: ChainKey;
  onChange: (c: ChainKey) => void;
}) {
  return (
    <select
      value={selected}
      onChange={(e) => onChange(e.target.value as ChainKey)}
      className="border p-2 rounded w-full"
    >
      {Object.values(CHAINS).map((c) => (
        <option key={c.key} value={c.key}>
          {c.name}
        </option>
      ))}
    </select>
  );
}
