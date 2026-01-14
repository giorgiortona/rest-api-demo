#!/usr/bin/env node
/**
 * CLI para SoftEng 2025-2026 (se25XX)
 * Basado en la spec del profesor (REST+CLI) :contentReference[oaicite:2]{index=2}
 *
 * - Default output: CSV (CLI) :contentReference[oaicite:3]{index=3}
 * - CSV delimiter: "," :contentReference[oaicite:4]{index=4}
 * - Sorting: points by pointid, sessions/pointstatus by timestamp desc :contentReference[oaicite:5]{index=5}
 *
 * Importante:
 *  - Tu backend puede exponer rutas con y sin /api. Este CLI prueba ambos automáticamente.
 *  - Para endpoints que devuelven listas, si el backend no soporta ?format=csv, el CLI pide JSON y convierte a CSV.
 */

const fs = require("fs");
const path = require("path");
const https = require("https");
const axios = require("axios").default;
const FormData = require("form-data");
const { Command } = require("commander");

const program = new Command();

// Defaults razonables para vuestro entorno local.
// El PDF define base https://{host}:9876/api :contentReference[oaicite:6]{index=6}
const DEFAULT_HOST = process.env.SE25_HOST || "localhost";
const DEFAULT_PORT = process.env.SE25_PORT || "9876";
const DEFAULT_PROTO = process.env.SE25_PROTO || "http"; // muchos de vosotros vais con http en local
const DEFAULT_BASE = process.env.SE25_BASE || `${DEFAULT_PROTO}://${DEFAULT_HOST}:${DEFAULT_PORT}`;

const DEFAULT_FORMAT = "csv"; // CLI default :contentReference[oaicite:7]{index=7}

/* -------------------- util -------------------- */

function nowTimeref() {
  return new Date().toISOString().slice(0, 16).replace("T", " ");
}

function errorLog(fullUrl, code, err, msg = "Internal server error") {
  return {
    call: fullUrl,
    timeref: nowTimeref(),
    originator: "cli",
    return_code: code,
    error: msg,
    debuginfo: err?.message || String(err),
  };
}

function normalizeFormat(fmt) {
  const f = String(fmt || DEFAULT_FORMAT).toLowerCase();
  if (f !== "json" && f !== "csv") {
    throw new Error(`Formato inválido: ${fmt}. Usa json o csv.`);
  }
  return f;
}

function csvEscape(v) {
  if (v === null || v === undefined) return "";
  const s = String(v);
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

function toCsv(rows, headers) {
  const out = [];
  out.push(headers.join(",")); // delimiter "," :contentReference[oaicite:8]{index=8}
  for (const r of rows) out.push(headers.map((h) => csvEscape(r?.[h])).join(","));
  return out.join("\n");
}

function printJson(x) {
  console.log(JSON.stringify(x, null, 2));
}

function isYYYYMMDD(s) {
  return typeof s === "string" && /^\d{8}$/.test(s);
}

function isTimestamp(s) {
  return typeof s === "string" && /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(s);
}

/* -------------------- http client + route fallback -------------------- */

function makeAxios(base, insecure) {
  const isHttps = base.startsWith("https://");
  return axios.create({
    baseURL: base.replace(/\/+$/, ""),
    timeout: 15000,
    validateStatus: () => true,
    httpsAgent: isHttps ? new https.Agent({ rejectUnauthorized: !insecure }) : undefined,
  });
}

/**
 * Para cada request probamos:
 *  1) /api + path (spec del profe) :contentReference[oaicite:9]{index=9}
 *  2) path directo (por si vuestro backend monta sin /api)
 *
 * Ej: path="/admin/healthcheck" -> prueba "/api/admin/healthcheck" y "/admin/healthcheck".
 */
async function requestTryApiAndNoApi({ base, insecure, method, path, params, data, headers }) {
  const client = makeAxios(base, insecure);

  const candidates = [
    path.startsWith("/api/") ? path : `/api${path}`,
    path.startsWith("/api/") ? path.slice(4) || "/" : path,
  ];

  let last = null;
  for (const p of candidates) {
    try {
      const res = await client.request({ method, url: p, params, data, headers });
      last = { tried: p, res };
      if (res.status !== 404) return last;
    } catch (e) {
      const fullUrl = `${base}${p}`;
      return { tried: p, res: { status: 500, data: errorLog(fullUrl, 500, e, "Network/Client error") } };
    }
  }
  return last;
}

function exitWithError(base, triedPath, res) {
  const fullUrl = `${base}${triedPath}`;
  if (res?.data && typeof res.data === "object") {
    // si el backend ya devuelve un error log object, lo imprimimos
    printJson(res.data);
  } else {
    printJson(errorLog(fullUrl, res?.status || 500, "Request failed", "Request failed"));
  }
  process.exit(1);
}

/* -------------------- output helpers -------------------- */

function outputPoints(list, format) {
  const sorted = [...list].sort((a, b) => Number(a.pointid) - Number(b.pointid)); // sort pointid :contentReference[oaicite:10]{index=10}
  if (format === "json") return printJson(sorted);
  const headers = ["providerName", "\npointid", "\nlon", "\nlat", "\nstatus", "\ncap"];
  console.log(toCsv(sorted, headers));
}

function outputSessions(list, format) {
  const sorted = [...list].sort((a, b) => String(b.starttime).localeCompare(String(a.starttime))); // timestamp desc :contentReference[oaicite:11]{index=11}
  if (format === "json") return printJson(sorted);
  const headers = ["starttime", "endtime", "startsoc", "endsoc", "totalkwh", "kwhprice", "amount"];
  console.log(toCsv(sorted, headers));
}

function outputPointStatus(list, format) {
  const sorted = [...list].sort((a, b) => String(b.timeref).localeCompare(String(a.timeref))); // timestamp desc :contentReference[oaicite:12]{index=12}
  if (format === "json") return printJson(sorted);
  const headers = ["timeref", "old_state", "new_state"];
  console.log(toCsv(sorted, headers));
}

/* -------------------- CLI -------------------- */

program
  .name("se25XX")
  .description("CLI SoftEng 2025-2026")
  .option("--base <url>", `Base URL (default ${DEFAULT_BASE})`, DEFAULT_BASE)
  .option("--insecure", "TLS sin validar certificado (solo https)", false);

program
  .command("healthcheck")
  .description("Equivalent to GET /admin/healthcheck :contentReference[oaicite:13]{index=13}")
  .action(async () => {
    const { base, insecure } = program.opts();
    const out = await requestTryApiAndNoApi({ base, insecure, method: "get", path: "/admin/healthcheck" });
    if (!out || out.res.status >= 400) return exitWithError(base, out?.tried || "/admin/healthcheck", out?.res);
    printJson(out.res.data);
  });

program
  .command("resetpoints")
  .description("Equivalent to POST /admin/resetpoints :contentReference[oaicite:14]{index=14}")
  .action(async () => {
    const { base, insecure } = program.opts();
    const out = await requestTryApiAndNoApi({
      base,
      insecure,
      method: "post",
      path: "/admin/resetpoints",
      headers: { "Content-Type": "application/json" },
      data: {},
    });
    if (!out || out.res.status >= 400) return exitWithError(base, out?.tried || "/admin/resetpoints", out?.res);
    // el PDF dice que en success devuelve 200; body puede ser simple.
    if (out.res.data && Object.keys(out.res.data).length) printJson(out.res.data);
  });

program
  .command("addpoints")
  .description("POST /admin/addpoints with multipart/form-data text/csv :contentReference[oaicite:15]{index=15}")
  .requiredOption("--source <file>", "CSV filename")
  .action(async (opts) => {
    const { base, insecure } = program.opts();
    const filePath = path.resolve(process.cwd(), opts.source);
    if (!fs.existsSync(filePath)) {
      printJson(errorLog(filePath, 400, "File not found", "Bad request"));
      process.exit(1);
    }

    const form = new FormData();
    // Campo típico "file" (coincide con muchos backends y con vuestra implementación previa)
    form.append("file", fs.createReadStream(filePath), {
      filename: path.basename(filePath),
      contentType: "text/csv",
    });

    const out = await requestTryApiAndNoApi({
      base,
      insecure,
      method: "post",
      path: "/admin/addpoints",
      data: form,
      headers: form.getHeaders(),
    });

    if (!out || out.res.status >= 400) return exitWithError(base, out?.tried || "/admin/addpoints", out?.res);
    if (out.res.data && Object.keys(out.res.data).length) printJson(out.res.data);
  });

program
  .command("points")
  .description("GET /points[?status=...] :contentReference[oaicite:16]{index=16}")
  .option("--status <status>", "available|charging|reserved|malfunction|offline")
  .option("--format <fmt>", "csv|json (default csv)", DEFAULT_FORMAT)
  .action(async (opts) => {
    const { base, insecure } = program.opts();
    const format = normalizeFormat(opts.format);

    const params = {};
    if (opts.status) params.status = opts.status;
    // Siempre pedimos JSON y convertimos si hace falta (más robusto)
    params.format = "json";

    const out = await requestTryApiAndNoApi({ base, insecure, method: "get", path: "/points", params });
    if (!out || out.res.status >= 400) return exitWithError(base, out?.tried || "/points", out?.res);

    const list = Array.isArray(out.res.data) ? out.res.data : [];
    outputPoints(list, format);
  });

program
  .command("point")
  .description("GET /point/:id (no csv) :contentReference[oaicite:17]{index=17}")
  .requiredOption("--id <id>", "Point id")
  .action(async (opts) => {
    const { base, insecure } = program.opts();
    const out = await requestTryApiAndNoApi({
      base,
      insecure,
      method: "get",
      path: `/point/${encodeURIComponent(opts.id)}`,
      params: { format: "json" },
    });
    if (!out || out.res.status >= 400) return exitWithError(base, out?.tried || `/point/${opts.id}`, out?.res);
    printJson(out.res.data);
  });

program
  .command("reserve")
  .description("POST /reserve/:id/:minutes (minutes optional) :contentReference[oaicite:18]{index=18}")
  .requiredOption("--id <id>", "Point id")
  .option("--minutes <n>", "Minutes (default 30)")
  .action(async (opts) => {
    const { base, insecure } = program.opts();
    const minutes = opts.minutes ? Number(opts.minutes) : null;
    if (opts.minutes && (!Number.isFinite(minutes) || minutes <= 0)) {
      printJson(errorLog("reserve", 400, "Invalid minutes", "Bad request"));
      process.exit(1);
    }

    const p = minutes ? `/reserve/${encodeURIComponent(opts.id)}/${encodeURIComponent(String(minutes))}` : `/reserve/${encodeURIComponent(opts.id)}`;
    const out = await requestTryApiAndNoApi({
      base,
      insecure,
      method: "post",
      path: p,
      headers: { "Content-Type": "application/json" },
      data: {},
    });
    if (!out || out.res.status >= 400) return exitWithError(base, out?.tried || p, out?.res);
    printJson(out.res.data);
  });

program
  .command("updpoint")
  .description("POST /updpoint/:id (status and/or price) :contentReference[oaicite:19]{index=19}")
  .requiredOption("--id <id>", "Point id")
  .option("--status <status>", "available|charging|reserved|malfunction|offline")
  .option("--price <price>", "kWh price (float)")
  .action(async (opts) => {
    const { base, insecure } = program.opts();
    const body = {};
    if (opts.status) body.status = opts.status;
    if (opts.price !== undefined) {
      const p = Number(opts.price);
      if (!Number.isFinite(p) || p < 0) {
        printJson(errorLog("updpoint", 400, "Invalid price", "Bad request"));
        process.exit(1);
      }
      body.kwhprice = p;
    }
    // “At least one of status/price mandatory” :contentReference[oaicite:20]{index=20}
    if (!body.status && body.kwhprice === undefined) {
      printJson(errorLog("updpoint", 400, "Missing status/price", "Bad request"));
      process.exit(1);
    }

    const p = `/updpoint/${encodeURIComponent(opts.id)}`;
    const out = await requestTryApiAndNoApi({
      base,
      insecure,
      method: "post",
      path: p,
      headers: { "Content-Type": "application/json" },
      data: body,
    });
    if (!out || out.res.status >= 400) return exitWithError(base, out?.tried || p, out?.res);
    printJson(out.res.data);
  });

program
  .command("newsession")
  .description("POST /newsession (no csv) :contentReference[oaicite:21]{index=21}")
  .requiredOption("--id <id>", "Point id")
  .requiredOption("--starttime <ts>", 'Timestamp "YYYY-MM-DD hh:mm"')
  .requiredOption("--endtime <ts>", 'Timestamp "YYYY-MM-DD hh:mm"')
  .requiredOption("--startsoc <n>", "0..100")
  .requiredOption("--endsoc <n>", "0..100")
  .requiredOption("--totalkwh <n>", "float")
  .requiredOption("--kwhprice <n>", "float")
  .requiredOption("--amount <n>", "float")
  .action(async (opts) => {
    const { base, insecure } = program.opts();

    if (!isTimestamp(opts.starttime) || !isTimestamp(opts.endtime)) {
      printJson(errorLog("newsession", 400, "Invalid timestamp format", "Bad request"));
      process.exit(1);
    }

    const startsoc = Number(opts.startsoc);
    const endsoc = Number(opts.endsoc);
    const totalkwh = Number(opts.totalkwh);
    const kwhprice = Number(opts.kwhprice);
    const amount = Number(opts.amount);

    if (![startsoc, endsoc].every((x) => Number.isFinite(x) && x >= 0 && x <= 100)) {
      printJson(errorLog("newsession", 400, "Invalid soc", "Bad request"));
      process.exit(1);
    }
    if (![totalkwh, kwhprice, amount].every((x) => Number.isFinite(x) && x >= 0)) {
      printJson(errorLog("newsession", 400, "Invalid numeric values", "Bad request"));
      process.exit(1);
    }

    const body = {
      pointid: /^\d+$/.test(String(opts.id)) ? Number(opts.id) : opts.id,
      starttime: opts.starttime,
      endtime: opts.endtime,
      startsoc,
      endsoc,
      totalkwh,
      kwhprice,
      amount,
    };

    const out = await requestTryApiAndNoApi({
      base,
      insecure,
      method: "post",
      path: "/newsession",
      headers: { "Content-Type": "application/json" },
      data: body,
    });
    if (!out || out.res.status >= 400) return exitWithError(base, out?.tried || "/newsession", out?.res);

    // Spec: empty body on success is allowed :contentReference[oaicite:22]{index=22}
    if (out.res.data && Object.keys(out.res.data).length) printJson(out.res.data);
  });

program
  .command("sessions")
  .description("GET /sessions/:id/:from/:to :contentReference[oaicite:23]{index=23}")
  .requiredOption("--id <id>", "Point id")
  .requiredOption("--from <yyyymmdd>", "YYYYMMDD")
  .requiredOption("--to <yyyymmdd>", "YYYYMMDD")
  .option("--format <fmt>", "csv|json (default csv)", DEFAULT_FORMAT)
  .action(async (opts) => {
    const { base, insecure } = program.opts();
    const format = normalizeFormat(opts.format);

    if (!isYYYYMMDD(opts.from) || !isYYYYMMDD(opts.to)) {
      printJson(errorLog("sessions", 400, "Invalid date format", "Bad request"));
      process.exit(1);
    }

    const p = `/sessions/${encodeURIComponent(opts.id)}/${encodeURIComponent(opts.from)}/${encodeURIComponent(opts.to)}`;
    const out = await requestTryApiAndNoApi({ base, insecure, method: "get", path: p, params: { format: "json" } });
    if (!out || out.res.status >= 400) return exitWithError(base, out?.tried || p, out?.res);

    const list = Array.isArray(out.res.data) ? out.res.data : [];
    outputSessions(list, format);
  });

program
  .command("pointstatus")
  .description("GET /pointstatus/:id/:from/:to :contentReference[oaicite:24]{index=24}")
  .requiredOption("--id <id>", "Point id")
  .requiredOption("--from <yyyymmdd>", "YYYYMMDD")
  .requiredOption("--to <yyyymmdd>", "YYYYMMDD")
  .option("--format <fmt>", "csv|json (default csv)", DEFAULT_FORMAT)
  .action(async (opts) => {
    const { base, insecure } = program.opts();
    const format = normalizeFormat(opts.format);

    if (!isYYYYMMDD(opts.from) || !isYYYYMMDD(opts.to)) {
      printJson(errorLog("pointstatus", 400, "Invalid date format", "Bad request"));
      process.exit(1);
    }

    const p = `/pointstatus/${encodeURIComponent(opts.id)}/${encodeURIComponent(opts.from)}/${encodeURIComponent(opts.to)}`;
    const out = await requestTryApiAndNoApi({ base, insecure, method: "get", path: p, params: { format: "json" } });
    if (!out || out.res.status >= 400) return exitWithError(base, out?.tried || p, out?.res);

    const list = Array.isArray(out.res.data) ? out.res.data : [];
    outputPointStatus(list, format);
  });

program.showHelpAfterError();
program.showSuggestionAfterError();

program.parse(process.argv);
if (process.argv.length <= 2) program.help();
