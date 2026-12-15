// generate-services.js
// Genera i service (src/services/*.service.ts) a partire da src/services/api-schema.ts,
// con la stessa struttura di quelli scritti a mano: apiClient + unwrap/unwrapVoid.
//
// Uso:
//   node ./generate-services.js                 -> scrive in src/services/_generated
//   node ./generate-services.js --out src/services --force   -> sovrascrive i service esistenti
import fs from "fs";
import path from "path";
import ts from "typescript";

const SCHEMA_FILE = "./src/services/api-schema.ts";
const MAX_WIDTH = 100;
const PAGING_KEYS = ["page", "size", "sort"];
const METHODS = ["get", "post", "put", "patch", "delete"];

const args = process.argv.slice(2);
const OUT_DIR = args.includes("--out") ? args[args.indexOf("--out") + 1] : "./src/services/_generated";
const FORCE = args.includes("--force");

// -----------------------------------------------------
// Utility
// -----------------------------------------------------
const words = (s) =>
  s
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .split(/[^a-zA-Z0-9]+/)
    .filter(Boolean)
    .map((w) => w.toLowerCase());
const pascal = (s) => words(s).map((w) => w[0].toUpperCase() + w.slice(1)).join("");
const camel = (s) => {
  const p = pascal(s);
  return p[0].toLowerCase() + p.slice(1);
};
const isParam = (seg) => /^\{.+\}$/.test(seg);
const paramName = (seg) => seg.slice(1, -1);
const propName = (member) => member.name.getText().replace(/^["']|["']$/g, "");

function findMember(typeLiteral, name) {
  if (!typeLiteral || !ts.isTypeLiteralNode(typeLiteral)) return undefined;
  return typeLiteral.members.find((m) => m.name && propName(m) === name);
}

const isNever = (typeNode) => !typeNode || typeNode.kind === ts.SyntaxKind.NeverKeyword;

// -----------------------------------------------------
// 1. PARSING di api-schema.ts
// -----------------------------------------------------
const source = fs.readFileSync(SCHEMA_FILE, "utf8");
const sf = ts.createSourceFile(SCHEMA_FILE, source, ts.ScriptTarget.Latest, true);

let pathsNode;
let operationsNode;
/** Nome schema OpenAPI -> alias TS esportato (es. ArticoloDTO -> ArticoloDto) */
const aliases = new Map();

for (const stmt of sf.statements) {
  if (ts.isInterfaceDeclaration(stmt) && stmt.name.text === "paths") pathsNode = stmt;
  if (ts.isInterfaceDeclaration(stmt) && stmt.name.text === "operations") operationsNode = stmt;
  if (ts.isTypeAliasDeclaration(stmt)) {
    const m = stmt.type.getText(sf).match(/^components\[["']schemas["']\]\[["']([^"']+)["']\]$/);
    if (m) aliases.set(m[1], stmt.name.text);
  }
  if (ts.isEnumDeclaration(stmt) && !aliases.has(stmt.name.text)) {
    // con enum: true gli enum sono esportati con il nome dello schema
    aliases.set(stmt.name.text, stmt.name.text);
  }
}
if (!pathsNode || !operationsNode) throw new Error("paths/operations non trovati in " + SCHEMA_FILE);

const operations = new Map(operationsNode.members.map((m) => [propName(m), m.type]));

/** Converte un nodo tipo in testo, sostituendo components["schemas"]["X"] con gli alias. */
function typeText(typeNode, used) {
  const raw = typeNode
    .getText(sf)
    .replace(/\/\*\*?[\s\S]*?\*\//g, "")
    .replace(/\s+/g, " ")
    .trim();
  return raw.replace(/components\[["']schemas["']\]\[["']([^"']+)["']\]/g, (all, name) => {
    const alias = aliases.get(name);
    if (!alias) {
      used.components = true;
      return all;
    }
    used.types.add(alias);
    return alias;
  });
}

function summaryOf(member) {
  const ranges = ts.getLeadingCommentRanges(source, member.getFullStart()) ?? [];
  for (const r of ranges) {
    const text = source.slice(r.pos, r.end);
    const lines = text
      .replace(/^\/\*\*|\*\/$/g, "")
      .split("\n")
      .map((l) => l.replace(/^\s*\*\s?/, "").trim())
      .filter((l) => l && !l.startsWith("@"));
    if (lines.length) return lines[0];
  }
  return undefined;
}

function parseOperation(opName) {
  const op = operations.get(opName);
  const params = findMember(op, "parameters")?.type;

  const readParams = (key) => {
    const member = findMember(params, key);
    if (!member || isNever(member.type) || !ts.isTypeLiteralNode(member.type)) return null;
    return {
      optional: !!member.questionToken,
      fields: member.type.members.map((f) => ({
        name: propName(f),
        optional: !!f.questionToken,
        type: f.type,
      })),
    };
  };

  let body = null;
  const bodyMember = findMember(op, "requestBody");
  if (bodyMember && !isNever(bodyMember.type)) {
    const content = findMember(bodyMember.type, "content")?.type;
    const first = content?.members?.[0];
    if (first) {
      body = { optional: !!bodyMember.questionToken, contentType: propName(first), type: first.type };
    }
  }

  let response = { contentType: null, type: null };
  const responses = findMember(op, "responses")?.type;
  const ok = responses?.members?.find((m) => /^2\d\d$/.test(propName(m)));
  const okContent = ok && findMember(ok.type, "content");
  if (okContent && !isNever(okContent.type)) {
    const first = okContent.type.members?.[0];
    if (first) response = { contentType: propName(first), type: first.type };
  }

  return { opName, query: readParams("query"), path: readParams("path"), body, response };
}

/** Elenco endpoint: { url, method, summary, ...operation } */
const endpoints = [];
for (const pathMember of pathsNode.members) {
  const url = propName(pathMember);
  if (!ts.isTypeLiteralNode(pathMember.type)) continue;
  for (const method of METHODS) {
    const m = findMember(pathMember.type, method);
    if (!m || m.questionToken || !m.type || !ts.isIndexedAccessTypeNode(m.type)) continue;
    const opName = m.type.indexType.getText(sf).replace(/["']/g, "");
    endpoints.push({ url, method, summary: summaryOf(m), ...parseOperation(opName) });
  }
}

// -----------------------------------------------------
// 2. NAMING dei metodi
// -----------------------------------------------------
function resourceOf(url) {
  const m = url.match(/^\/api\/v\d+\/([^/]+)/);
  return m ? m[1] : url.split("/").filter(Boolean)[0];
}

const isPaged = (query) =>
  !!query && query.fields.length > 0 && query.fields.every((f) => PAGING_KEYS.includes(f.name));

function methodName(ep) {
  const base = ep.url.match(/^\/api\/v\d+\/[^/]+/)?.[0] ?? "";
  const rest = ep.url.slice(base.length).split("/").filter(Boolean);
  const statics = rest.filter((s) => !isParam(s));
  const params = rest.filter(isParam).map(paramName);

  if (rest.length === 0) {
    if (ep.method === "get") return "findAll";
    if (ep.method === "post") return isPaged(ep.query) && ep.body ? "findAll" : "create";
    return { put: "update", patch: "patch", delete: "remove" }[ep.method];
  }

  if (statics.length === 0) {
    if (ep.method === "get") {
      return params.length === 1 && params[0] === "id" ? "findById" : "findBy" + params.map(pascal).join("");
    }
    return { post: "create", put: "update", patch: "patch", delete: "remove" }[ep.method];
  }

  if (statics.length === 1 && ep.method === "post") {
    if (statics[0] === "create") return "create";
    if (statics[0] === "filter") return "findByFilter";
  }

  // le POST paginate con filtro nel body sono letture (es. /articoli/storico)
  if (ep.method === "get" || (ep.method === "post" && isPaged(ep.query))) {
    if (statics[0] === "counters") return "count" + statics.slice(1).map(pascal).join("");
    // "articolo/{id}" -> "ByArticolo"
    const parts = rest
      .map((seg, i) => {
        if (isParam(seg)) return "";
        return rest[i + 1] && isParam(rest[i + 1]) ? "By" + pascal(seg) : pascal(seg);
      })
      .join("");
    return "find" + parts;
  }

  const action = statics.map(pascal).join("");
  if (ep.method === "delete") return "remove" + action;
  return action[0].toLowerCase() + action.slice(1);
}

// -----------------------------------------------------
// 3. EMISSIONE del codice
// -----------------------------------------------------
function responseKind(ep) {
  const { contentType, type } = ep.response;
  if (!contentType) return { unwrap: "unwrapVoid" };
  const t = type ? type.getText(sf) : "";
  if (contentType === "text/plain" || (contentType === "*/*" && t === "string")) {
    return { unwrap: "unwrap", parseAs: "text" };
  }
  if (
    t === "Blob" ||
    /octet-stream|ndjson|pdf|^image\/|zip|excel|spreadsheet/.test(contentType)
  ) {
    return { unwrap: "unwrap", parseAs: "blob" };
  }
  return { unwrap: "unwrap" };
}

function buildMethod(ep, used) {
  const required = []; // argomenti obbligatori
  const optional = []; // argomenti opzionali (in coda)
  const params = []; // proprietà di "params"
  const opts = []; // proprietà dell'oggetto opzioni

  // Path params
  const pathFields = ep.path?.fields ?? [];
  if (pathFields.length) {
    for (const f of pathFields) required.push(`${f.name}: ${typeText(f.type, used)}`);
    params.push(`path: { ${pathFields.map((f) => f.name).join(", ")} }`);
  }
  const pathNames = new Set(pathFields.map((f) => f.name));

  // Query params
  const query = ep.query;
  const paged = isPaged(query);
  if (query && query.fields.length) {
    const simple =
      !paged &&
      query.fields.length <= 2 &&
      !query.fields.some((f) => PAGING_KEYS.includes(f.name) || pathNames.has(f.name));
    if (paged) {
      used.paging = true;
      optional.push("page: PageParams = {}");
      params.push("query: page");
    } else if (simple) {
      for (const f of query.fields) {
        const arg = `${f.name}${f.optional ? "?" : ""}: ${typeText(f.type, used)}`;
        (f.optional ? optional : required).push(arg);
      }
      params.push(`query: { ${query.fields.map((f) => f.name).join(", ")} }`);
    } else {
      used.queryOf = true;
      const allOptional = query.optional || query.fields.every((f) => f.optional);
      const arg = `query: QueryOf<"${ep.opName}">`;
      if (allOptional) optional.unshift(`${arg} = {}`);
      else required.push(arg);
      params.push("query");
    }
  }

  if (params.length) {
    opts.push(params.length === 1 && params[0] === "query" ? "params: { query }" : `params: { ${params.join(", ")} }`);
  }

  // Body
  if (ep.body) {
    if (ep.body.contentType === "multipart/form-data" && ts.isTypeLiteralNode(ep.body.type)) {
      used.multipart = true;
      const fields = ep.body.type.members.map((f) => ({ name: propName(f), optional: !!f.questionToken, type: f.type }));
      for (const f of fields) {
        const arg = `${f.name}${f.optional ? "?" : ""}: ${typeText(f.type, used)}`;
        (f.optional ? optional : required).push(arg);
      }
      opts.push(`body: { ${fields.map((f) => f.name).join(", ")} }`);
      opts.push("bodySerializer: multipart");
    } else {
      const name = paged ? "filter" : "body";
      // Tipo ricavato dall'operation (non il nome del DTO): se cambia api-schema.ts la firma
      // segue lo schema anche senza rigenerare i service, e gli errori emergono nei chiamanti.
      let bodyType;
      if (ep.body.contentType === "application/json") {
        used.bodyOf = true;
        bodyType = `BodyOf<"${ep.url}", "${ep.method}">`;
      } else {
        bodyType = typeText(ep.body.type, used);
      }
      const arg = `${name}${ep.body.optional ? "?" : ""}: ${bodyType}`;
      (ep.body.optional ? optional : required).push(arg);
      opts.push(name === "body" ? "body" : "body: filter");
    }
  }

  const kind = responseKind(ep);
  used.unwrap.add(kind.unwrap);
  if (kind.parseAs) opts.push(`parseAs: "${kind.parseAs}"`);

  // AbortSignal solo per le letture
  const isRead = ep.method === "get" || (ep.method === "post" && paged);
  if (isRead) {
    optional.push("signal?: AbortSignal");
    opts.push("signal");
  }

  return { args: [...required, ...optional], opts, kind };
}

function emitMethod(name, ep, used) {
  const { args, opts, kind } = buildMethod(ep, used);
  const verb = ep.method.toUpperCase();
  const fn = kind.unwrap;
  const lines = [];

  if (ep.summary) lines.push(`  /** ${ep.summary} */`);

  const optsInline = opts.length ? `, { ${opts.join(", ")} }` : "";
  const callInline = `${fn}(apiClient.${verb}("${ep.url}"${optsInline}))`;

  const sigInline = `  ${name}: (${args.join(", ")}) =>`;
  const sig =
    sigInline.length <= MAX_WIDTH
      ? [sigInline]
      : [`  ${name}: (`, ...args.map((a) => `    ${a},`), "  ) =>"];

  if (sig.length === 1 && `${sigInline} ${callInline},`.length <= MAX_WIDTH) {
    lines.push(`${sigInline} ${callInline},`);
  } else if (`    ${callInline},`.length <= MAX_WIDTH) {
    lines.push(...sig, `    ${callInline},`);
  } else {
    const head = `      apiClient.${verb}("${ep.url}"`;
    const call =
      !opts.length || `${head}${optsInline}),`.length <= MAX_WIDTH
        ? [`${head}${optsInline}),`]
        : [`${head}, {`, ...opts.map((o) => `        ${o},`), "      }),"];
    lines.push(...sig, `    ${fn}(`, ...call, "    ),");
  }
  return lines.join("\n");
}

function emitService(resource, eps) {
  const used = { types: new Set(), unwrap: new Set(), components: false, paging: false, queryOf: false, bodyOf: false, multipart: false };
  const names = new Set();
  const methods = [];

  // GET prima, così i nomi "naturali" (findAll, findById, ...) vanno alle letture
  const sorted = [...eps].sort((a, b) => (a.method === "get" ? 0 : 1) - (b.method === "get" ? 0 : 1));
  const byEndpoint = new Map();
  for (const ep of sorted) {
    let name = methodName(ep);
    if (names.has(name) && ep.method === "post" && isPaged(ep.query)) name = "search";
    if (names.has(name)) {
      const pathParams = ep.path?.fields.map((f) => pascal(f.name)) ?? [];
      name += pathParams.length ? "By" + pathParams.join("") : pascal(ep.method);
    }
    let n = 2;
    const base = name;
    while (names.has(name)) name = `${base}${n++}`;
    names.add(name);
    byEndpoint.set(ep, name);
  }

  // in output: ordinati per URL e poi per metodo HTTP
  const ordered = [...eps].sort(
    (a, b) => a.url.localeCompare(b.url) || METHODS.indexOf(a.method) - METHODS.indexOf(b.method),
  );
  for (const ep of ordered) methods.push(emitMethod(byEndpoint.get(ep), ep, used));

  const imports = [];
  const schemaTypes = [...used.types].sort();
  if (used.components) schemaTypes.push("components");
  if (schemaTypes.length) {
    const inline = `import type { ${schemaTypes.join(", ")} } from "@/services/api-schema";`;
    imports.push(
      inline.length <= MAX_WIDTH
        ? inline
        : `import type {\n${schemaTypes.map((t) => `  ${t},`).join("\n")}\n} from "@/services/api-schema";`,
    );
  }
  if (used.paging) imports.push(`import type { PageParams } from "@/services/_shared/paging";`);
  const sharedTypes = [used.bodyOf && "BodyOf", used.queryOf && "QueryOf"].filter(Boolean);
  if (sharedTypes.length) {
    imports.push(`import type { ${sharedTypes.join(", ")} } from "@/services/_shared/types";`);
  }
  imports.push(`import { apiClient } from "@/services/_shared/client";`);
  if (used.multipart) imports.push(`import { multipart } from "@/services/_shared/multipart";`);
  imports.push(`import { ${[...used.unwrap].sort().join(", ")} } from "@/services/_shared/unwrap";`);

  return [
    "// AUTO-GENERATED FILE — generato da generate-services.js a partire da api-schema.ts",
    ...imports,
    "",
    `export const ${camel(resource)}Service = {`,
    methods.join("\n\n"),
    "};",
    "",
  ].join("\n");
}

// -----------------------------------------------------
// RUN
// -----------------------------------------------------
const groups = new Map();
for (const ep of endpoints) {
  const r = resourceOf(ep.url);
  if (!groups.has(r)) groups.set(r, []);
  groups.get(r).push(ep);
}

fs.mkdirSync(OUT_DIR, { recursive: true });
let written = 0;
let skipped = 0;
for (const [resource, eps] of groups) {
  const file = path.join(OUT_DIR, `${resource}.service.ts`);
  if (fs.existsSync(file) && !FORCE) {
    const existing = fs.readFileSync(file, "utf8");
    if (!existing.startsWith("// AUTO-GENERATED")) {
      console.log(`⏭️  ${file} esiste ed è scritto a mano (usa --force per sovrascrivere)`);
      skipped++;
      continue;
    }
  }
  fs.writeFileSync(file, emitService(resource, eps));
  written++;
}

console.log(`✅ ${written} service generati in ${OUT_DIR} (${endpoints.length} endpoint)${skipped ? `, ${skipped} saltati` : ""}`);
