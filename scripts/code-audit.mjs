#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const ROOT = process.cwd();
const IGNORE_DIRS = new Set([
  "node_modules",
  ".git",
  "data",
  "dist",
  "build",
  "coverage",
  ".vscode",
]);
const IGNORE_FILES = new Set(["code-audit.mjs", "code-audit-report.json"]);
const CODE_EXTENSIONS = new Set([".js", ".mjs", ".cjs", ".ts", ".tsx", ".jsx"]);
const ASSET_EXTENSIONS = new Set([".html", ".css"]);

const RULES = [
  {
    id: "NO_EVAL_OR_NEW_FUNCTION",
    severity: "HIGH",
    prodOnly: true,
    regex: /\b(eval|new\s+Function)\s*\(/g,
    message: "Avoid eval() or new Function(); risk of code injection.",
  },
  {
    id: "NO_HARDCODED_SECRETS",
    severity: "HIGH",
    prodOnly: true,
    regex:
      /\b(password|secret|api_?key|token|private_?key)\s*[:=]\s*["'][^"']{12,}["']/gi,
    message:
      "Possible hardcoded secret or credential; move sensitive values to environment variables.",
  },
  {
    id: "NO_DYNAMIC_SQL_CONCAT",
    severity: "HIGH",
    prodOnly: true,
    regex: /\b(exec|prepare|query|run|get|all)\s*\(\s*`[^`]*\$\{[^}]+\}[^`]*`/g,
    message:
      "Template interpolation inside SQL query; use parameterized placeholders (?) instead.",
  },
  {
    id: "NO_SYNC_FS_IN_RUNTIME",
    severity: "MEDIUM",
    prodOnly: true,
    regex:
      /\b(readFileSync|writeFileSync|appendFileSync|existsSync|readdirSync|statSync)\s*\(/g,
    message:
      "Synchronous filesystem call blocks the Node.js event loop if used inside request/socket handlers.",
  },
  {
    id: "NO_UNHANDLED_JSON_PARSE",
    severity: "MEDIUM",
    prodOnly: false,
    regex: /JSON\.parse\s*\(/g,
    message:
      "Ensure JSON.parse() is wrapped in try/catch when parsing untrusted input or persisted state.",
  },
  {
    id: "AVOID_CONSOLE_LOG_NOISE",
    severity: "LOW",
    prodOnly: true,
    regex: /\bconsole\.log\s*\(/g,
    message:
      "Replace debug console.log() statements with a structured logger or remove before production.",
  },
  {
    id: "EMPTY_CATCH_BLOCK",
    severity: "MEDIUM",
    prodOnly: false,
    regex: /catch\s*(?:\([^)]*\))?\s*\{\s*\}/g,
    message:
      "Empty catch block silently swallows errors; log or handle the failure explicitly.",
  },
  {
    id: "INSECURE_HTTP_URL",
    severity: "LOW",
    prodOnly: true,
    regex: /["']http:\/\/(?!localhost|127\.0\.0\.1)/g,
    message: "Non-local HTTP URL detected; prefer HTTPS for external endpoints.",
  },
];

function isTestFile(relPath) {
  const normalized = relPath.split("\\").join("/").toLowerCase();
  return (
    normalized.startsWith("tests/") ||
    normalized.startsWith("test/") ||
    /\.(test|spec)\.[cm]?[jt]sx?$/.test(normalized)
  );
}

function walk(dir, collected = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORE_DIRS.has(entry.name)) continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(fullPath, collected);
    } else {
      if (IGNORE_FILES.has(entry.name)) continue;
      const ext = path.extname(entry.name).toLowerCase();
      if (CODE_EXTENSIONS.has(ext) || ASSET_EXTENSIONS.has(ext)) {
        collected.push(fullPath);
      }
    }
  }
  return collected;
}

function checkSyntax(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (![".js", ".mjs", ".cjs"].includes(ext)) return null;
  try {
    execFileSync(process.execPath, ["--check", filePath], { stdio: "pipe" });
    return null;
  } catch (err) {
    return (err.stderr || err.message || "Syntax error").toString().trim();
  }
}

function analyzeFile(filePath) {
  const relPath = path.relative(ROOT, filePath);
  const testFile = isTestFile(relPath);
  const ext = path.extname(filePath).toLowerCase();
  const content = fs.readFileSync(filePath, "utf8");
  const lines = content.split(/\r?\n/);
  const sizeBytes = Buffer.byteLength(content, "utf8");
  const findings = [];

  const syntaxError = checkSyntax(filePath);
  if (syntaxError) {
    findings.push({
      rule: "SYNTAX_ERROR",
      severity: "CRITICAL",
      line: 1,
      message: syntaxError.split(/\r?\n/)[0],
    });
  }

  if (!testFile && lines.length > 450) {
    findings.push({
      rule: "LARGE_FILE_SPLIT",
      severity: "MEDIUM",
      line: 1,
      message: `File has ${lines.length} lines (${(sizeBytes / 1024).toFixed(1)} KB); consider splitting by responsibility.`,
    });
  }

  if (CODE_EXTENSIONS.has(ext)) {
    for (const rule of RULES) {
      if (rule.prodOnly && testFile) continue;
      let match;
      rule.regex.lastIndex = 0;
      while ((match = rule.regex.exec(content)) !== null) {
        const upToMatch = content.slice(0, match.index);
        const lineNum = upToMatch.split(/\r?\n/).length;
        const lineText = (lines[lineNum - 1] || "").trim();
        if (lineText.startsWith("//") || lineText.startsWith("*")) continue;
        findings.push({
          rule: rule.id,
          severity: rule.severity,
          line: lineNum,
          message: rule.message,
        });
      }
    }
  }

  return {
    file: relPath,
    lines: lines.length,
    sizeBytes,
    findings,
  };
}

function detectDuplicates(files) {
  const byBasename = new Map();
  for (const file of files) {
    const base = path.basename(file);
    if (!byBasename.has(base)) byBasename.set(base, []);
    byBasename.get(base).push(path.relative(ROOT, file));
  }
  return [...byBasename.entries()]
    .filter(([, paths]) => paths.length > 1)
    .map(([name, paths]) => ({ name, paths }));
}

function runNpmAudit() {
  if (!fs.existsSync(path.join(ROOT, "package-lock.json"))) {
    return { status: "skipped", summary: "No package-lock.json found." };
  }
  const npmCmd = process.platform === "win32" ? "npm.cmd" : "npm";
  try {
    const out = execFileSync(npmCmd, ["audit"], {
      cwd: ROOT,
      stdio: ["ignore", "pipe", "pipe"],
    }).toString();
    const match = out.match(/found\s+(\d+)\s+vulnerabilities/i);
    return {
      status: "ok",
      summary: match ? match[0] : "Audit completed.",
    };
  } catch (err) {
    const combined = `${err.stdout ? err.stdout.toString() : ""}\n${err.stderr ? err.stderr.toString() : ""}`;
    const match = combined.match(/found\s+(\d+)\s+vulnerabilities/i);
    return {
      status: "issues_found",
      summary: match ? match[0] : "Vulnerabilities reported by npm audit.",
    };
  }
}

function main() {
  const files = walk(ROOT);
  const results = files.map(analyzeFile);
  const duplicates = detectDuplicates(files);
  const audit = runNpmAudit();

  const allFindings = results.flatMap((r) =>
    r.findings.map((f) => ({ file: r.file, ...f })),
  );

  const counts = { CRITICAL: 0, HIGH: 0, MEDIUM: 0, LOW: 0 };
  for (const f of allFindings) {
    counts[f.severity] = (counts[f.severity] || 0) + 1;
  }

  console.log("=== CODE QUALITY & BEST-PRACTICES AUDIT ===");
  console.log(`Project Root : ${ROOT}`);
  console.log(`Files Scanned: ${files.length}`);
  console.log(
    `Findings     : CRITICAL=${counts.CRITICAL}, HIGH=${counts.HIGH}, MEDIUM=${counts.MEDIUM}, LOW=${counts.LOW}`,
  );
  console.log("");

  if (duplicates.length > 0) {
    console.log("--- DUPLICATE FILENAMES ACROSS FOLDERS ---");
    for (const dup of duplicates) {
      console.log(`* ${dup.name}: ${dup.paths.join("  |  ")}`);
    }
    console.log("");
  }

  console.log("--- LARGEST FILES (CANDIDATES FOR MODULARIZATION) ---");
  for (const item of [...results]
    .sort((a, b) => b.sizeBytes - a.sizeBytes)
    .slice(0, 8)) {
    console.log(
      `* ${item.file} — ${item.lines} lines (${(item.sizeBytes / 1024).toFixed(1)} KB)`,
    );
  }
  console.log("");

  if (allFindings.length > 0) {
    console.log("--- CODE FINDINGS ---");
    for (const f of allFindings) {
      console.log(`[${f.severity}] ${f.file}:${f.line} (${f.rule}) -> ${f.message}`);
    }
    console.log("");
  } else {
    console.log("No static rule violations found.\n");
  }

  console.log("--- DEPENDENCY AUDIT (npm audit) ---");
  console.log(audit.summary);

  const reportPath = path.join(ROOT, "code-audit-report.json");
  fs.writeFileSync(
    reportPath,
    JSON.stringify(
      {
        generatedAt: new Date().toISOString(),
        summary: { filesScanned: files.length, counts },
        duplicates,
        audit,
        findings: allFindings,
      },
      null,
      2,
    ),
  );
  console.log(`\nSaved full JSON report to ${reportPath}`);

  if (counts.CRITICAL > 0 || counts.HIGH > 0) {
    process.exitCode = 1;
  }
}

main();