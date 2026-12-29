#!/usr/bin/env node
import { collect } from "./news.js";
import { digest } from "./digest.js";
import { loading, render } from "./terminal.js";

try {
  const stories = await loading("Fetching developer news…", () => collect());
  const updates = await loading("Summarizing with Cursor…", () => digest(stories));
  console.log(render(updates));
} catch (error) {
  console.error("ai-daily:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
