#!/usr/bin/env node
"use strict";

const http = require("http");
const dgram = require("dgram");
const fs = require("fs");
const path = require("path");
const os = require("os");
const zlib = require("zlib");
const crypto = require("crypto");
const { exec } = require("child_process");

const ROOT_DIR = path.resolve(__dirname, "..");
const HOST = process.env.HOST || "0.0.0.0";
const START_PORT = parseInt(process.argv[2] || process.env.PORT || "8080", 10) || 8080;
const EXTERNAL_PORT = parseInt(process.env.HOST_PORT || "", 10) || null;
const EXTERNAL_HOSTNAME = (process.env.HOST_NAME || "").trim() || null;
const DISCOVERY_PORT = parseInt(process.env.DISCOVERY_PORT || "48080", 10) || 48080;
const MULTICAST_ADDR = "239.255.80.80";
const DISCOVERY_MAGIC = "SESSIONE_PREP_V1";
const INSTANCE_ID = crypto.randomBytes(6).toString("hex");
const NO_OPEN = process.env.NO_OPEN === "1" || process.argv.includes("--no-open");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".ico": "image/x-icon",
  ".pdf": "application/pdf",
  ".txt": "text/plain; charset=utf-8",
};

const COMPRESSIBLE = new Set([".html", ".css", ".js", ".json", ".svg", ".txt"]);

// Discovered peer servers in Radmin VPN / LAN: { [instanceId]: peerObj }
const discoveredPeers = new Map();
// Active HTTP clients (devices studying on this server): { [ip]: lastSeenMs }
const activeClients = new Map();

let activeHttpPort = START_PORT;

function computeBroadcast(ip, netmask) {
  if (!ip || !netmask) return "255.255.255.255";
  const ipParts = ip.split(".").map(Number);
  const maskParts = netmask.split(".").map(Number);
  if (ipParts.length !== 4 || maskParts.length !== 4) return "255.255.255.255";
  if (ipParts.some(isNaN) || maskParts.some(isNaN)) return "255.255.255.255";
  return ipParts.map((b, i) => (b | (~maskParts[i] & 255))).join(".");
}

function isRadminInterface(name, ip) {
  return /radmin|famatech/i.test(name || "") || (typeof ip === "string" && ip.startsWith("26."));
}

function collectNetworkInterfaces(port) {
  const nets = os.networkInterfaces();
  const radmin = [];
  const lan = [];
  const otherVpn = [];

  const urlPort = EXTERNAL_PORT || port;
  const seenIps = new Set();

  for (const [name, addrs] of Object.entries(nets)) {
    if (!Array.isArray(addrs)) continue;
    for (const addr of addrs) {
      if (!addr || addr.internal) continue;
      const isIPv4 = addr.family === "IPv4" || addr.family === 4;
      if (!isIPv4) continue;
      const ip = addr.address;
      if (!ip || ip.startsWith("169.254.")) continue;

      seenIps.add(ip);
      const broadcast = computeBroadcast(ip, addr.netmask);
      const entry = {
        name,
        ip,
        netmask: addr.netmask || "",
        broadcast,
        url: `http://${ip}:${urlPort}`,
      };

      if (isRadminInterface(name, ip)) {
        radmin.push(entry);
      } else if (/WSL|Hyper-V|vEthernet|Docker/i.test(name)) {
        continue;
      } else if (/tailscale|hamachi|zerotier|tun|tap|wg/i.test(name) || ip.startsWith("100.")) {
        otherVpn.push(entry);
      } else {
        lan.push(entry);
      }
    }
  }

  // Merge host IPs passed into Docker container dynamically at startup
  const envRadmin = (process.env.HOST_RADMIN_IPS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  for (const ip of envRadmin) {
    if (!seenIps.has(ip)) {
      seenIps.add(ip);
      radmin.push({
        name: "Radmin VPN (Host)",
        ip,
        netmask: "255.0.0.0",
        broadcast: "26.255.255.255",
        url: `http://${ip}:${urlPort}`,
      });
    }
  }

  const envLan = (process.env.HOST_LAN_IPS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  for (const ip of envLan) {
    if (!seenIps.has(ip)) {
      seenIps.add(ip);
      lan.push({
        name: "LAN (Host)",
        ip,
        netmask: "255.255.255.0",
        broadcast: "255.255.255.255",
        url: `http://${ip}:${urlPort}`,
      });
    }
  }

  return { radmin, lan, otherVpn };
}

function normalizeClientIp(rawIp) {
  if (!rawIp) return "";
  if (rawIp === "::1") return "127.0.0.1";
  if (rawIp.startsWith("::ffff:")) return rawIp.slice(7);
  return rawIp;
}

function classifyClientIp(ip) {
  if (!ip || ip === "127.0.0.1") return "Локально (этот ПК)";
  if (ip.startsWith("26.")) return "Radmin VPN";
  if (ip.startsWith("100.")) return "VPN";
  return "Локальная сеть (LAN)";
}

function recordClientVisit(req) {
  const ip = normalizeClientIp(req.socket && req.socket.remoteAddress);
  if (!ip) return;
  activeClients.set(ip, Date.now());
}

function pruneMaps() {
  const now = Date.now();
  for (const [id, peer] of discoveredPeers.entries()) {
    if (now - peer.lastSeen > 35000) discoveredPeers.delete(id);
  }
  for (const [ip, ts] of activeClients.entries()) {
    if (now - ts > 15 * 60 * 1000) activeClients.delete(ip);
  }
}

function getEffectiveHostname() {
  return EXTERNAL_HOSTNAME || os.hostname();
}

function getEffectivePort() {
  return EXTERNAL_PORT || activeHttpPort;
}

function buildAnnouncePacket() {
  const pubPort = getEffectivePort();
  const { radmin, lan, otherVpn } = collectNetworkInterfaces(pubPort);
  return JSON.stringify({
    magic: DISCOVERY_MAGIC,
    type: "ANNOUNCE",
    service: "Sessione Prep",
    instanceId: INSTANCE_ID,
    hostname: getEffectiveHostname(),
    port: pubPort,
    radminIps: radmin.map((r) => r.ip),
    lanIps: [...lan.map((l) => l.ip), ...otherVpn.map((v) => v.ip)],
    ts: Date.now(),
  });
}

let globalDiscoveryTrigger = null;

function startUdpDiscovery() {
  let sock;
  try {
    sock = dgram.createSocket({ type: "udp4", reuseAddr: true });
  } catch (_) {
    return;
  }

  sock.on("error", () => {
    // Non-fatal if discovery port is restricted
  });

  sock.on("message", (msg, rinfo) => {
    let data;
    try {
      data = JSON.parse(msg.toString("utf8"));
    } catch (_) {
      return;
    }
    if (!data || data.magic !== DISCOVERY_MAGIC) return;
    if (data.instanceId === INSTANCE_ID) return;

    if (data.type === "DISCOVER") {
      const reply = Buffer.from(buildAnnouncePacket(), "utf8");
      sock.send(reply, rinfo.port, rinfo.address, () => {});
      return;
    }

    if (data.type === "ANNOUNCE" && data.instanceId && data.port) {
      const senderIp = rinfo.address;
      const preferredIp =
        senderIp && senderIp !== "127.0.0.1"
          ? senderIp
          : (Array.isArray(data.radminIps) && data.radminIps[0]) ||
            (Array.isArray(data.lanIps) && data.lanIps[0]) ||
            senderIp;
      if (!preferredIp) return;

      discoveredPeers.set(data.instanceId, {
        instanceId: data.instanceId,
        hostname: String(data.hostname || "PC"),
        ip: preferredIp,
        port: Number(data.port),
        url: `http://${preferredIp}:${Number(data.port)}`,
        via: preferredIp.startsWith("26.") ? "Radmin VPN" : "LAN / VPN",
        lastSeen: Date.now(),
      });
    }
  });

  sock.bind(DISCOVERY_PORT, "0.0.0.0", () => {
    try {
      sock.setBroadcast(true);
    } catch (_) {}

    const joinMulticastOnInterfaces = () => {
      const { radmin, lan, otherVpn } = collectNetworkInterfaces(activeHttpPort);
      for (const iface of [...radmin, ...lan, ...otherVpn]) {
        try {
          sock.addMembership(MULTICAST_ADDR, iface.ip);
        } catch (_) {}
      }
    };

    const broadcastAnnounce = () => {
      pruneMaps();
      joinMulticastOnInterfaces();
      const payload = Buffer.from(buildAnnouncePacket(), "utf8");
      const targets = new Set([MULTICAST_ADDR, "255.255.255.255"]);
      const { radmin, lan } = collectNetworkInterfaces(activeHttpPort);
      for (const r of radmin) {
        if (r.broadcast) targets.add(r.broadcast);
      }
      for (const l of lan) {
        if (l.broadcast) targets.add(l.broadcast);
      }
      for (const addr of targets) {
        try {
          sock.send(payload, DISCOVERY_PORT, addr, () => {});
        } catch (_) {}
      }
    };

    const sendDiscoverProbe = () => {
      const probe = Buffer.from(
        JSON.stringify({
          magic: DISCOVERY_MAGIC,
          type: "DISCOVER",
          instanceId: INSTANCE_ID,
          ts: Date.now(),
        }),
        "utf8"
      );
      const targets = new Set([MULTICAST_ADDR, "255.255.255.255"]);
      const { radmin, lan } = collectNetworkInterfaces(activeHttpPort);
      for (const r of radmin) {
        if (r.broadcast) targets.add(r.broadcast);
      }
      for (const l of lan) {
        if (l.broadcast) targets.add(l.broadcast);
      }
      for (const addr of targets) {
        try {
          sock.send(probe, DISCOVERY_PORT, addr, () => {});
        } catch (_) {}
      }
    };

    globalDiscoveryTrigger = () => {
      broadcastAnnounce();
      sendDiscoverProbe();
    };

    broadcastAnnounce();
    sendDiscoverProbe();
    const timer = setInterval(broadcastAnnounce, 10000);
    if (timer.unref) timer.unref();
  });
}

function probeArpRadminNeighbors() {
  return new Promise((resolve) => {
    exec("arp -a", { timeout: 1500 }, (err, stdout) => {
      if (err || !stdout) {
        resolve();
        return;
      }
      const pubPort = getEffectivePort();
      const { radmin, lan } = collectNetworkInterfaces(pubPort);
      const ownIps = new Set(["127.0.0.1", ...radmin.map((r) => r.ip), ...lan.map((l) => l.ip)]);
      const matches = stdout.match(/\b26\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/g) || [];
      const uniqueIps = [...new Set(matches)].filter(
        (ip) => !ownIps.has(ip) && !ip.endsWith(".255") && !ip.endsWith(".0")
      );
      if (uniqueIps.length === 0) {
        resolve();
        return;
      }

      const portsToTry = [...new Set([pubPort, 8080, 8081])];
      let pending = uniqueIps.length * portsToTry.length;
      const doneOne = () => {
        pending--;
        if (pending <= 0) resolve();
      };

      for (const ip of uniqueIps) {
        for (const port of portsToTry) {
          const req = http.get({ host: ip, port, path: "/healthz", timeout: 650 }, (res) => {
            let body = "";
            res.on("data", (c) => {
              if (body.length < 1024) body += c.toString("utf8");
            });
            res.on("end", () => {
              if (res.statusCode === 200) {
                try {
                  const parsed = JSON.parse(body);
                  if (parsed && parsed.status === "ok") {
                    const key = `arp-${ip}-${port}`;
                    const alreadyHas = Array.from(discoveredPeers.values()).some(
                      (p) => p.ip === ip && p.port === port
                    );
                    if (!alreadyHas) {
                      discoveredPeers.set(key, {
                        instanceId: key,
                        hostname: String(parsed.hostname || "Radmin PC"),
                        ip,
                        port,
                        url: `http://${ip}:${port}`,
                        via: "Radmin VPN",
                        lastSeen: Date.now(),
                      });
                    }
                  }
                } catch (_) {}
              }
              doneOne();
            });
          });
          req.on("timeout", () => {
            req.destroy();
            doneOne();
          });
          req.on("error", doneOne);
        }
      }
    });
  });
}

function buildNetworkStatusPayload() {
  pruneMaps();
  const hostname = getEffectiveHostname();
  const pubPort = getEffectivePort();
  const { radmin, lan, otherVpn } = collectNetworkInterfaces(pubPort);
  const now = Date.now();

  const devices = Array.from(activeClients.entries())
    .map(([ip, ts]) => ({
      ip,
      via: classifyClientIp(ip),
      isRadmin: ip.startsWith("26."),
      secondsAgo: Math.max(0, Math.round((now - ts) / 1000)),
    }))
    .sort((a, b) => a.secondsAgo - b.secondsAgo);

  const peers = Array.from(discoveredPeers.values()).map((p) => ({
    hostname: p.hostname,
    ip: p.ip,
    port: p.port,
    url: p.url,
    via: p.via,
    secondsAgo: Math.max(0, Math.round((now - p.lastSeen) / 1000)),
  }));

  return {
    supported: true,
    instanceId: INSTANCE_ID,
    hostname,
    port: pubPort,
    discoveryPort: DISCOVERY_PORT,
    localUrl: `http://localhost:${pubPort}`,
    hostnameUrl: `http://${hostname}:${pubPort}`,
    radmin: radmin.map(({ name, ip, url }) => ({ name, ip, url })),
    lan: lan.map(({ name, ip, url }) => ({ name, ip, url })),
    otherVpn: otherVpn.map(({ name, ip, url }) => ({ name, ip, url })),
    discoveredServers: peers,
    activeClients: {
      total: devices.length,
      radminCount: devices.filter((d) => d.isRadmin).length,
      devices,
    },
  };
}

function openBrowser(url) {
  if (NO_OPEN) return;
  const platform = process.platform;
  if (platform === "win32") {
    exec(`start "" "${url}"`);
  } else if (platform === "darwin") {
    exec(`open "${url}"`);
  } else if (process.env.DISPLAY || process.env.WAYLAND_DISPLAY) {
    exec(`xdg-open "${url}"`);
  }
}

const server = http.createServer((req, res) => {
  recordClientVisit(req);

  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Method Not Allowed");
    return;
  }

  let reqPath = "/";
  let searchParams = null;
  try {
    const parsed = new URL(req.url || "/", "http://localhost");
    reqPath = decodeURIComponent(parsed.pathname);
    searchParams = parsed.searchParams;
  } catch (_) {
    res.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Bad Request");
    return;
  }

  if (reqPath === "/healthz") {
    const body = JSON.stringify({
      status: "ok",
      service: "sessione-prep",
      hostname: getEffectiveHostname(),
      port: getEffectivePort(),
    });
    res.writeHead(200, {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    });
    res.end(req.method === "HEAD" ? undefined : body);
    return;
  }

  if (reqPath === "/api/network") {
    const respondJson = () => {
      const body = JSON.stringify(buildNetworkStatusPayload());
      res.writeHead(200, {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
      });
      res.end(req.method === "HEAD" ? undefined : body);
    };

    if (searchParams && searchParams.get("scan") === "1") {
      if (globalDiscoveryTrigger) globalDiscoveryTrigger();
      probeArpRadminNeighbors().then(() => {
        setTimeout(respondJson, 300);
      });
    } else {
      respondJson();
    }
    return;
  }

  if (reqPath === "/" || reqPath === "") {
    reqPath = "/index.html";
  }

  // Block hidden dotfiles (.git, .env, etc.)
  const segments = reqPath.split("/").filter(Boolean);
  if (segments.some((seg) => seg.startsWith("."))) {
    res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Forbidden");
    return;
  }

  const safeFile = path.resolve(ROOT_DIR, "." + reqPath);
  const rel = path.relative(ROOT_DIR, safeFile);
  if (rel.startsWith("..") || path.isAbsolute(rel)) {
    res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Forbidden");
    return;
  }

  fs.stat(safeFile, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("404 Not Found");
      return;
    }

    const ext = path.extname(safeFile).toLowerCase();
    const contentType = MIME_TYPES[ext] || "application/octet-stream";
    const acceptEncoding = req.headers["accept-encoding"] || "";
    const canGzip = COMPRESSIBLE.has(ext) && /\bgzip\b/.test(acceptEncoding);

    const headers = {
      "Content-Type": contentType,
      "Cache-Control": "no-cache",
      "X-Content-Type-Options": "nosniff",
    };

    if (canGzip) {
      headers["Content-Encoding"] = "gzip";
      headers["Vary"] = "Accept-Encoding";
      res.writeHead(200, headers);
      if (req.method === "HEAD") {
        res.end();
        return;
      }
      fs.createReadStream(safeFile).pipe(zlib.createGzip()).pipe(res);
    } else {
      headers["Content-Length"] = stats.size;
      res.writeHead(200, headers);
      if (req.method === "HEAD") {
        res.end();
        return;
      }
      fs.createReadStream(safeFile).pipe(res);
    }
  });
});

function listenWithFallback(port, maxTriesLeft) {
  const onError = (err) => {
    if (err.code === "EADDRINUSE" && maxTriesLeft > 0) {
      server.removeListener("error", onError);
      listenWithFallback(port + 1, maxTriesLeft - 1);
    } else {
      console.error("Ошибка запуска сервера:", err.message);
      process.exit(1);
    }
  };

  server.once("error", onError);
  server.listen(port, HOST, () => {
    server.removeListener("error", onError);
    activeHttpPort = port;
    startUdpDiscovery();

    const localUrl = `http://localhost:${port}`;
    const hostname = os.hostname();
    const { radmin, lan, otherVpn } = collectNetworkInterfaces(port);

    console.log("==============================================================");
    console.log("  Sessione Prep — Тренажер и Экзамен (Автообнаружение сети)");
    console.log("==============================================================");
    console.log(`  Локально (этот ПК):      ${localUrl}`);
    console.log(`  По имени ПК в сети:      http://${hostname}:${port}`);

    if (radmin.length > 0) {
      for (const r of radmin) {
        console.log(`  Radmin VPN (авто-IP):    ${r.url}  [${r.name}]`);
      }
    } else {
      console.log(`  Radmin VPN:              адаптер сейчас не активен (включите Radmin VPN)`);
    }

    for (const v of otherVpn) {
      console.log(`  VPN (${v.name}):         ${v.url}`);
    }

    for (const l of lan) {
      console.log(`  Локальная сеть (LAN):    ${l.url}  [${l.name}]`);
    }

    console.log(`  UDP Автообнаружение:     активно (порт ${DISCOVERY_PORT})`);
    console.log("--------------------------------------------------------------");
    console.log("  Другие устройства в Radmin VPN могут:");
    console.log("   1) Запустить find-radmin.bat — сервер найдётся сам!");
    console.log("   2) Или открыть ссылку Radmin VPN / имя ПК выше в браузере.");
    console.log("   3) На сайте нажмите «🌐 Сеть» сверху для просмотра устройств.");
    console.log("  Если Брандмауэр Windows блокирует вход — запустите allow-firewall.bat.");
    console.log("  Нажмите Ctrl+C для остановки сервера.");
    console.log("==============================================================");

    openBrowser(localUrl);
  });
}

listenWithFallback(START_PORT, 25);
