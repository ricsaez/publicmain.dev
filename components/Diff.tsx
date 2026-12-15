import { diffLines } from "diff";

const CONTEXT = 2;

function lines(value: string) {
  const out = value.split("\n");
  if (out.at(-1) === "") out.pop();
  return out;
}

/** Red/green line diff; long unchanged stretches are folded. */
export function Diff({ before, after }: { before: string; after: string }) {
  const rows: { kind: "add" | "del" | "same" | "fold"; text: string }[] = [];
  for (const part of diffLines(before, after)) {
    const ls = lines(part.value);
    if (part.added) ls.forEach((text) => rows.push({ kind: "add", text: "+ " + text }));
    else if (part.removed) ls.forEach((text) => rows.push({ kind: "del", text: "− " + text }));
    else if (ls.length > CONTEXT * 2 + 1) {
      ls.slice(0, CONTEXT).forEach((text) => rows.push({ kind: "same", text: "  " + text }));
      rows.push({ kind: "fold", text: `⋯ ${ls.length - CONTEXT * 2} unchanged lines` });
      ls.slice(-CONTEXT).forEach((text) => rows.push({ kind: "same", text: "  " + text }));
    } else ls.forEach((text) => rows.push({ kind: "same", text: "  " + text }));
  }
  return (
    <div className="diff">
      {rows.map((r, i) => (
        <div key={i} className={r.kind}>
          {r.text || " "}
        </div>
      ))}
    </div>
  );
}
