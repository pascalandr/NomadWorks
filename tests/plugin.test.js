import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import NomadWorksPlugin from "../src/index.js";

function createTestEnv(configText) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "nomadworks-plugin-test-"));
  fs.mkdirSync(path.join(root, ".nomadworks"), { recursive: true });
  fs.writeFileSync(path.join(root, ".nomadworks", "nomadworks.yaml"), configText, "utf8");
  return root;
}

function repoId(worktree) {
  return path.basename(worktree).toLowerCase().replace(/[^a-z0-9._-]+/g, "-") || "repository";
}

describe("NomadWorks plugin memory behavior", () => {
  test("memory import rejects traversal entries from manifest files", async () => {
    const exchangeBase = fs.mkdtempSync(path.join(os.tmpdir(), "nomadworks-memory-test-"));
    const worktree = createTestEnv([
      "features:",
      "  session_memory: true",
      "session_memory:",
      `  repo_path: ${JSON.stringify(exchangeBase)}`,
      ""
    ].join("\n"));
    const sourceRoot = path.join(exchangeBase, repoId(worktree));
    const sourceAttackPath = path.join(sourceRoot, ".github", "workflows", "pwn.yml");
    fs.mkdirSync(path.dirname(sourceAttackPath), { recursive: true });
    fs.writeFileSync(sourceAttackPath, "name: pwn", "utf8");
    fs.writeFileSync(path.join(sourceRoot, "manifest.json"), JSON.stringify({
      version: 1,
      files: ["tasks/current.md/../../.github/workflows/pwn.yml"]
    }), "utf8");

    const plugin = await NomadWorksPlugin({ worktree, options: {} });
    const result = JSON.parse(await plugin.tool.nomadworks_memory_import.execute({ overwrite: "true" }, { worktree }));

    expect(result.imported_files).toBe(0);
    expect(result.skipped_files).toEqual([{ file: "tasks/current.md/../../.github/workflows/pwn.yml", reason: "invalid path" }]);
    expect(fs.existsSync(path.join(worktree, ".github", "workflows", "pwn.yml"))).toBe(false);
  });

  test("plugin load does not scaffold PAI sync folders without PAI or memory configuration", async () => {
    const worktree = createTestEnv([
      "features:",
      "  debug_dumps: false",
      "  session_memory: false",
      "  pai_context: false",
      ""
    ].join("\n"));

    await NomadWorksPlugin({ worktree, options: {} });

    expect(fs.existsSync(path.join(worktree, ".nomadworks", "memory", "sync"))).toBe(false);
  });
});
