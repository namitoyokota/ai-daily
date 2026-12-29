import { stderr, stdout } from "node:process";

const interactive = stdout.isTTY && process.env.TERM !== "dumb";
const color = interactive && !process.env.NO_COLOR && stdout.hasColors();

function paint(code: string, text: string) {
  return color ? `\x1b[${code}m${text}\x1b[0m` : text;
}

export async function loading<T>(label: string, work: () => Promise<T>) {
  if (!interactive || !stderr.isTTY) return work();

  const frames = "⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏";
  let index = 0;
  const clear = "\r\x1b[2K";
  const draw = () => {
    const frame = paint("36", frames[index++ % frames.length]);
    stderr.write(`${clear}${frame} ${label.slice(0, Math.max(0, stderr.columns - 3))}`);
  };
  draw();
  const timer = setInterval(draw, 80);
  try {
    return await work();
  } finally {
    clearInterval(timer);
    stderr.write(clear);
  }
}

function wrap(text: string, width: number) {
  const lines: string[] = [];
  for (const word of text.split(" ")) {
    const last = lines.at(-1);
    if (!last || last.length + word.length + 1 > width) lines.push(word);
    else lines[lines.length - 1] += " " + word;
  }
  return lines.join("\n      ");
}

export function render(updates: { summary: string; url: string }[]) {
  if (!interactive) return updates.map(u => `- ${u.summary} ${u.url}`).join("\n");

  const heading = `  ${paint("1;36", "AI Daily")}  ${paint("2", "·  Last 24 hours")}`;
  const items = updates.map(({ summary, url }, index) => {
    const number = paint("1;36", `0${index + 1}`);
    const text = wrap(summary, Math.min(76, stdout.columns - 7));
    return `  ${number}  ${text}\n      ${paint("2", "↳")} ${paint("4;36", url)}`;
  });
  return "\n" + [heading, ...items].join("\n\n") + "\n";
}
