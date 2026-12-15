import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const pkg = JSON.parse(
    fs.readFileSync("package.json", "utf8")
);

let commit = "unknown";

try {
    commit = execFileSync(
        "git",
        ["rev-parse", "--short=8", "HEAD"],
        { encoding: "utf8" }
    ).trim();
} catch {
    // Build senza metadati Git.
}

const versionInfo = {
    version: pkg.version,
    commit,
    buildTime: new Date().toISOString()
};

fs.mkdirSync("public", { recursive: true });

fs.writeFileSync(
    path.join("public", "version.json"),
    JSON.stringify(versionInfo, null, 2) + "\n"
);

console.log("Frontend build:", versionInfo);