#!/usr/bin/env node

const readline = require("node:readline/promises");
const { stdin, stdout, exit } = require("node:process");

const DEFAULT_BASE = process.env.API_BASE || "http://localhost:9876/api";
const VALID_STATUSES = ["available", "charging", "reserved", "malfunction", "offline"];

const colors = {
  reset: "\x1b[0m",
  dim: "\x1b[2m",
  bold: "\x1b[1m",
  cyan: "\x1b[36m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  red: "\x1b[31m",
  blue: "\x1b[34m",
  magenta: "\x1b[35m",
  gray: "\x1b[90m",
};

function colorize(text, color) {
  if (!stdout.isTTY) return text;
  return `${color}${text}${colors.reset}`;
}

function clearScreen() {
  if (stdout.isTTY) {
    stdout.write("\x1Bc");
  }
}

function pad(value, width) {
  return String(value ?? "").padEnd(width, " ");
}

function stripAnsi(value) {
  return String(value ?? "").replace(/\x1b\[[0-9;]*m/g, "");
}

function padVisible(value, width) {
  const text = String(value ?? "");
  const visible = stripAnsi(text).length;
  if (visible >= width) return text;
  return `${text}${" ".repeat(width - visible)}`;
}

function hr(char = "-") {
  return char.repeat(72);
}

function box(lines) {
  const normalized = lines.map((line) => String(line));
  const width = Math.max(...normalized.map((line) => line.length), 0);
  const top = `+${"-".repeat(width + 2)}+`;
  console.log(top);
  for (const line of normalized) {
    console.log(`| ${pad(line, width)} |`);
  }
  console.log(top);
}

function formatValue(value) {
  if (value === null || value === undefined || value === "") return "-";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

function statusColor(status) {
  const normalized = String(status || "").toLowerCase();
  if (normalized === "available") return colors.green;
  if (normalized === "charging" || normalized === "reserved") return colors.yellow;
  if (normalized === "offline" || normalized === "malfunction") return colors.red;
  return colors.cyan;
}

function formatStatus(status) {
  const text = String(status || "-").toUpperCase();
  return colorize(text, statusColor(status));
}

function printHeader(base) {
  clearScreen();
  console.log(colorize("REST API Demo TUI", colors.bold));
  console.log(colorize("A guided terminal UI for the charging points project", colors.dim));
  console.log(hr("="));
  box([
    `API base        ${base}`,
    "Navigation      type a menu number and press Enter",
    "Defaults        press Enter to accept the suggested value",
    "Exit            Ctrl+C at any time or choose 0 from the main menu",
  ]);
}

function printSection(title) {
  console.log("");
  console.log(colorize(title, colors.bold));
  console.log(colorize(hr(), colors.gray));
}

function printSubtle(text) {
  console.log(colorize(text, colors.dim));
}

function printHint(title, lines) {
  console.log("");
  console.log(colorize(title, colors.cyan));
  for (const line of lines) {
    console.log(colorize(`  ${line}`, colors.dim));
  }
}

function printSuccess(message) {
  console.log(colorize(`OK  ${message}`, colors.green));
}

function printWarning(message) {
  console.log(colorize(`WARN ${message}`, colors.yellow));
}

function printError(message) {
  console.log(colorize(`ERR ${message}`, colors.red));
}

function printKeyValue(obj) {
  const entries = Object.entries(obj || {});
  if (entries.length === 0) {
    printWarning("No data to display.");
    return;
  }

  const width = Math.max(...entries.map(([key]) => key.length));
  for (const [key, value] of entries) {
    console.log(`${pad(key, width)} : ${formatValue(value)}`);
  }
}

function printTable(rows, columns) {
  if (!rows || rows.length === 0) {
    printWarning("No rows to display.");
    return;
  }

  const widths = {};
  for (const column of columns) {
    widths[column.key] = column.label.length;
  }

  for (const row of rows) {
    for (const column of columns) {
      widths[column.key] = Math.max(widths[column.key], formatValue(row[column.key]).length);
    }
  }

  const header = columns.map((column) => pad(column.label, widths[column.key])).join(" | ");
  const divider = columns.map((column) => "-".repeat(widths[column.key])).join("-+-");

  console.log(header);
  console.log(divider);

  for (const row of rows) {
    const rendered = {};
    for (const column of columns) {
      const raw = row[column.key];
      if (column.key === "status") rendered[column.key] = formatStatus(raw);
      else rendered[column.key] = formatValue(raw);
    }
    const coloredLine = columns.map((column) => padVisible(rendered[column.key], widths[column.key])).join(" | ");
    console.log(coloredLine);
  }
}

async function ask(rl, label, defaultValue = "", helpText = "") {
  const suffix = defaultValue !== "" ? ` [${defaultValue}]` : "";
  if (helpText) {
    printSubtle(helpText);
  }
  const answer = await rl.question(`${colorize(">", colors.blue)} ${label}${suffix}: `);
  const trimmed = answer.trim();
  return trimmed === "" ? String(defaultValue) : trimmed;
}

async function askRequired(rl, label, defaultValue = "", helpText = "") {
  while (true) {
    const value = await ask(rl, label, defaultValue, helpText);
    if (value !== "") return value;
    printWarning("This field is required.");
  }
}

async function askNumber(rl, label, defaultValue = "", helpText = "") {
  while (true) {
    const value = await askRequired(rl, label, defaultValue, helpText);
    const number = Number(value);
    if (!Number.isNaN(number)) return number;
    printWarning("Please enter a valid number.");
  }
}

async function askDateCompact(rl, label, defaultValue = "", helpText = "") {
  while (true) {
    const value = await askRequired(rl, label, defaultValue, helpText);
    if (/^\d{8}$/.test(value)) return value;
    printWarning("Use YYYYMMDD format.");
  }
}

async function pause(rl) {
  await rl.question(`\n${colorize(">", colors.blue)} Press Enter to go back to the main menu...`);
}

async function http(base, method, path, body) {
  const response = await fetch(`${base}${path}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });

  const raw = response.status === 204 ? "" : await response.text();
  let data = raw;

  try {
    data = raw ? JSON.parse(raw) : null;
  } catch {
    data = raw;
  }

  return {
    ok: response.ok,
    status: response.status,
    headers: response.headers,
    raw,
    data,
  };
}

function normalizePointRows(data) {
  if (!Array.isArray(data)) return [];
  return data.map((row) => ({
    pointid: row.pointid,
    status: row.status,
    cap: row.cap,
    lat: row.lat,
    lon: row.lon,
    providerName: row.providerName || "bestPowerGR",
  }));
}

function defaultSessionTimes() {
  return {
    starttime: "2026-05-02 18:00",
    endtime: "2026-05-02 18:30",
  };
}

function pickSuggestedId(state) {
  if (state.lastPointId) return String(state.lastPointId);
  if (state.lastPoints.length > 0) return String(state.lastPoints[0].pointid);
  return "";
}

async function choosePointId(rl, state, label = "Point ID") {
  const suggested = pickSuggestedId(state);
  if (state.lastPoints.length > 0) {
    const preview = state.lastPoints
      .slice(0, 5)
      .map((point, index) => `${index + 1}) ${point.pointid} (${point.status})`)
      .join("   ");
    printSubtle(`Recent point IDs: ${preview}`);
  }
  const raw = await askRequired(
    rl,
    label,
    suggested,
    "Tip: paste a real point ID from 'List points', or type 1-5 to pick one of the recent IDs above."
  );
  const asIndex = Number(raw);
  if (Number.isInteger(asIndex) && asIndex >= 1 && asIndex <= Math.min(5, state.lastPoints.length)) {
    return String(state.lastPoints[asIndex - 1].pointid);
  }
  return raw;
}

function printActionIntro(title, summary, lines = []) {
  printSection(title);
  box([summary, ...lines]);
}

async function showHealthcheck(state) {
  printActionIntro("Healthcheck", "Checks whether the backend and the database are both reachable.");
  const result = await http(state.base, "GET", "/admin/healthcheck");
  if (result.ok) {
    printSuccess("Backend and database are reachable.");
    printKeyValue(result.data);
  } else {
    printError(`Request failed with HTTP ${result.status}.`);
    printKeyValue(result.data);
  }
}

async function showPoints(rl, state) {
  printActionIntro(
    "List Points",
    "Shows charging points from the API in a readable table.",
    [
      "Leave the status filter empty to see every point.",
      "Useful filters: available, reserved, charging, offline, malfunction.",
    ]
  );
  const status = (await ask(
    rl,
    "Status filter",
    "available",
    "Examples: available, reserved. Leave empty only if you really want the full list."
  )).toLowerCase();
  const limit = await askNumber(
    rl,
    "Rows to show on screen",
    "20",
    "This only limits the table view, not the API result."
  );

  const params = new URLSearchParams({ format: "json" });
  if (status) params.set("status", status);

  const result = await http(state.base, "GET", `/points?${params.toString()}`);
  if (!result.ok) {
    printError(`Request failed with HTTP ${result.status}.`);
    printKeyValue(result.data);
    return;
  }

  const rows = normalizePointRows(result.data);
  state.lastPoints = rows;
  state.lastPointId = rows[0] ? rows[0].pointid : state.lastPointId;

  printSuccess(`Loaded ${rows.length} points.`);
  printTable(rows.slice(0, Math.max(1, limit)), [
    { key: "pointid", label: "Point ID" },
    { key: "status", label: "Status" },
    { key: "cap", label: "Cap" },
    { key: "lat", label: "Latitude" },
    { key: "lon", label: "Longitude" },
  ]);
  printHint("Next step ideas", [
    "Use 'Point details' to inspect one of these IDs.",
    "Use 'Reserve point' only on rows with status AVAILABLE.",
  ]);
}

async function showPointDetails(rl, state) {
  printActionIntro(
    "Point Details",
    "Shows all available information for a single charging point.",
    ["Best workflow: run 'List points' first, then reuse one of the IDs you found."]
  );
  const pointId = await choosePointId(rl, state, "Point ID to inspect");
  const result = await http(state.base, "GET", `/point/${encodeURIComponent(pointId)}`);

  if (result.ok) {
    state.lastPointId = pointId;
    printSuccess(`Loaded point ${pointId}.`);
    printKeyValue(result.data);
    return;
  }

  printError(`Request failed with HTTP ${result.status}.`);
  printKeyValue(result.data);
}

async function reservePoint(rl, state) {
  printActionIntro(
    "Reserve Point",
    "Reserves a point for a limited amount of time.",
    [
      "Choose a point whose current status is AVAILABLE.",
      "If the point is not available, the API will keep the current status and the reservation will not succeed.",
    ]
  );
  const pointId = await choosePointId(rl, state, "Point ID to reserve");
  const minutes = await askNumber(
    rl,
    "Reservation duration in minutes",
    "30",
    "Typical values: 15, 30, 45, 60. The API caps the duration at 60 minutes."
  );
  const result = await http(
    state.base,
    "POST",
    `/point/reserve/${encodeURIComponent(pointId)}/${encodeURIComponent(minutes)}`
  );

  if (result.ok) {
    state.lastPointId = pointId;
    printSuccess(`Reservation request completed for point ${pointId}.`);
    printKeyValue(result.data);
    return;
  }

  printError(`Request failed with HTTP ${result.status}.`);
  printKeyValue(result.data);
}

async function updatePoint(rl, state) {
  printActionIntro(
    "Update Point",
    "Updates the status and/or the kWh price for a point.",
    [
      `Allowed statuses: ${VALID_STATUSES.join(", ")}.`,
      "You can update just the status, just the price, or both.",
    ]
  );
  const pointId = await choosePointId(rl, state, "Point ID to update");
  const status = (await ask(
    rl,
    "New status",
    "",
    "Examples: available, charging, malfunction. Leave empty to keep the current status."
  )).toLowerCase();
  const priceRaw = await ask(
    rl,
    "New kWh price",
    "",
    "Example: 0.59. Leave empty if you do not want to change the price."
  );

  const body = {};
  if (status) body.status = status;
  if (priceRaw) body.kwhprice = Number(priceRaw);

  if (Object.keys(body).length === 0) {
    printWarning("Nothing to update.");
    return;
  }

  const result = await http(
    state.base,
    "POST",
    `/point/updpoint/${encodeURIComponent(pointId)}`,
    body
  );

  if (result.ok) {
    state.lastPointId = pointId;
    printSuccess(`Updated point ${pointId}.`);
    printKeyValue(result.data);
    return;
  }

  printError(`Request failed with HTTP ${result.status}.`);
  printKeyValue(result.data);
}

async function createSession(rl, state) {
  printActionIntro(
    "New Session",
    "Creates a charging session for a selected point.",
    [
      "This is best used after you already know a valid point ID.",
      "Times must be written as YYYY-MM-DD HH:mm.",
    ]
  );
  const pointId = await choosePointId(rl, state, "Point ID for the new session");
  const defaults = defaultSessionTimes();
  const starttime = await askRequired(
    rl,
    "Session start time",
    defaults.starttime,
    "Example: 2026-05-02 18:00"
  );
  const endtime = await askRequired(
    rl,
    "Session end time",
    defaults.endtime,
    "Example: 2026-05-02 18:30"
  );
  const startsoc = await askNumber(rl, "Battery at start (%)", "20", "Example: 20");
  const endsoc = await askNumber(rl, "Battery at end (%)", "80", "Example: 80");
  const totalkwh = await askNumber(rl, "Delivered energy (kWh)", "12.5", "Example: 12.5");
  const kwhprice = await askNumber(rl, "Price per kWh", "0.25", "Example: 0.25");
  const amount = await askNumber(rl, "Total amount", "3.12", "Example: 3.12");

  const result = await http(state.base, "POST", "/newsession", {
    pointid: Number(pointId),
    starttime,
    endtime,
    startsoc,
    endsoc,
    totalkwh,
    kwhprice,
    amount,
  });

  if (result.ok) {
    state.lastPointId = pointId;
    printSuccess(`Created a session for point ${pointId}.`);
    if (result.status === 204 || result.raw === "") {
      console.log("The API returned an empty success body, which is valid here.");
    } else {
      printKeyValue(result.data);
    }
    return;
  }

  printError(`Request failed with HTTP ${result.status}.`);
  printKeyValue(result.data);
}

async function showSessions(rl, state) {
  printActionIntro(
    "Sessions History",
    "Shows charging sessions for one point in a given date range.",
    [
      "Dates use compact format YYYYMMDD.",
      "Pick a range that actually includes the session date, otherwise you will get no content.",
    ]
  );
  const pointId = await choosePointId(rl, state, "Point ID for session history");
  const from = await askDateCompact(rl, "From date", "20260101", "Example: 20260101");
  const to = await askDateCompact(rl, "To date", "20261231", "Example: 20261231");
  const result = await http(
    state.base,
    "GET",
    `/sessions/${encodeURIComponent(pointId)}/${encodeURIComponent(from)}/${encodeURIComponent(to)}?format=json`
  );

  if (result.status === 204) {
    printWarning("No sessions found in the selected range.");
    return;
  }

  if (!result.ok) {
    printError(`Request failed with HTTP ${result.status}.`);
    printKeyValue(result.data);
    return;
  }

  printSuccess(`Loaded ${result.data.length} session(s).`);
  printTable(result.data, [
    { key: "starttime", label: "Start" },
    { key: "endtime", label: "End" },
    { key: "startsoc", label: "Start SoC" },
    { key: "endsoc", label: "End SoC" },
    { key: "totalkwh", label: "kWh" },
    { key: "kwhprice", label: "Price" },
    { key: "amount", label: "Amount" },
  ]);
}

async function showPointStatus(rl, state) {
  printActionIntro(
    "Point Status History",
    "Shows the status changes recorded for one point in a date range.",
    [
      "Dates use compact format YYYYMMDD.",
      "This is useful right after a reservation or a status update.",
    ]
  );
  const pointId = await choosePointId(rl, state, "Point ID for status history");
  const from = await askDateCompact(rl, "From date", "20260101", "Example: 20260101");
  const to = await askDateCompact(rl, "To date", "20261231", "Example: 20261231");
  const result = await http(
    state.base,
    "GET",
    `/pointstatus/${encodeURIComponent(pointId)}/${encodeURIComponent(from)}/${encodeURIComponent(to)}?format=json`
  );

  if (result.status === 204) {
    printWarning("No status changes found in the selected range.");
    return;
  }

  if (!result.ok) {
    printError(`Request failed with HTTP ${result.status}.`);
    printKeyValue(result.data);
    return;
  }

  printSuccess(`Loaded ${result.data.length} status change(s).`);
  printTable(result.data, [
    { key: "timeref", label: "Time" },
    { key: "old_state", label: "Old State" },
    { key: "new_state", label: "New State" },
  ]);
}

async function resetPoints(rl, state) {
  printActionIntro(
    "Reset Points",
    "Reloads the dataset using the backend reset endpoint.",
    ["Use this if you want to go back to a known state before testing again."]
  );
  const confirmation = (await ask(
    rl,
    "Confirmation word",
    "",
    "Type exactly RESET to proceed. Any other input cancels the operation."
  )).toUpperCase();
  if (confirmation !== "RESET") {
    printWarning("Reset cancelled.");
    return;
  }

  const result = await http(state.base, "POST", "/admin/resetPoints");
  if (result.ok) {
    state.lastPoints = [];
    state.lastPointId = "";
    printSuccess("Points reset completed.");
    printKeyValue(result.data);
    return;
  }

  printError(`Request failed with HTTP ${result.status}.`);
  printKeyValue(result.data);
}

async function changeBase(rl, state) {
  printActionIntro(
    "Change API Base",
    "Lets you point the TUI to a different backend base URL.",
    ["Example: http://localhost:9876/api"]
  );
  const nextBase = await askRequired(rl, "API base URL", state.base, "Paste the full base path used by the API.");
  state.base = nextBase.replace(/\/$/, "");
  printSuccess(`API base updated to ${state.base}.`);
}

async function runMenu(rl, state) {
  while (true) {
    printHeader(state.base);
    box([
      "1   Healthcheck          Check backend and database connectivity",
      "2   List points          Show a filtered table of charging points",
      "3   Point details        Inspect one point in depth",
      "4   Reserve point        Reserve an available point for N minutes",
      "5   Update point         Change status and/or kWh price",
      "6   New session          Insert a charging session",
      "7   Sessions history     Show sessions in a date range",
      "8   Point status history Show status changes in a date range",
      "9   Reset points         Restore the test dataset",
      "10  Change API base      Switch to another backend URL",
      "0   Exit                 Close the TUI",
    ]);

    const choice = await askRequired(
      rl,
      "Main menu choice",
      "2",
      "Start with '2' if you want to discover valid point IDs before doing other actions."
    );

    try {
      if (choice === "0") return;
      if (choice === "1") await showHealthcheck(state);
      else if (choice === "2") await showPoints(rl, state);
      else if (choice === "3") await showPointDetails(rl, state);
      else if (choice === "4") await reservePoint(rl, state);
      else if (choice === "5") await updatePoint(rl, state);
      else if (choice === "6") await createSession(rl, state);
      else if (choice === "7") await showSessions(rl, state);
      else if (choice === "8") await showPointStatus(rl, state);
      else if (choice === "9") await resetPoints(rl, state);
      else if (choice === "10") await changeBase(rl, state);
      else printWarning("Unknown option.");
    } catch (error) {
      printError(error.message || String(error));
    }

    await pause(rl);
  }
}

function printHelp() {
  console.log(`
Usage:
  npm run tui
  node tui.js

Environment:
  API_BASE=http://localhost:9876/api
`);
}

async function main() {
  if (process.argv.includes("--help") || process.argv.includes("-h")) {
    printHelp();
    return;
  }

  const rl = readline.createInterface({
    input: stdin,
    output: stdout,
  });

  rl.on("SIGINT", () => {
    rl.close();
    stdout.write("\n");
    exit(0);
  });

  const state = {
    base: DEFAULT_BASE.replace(/\/$/, ""),
    lastPoints: [],
    lastPointId: "",
  };

  try {
    await runMenu(rl, state);
  } finally {
    rl.close();
  }
}

main().catch((error) => {
  printError(error.message || String(error));
  exit(1);
});
