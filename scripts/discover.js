#!/usr/bin/env node
"use strict";

/**
 * Автоматическое обнаружение запущенных серверов Sessione Prep
 * в сети Radmin VPN (26.x.x.x) и локальной сети (LAN):
 *  1) UDP Broadcast / Multicast автообнаружение (порт 48080)
 *  2) Проверка активных узлов Radmin VPN из ARP-таблицы по HTTP (/healthz) —
 *     находит даже контейнеры Docker и Python-серверы на других ПК!
 */

const dgram = require("dgram");
const http = require("http");
const os = require("os");
const readline = require("readline");
const { exec, execSync } = require("child_process");

const DISCOVERY_PORT = parseInt(process.env.DISCOVERY_PORT || "48080", 10) || 48080;
const MULTICAST_ADDR = "239.255.80.80";
const DISCOVERY_MAGIC = "SESSIONE_PREP_V1";
const LIST_ONLY = process.argv.includes("--list") || process.env.NO_OPEN === "1";
const CANDIDATE_PORTS = [8080, 8081, 8082, 80];

function computeBroadcast(ip, netmask) {
  if (!ip || !netmask) return "255.255.255.255";
  const ipParts = ip.split(".").map(Number);
  const maskParts = netmask.split(".").map(Number);
  if (ipParts.length !== 4 || maskParts.length !== 4) return "255.255.255.255";
  return ipParts.map((b, i) => (b | (~maskParts[i] & 255))).join(".");
}

function getLocalInterfaces() {
  const nets = os.networkInterfaces();
  const list = [];
  const ownIps = new Set(["127.0.0.1"]);

  for (const [name, addrs] of Object.entries(nets)) {
    if (!Array.isArray(addrs)) continue;
    for (const addr of addrs) {
      if (!addr || addr.internal) continue;
      if (addr.family !== "IPv4" && addr.family !== 4) continue;
      if (!addr.address || addr.address.startsWith("169.254.")) continue;
      ownIps.add(addr.address);
      list.push({
        name,
        ip: addr.address,
        broadcast: computeBroadcast(addr.address, addr.netmask),
        isRadmin: /radmin|famatech/i.test(name) || addr.address.startsWith("26."),
      });
    }
  }
  return { list, ownIps };
}

function getArpCandidateIps(ownIps) {
  const ips = new Set();
  try {
    const out = execSync("arp -a", { encoding: "utf8", timeout: 2000 });
    const matches = out.match(/\b(?:26|\d{1,3})\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/g) || [];
    for (const ip of matches) {
      if (ownIps.has(ip)) continue;
      if (ip.endsWith(".255") || ip.endsWith(".0")) continue;
      if (ip.startsWith("224.") || ip.startsWith("239.") || ip.startsWith("169.254.")) continue;
      if (ip.startsWith("26.") || ip.startsWith("192.168.") || ip.startsWith("10.")) {
        ips.add(ip);
      }
    }
  } catch (_) {}
  return Array.from(ips);
}

function probeHttpServer(ip, port, timeoutMs = 900) {
  return new Promise((resolve) => {
    const req = http.get(
      {
        host: ip,
        port,
        path: "/healthz",
        timeout: timeoutMs,
      },
      (res) => {
        let body = "";
        res.on("data", (chunk) => {
          if (body.length < 2048) body += chunk.toString("utf8");
        });
        res.on("end", () => {
          if (res.statusCode === 200) {
            try {
              const parsed = JSON.parse(body);
              if (parsed && parsed.status === "ok") {
                resolve({
                  hostname: parsed.hostname || "Docker / Server",
                  ip,
                  port,
                  url: `http://${ip}:${port}`,
                  via: ip.startsWith("26.") ? "Radmin VPN" : "LAN",
                });
                return;
              }
            } catch (_) {}
          }
          resolve(null);
        });
      }
    );
    req.on("timeout", () => {
      req.destroy();
      resolve(null);
    });
    req.on("error", () => resolve(null));
  });
}

function discoverViaUdp(interfaces, ownIps, waitMs = 1300) {
  return new Promise((resolve) => {
    const found = new Map();
    let sock;
    try {
      sock = dgram.createSocket({ type: "udp4", reuseAddr: true });
    } catch (_) {
      resolve([]);
      return;
    }

    sock.on("error", () => {
      try {
        sock.close();
      } catch (_) {}
      resolve(Array.from(found.values()));
    });

    sock.on("message", (msg, rinfo) => {
      let data;
      try {
        data = JSON.parse(msg.toString("utf8"));
      } catch (_) {
        return;
      }
      if (!data || data.magic !== DISCOVERY_MAGIC || data.type !== "ANNOUNCE") return;
      const ip =
        rinfo.address && !ownIps.has(rinfo.address)
          ? rinfo.address
          : (Array.isArray(data.radminIps) && data.radminIps[0]) ||
            (Array.isArray(data.lanIps) && data.lanIps[0]) ||
            rinfo.address;
      if (!ip) return;
      const port = Number(data.port) || 8080;
      const key = `${ip}:${port}`;
      found.set(key, {
        hostname: String(data.hostname || "PC"),
        ip,
        port,
        url: `http://${ip}:${port}`,
        via: ip.startsWith("26.") ? "Radmin VPN" : "LAN",
        isSelf: ownIps.has(ip),
      });
    });

    sock.bind(0, "0.0.0.0", () => {
      try {
        sock.setBroadcast(true);
      } catch (_) {}

      const packet = Buffer.from(
        JSON.stringify({
          magic: DISCOVERY_MAGIC,
          type: "DISCOVER",
          ts: Date.now(),
        }),
        "utf8"
      );

      const targets = new Set([MULTICAST_ADDR, "255.255.255.255"]);
      for (const iface of interfaces) {
        if (iface.broadcast) targets.add(iface.broadcast);
      }

      const sendPing = () => {
        for (const t of targets) {
          try {
            sock.send(packet, DISCOVERY_PORT, t, () => {});
          } catch (_) {}
        }
      };

      sendPing();
      setTimeout(sendPing, 350);

      setTimeout(() => {
        try {
          sock.close();
        } catch (_) {}
        resolve(Array.from(found.values()));
      }, waitMs);
    });
  });
}

function openBrowser(url) {
  if (process.platform === "win32") {
    exec(`start "" "${url}"`);
  } else if (process.platform === "darwin") {
    exec(`open "${url}"`);
  } else if (process.env.DISPLAY || process.env.WAYLAND_DISPLAY) {
    exec(`xdg-open "${url}"`);
  }
}

async function main() {
  const { list: interfaces, ownIps } = getLocalInterfaces();
  const radminIfaces = interfaces.filter((i) => i.isRadmin);

  console.log("==============================================================");
  console.log("  Поиск серверов Sessione Prep в Radmin VPN и локальной сети...");
  console.log("==============================================================");
  if (radminIfaces.length > 0) {
    for (const r of radminIfaces) {
      console.log(`  Ваш адаптер Radmin VPN: ${r.ip} (${r.name})`);
    }
  } else {
    console.log("  [!] Адаптер Radmin VPN не обнаружен или выключен (проверяем LAN).");
  }

  const arpIps = getArpCandidateIps(ownIps);
  const httpProbes = [];
  for (const ip of arpIps) {
    for (const port of CANDIDATE_PORTS) {
      httpProbes.push(probeHttpServer(ip, port));
    }
  }

  const [udpResults, httpResults] = await Promise.all([
    discoverViaUdp(interfaces, ownIps),
    Promise.all(httpProbes),
  ]);

  const merged = new Map();
  for (const item of udpResults) {
    if (item) merged.set(`${item.ip}:${item.port}`, item);
  }
  for (const item of httpResults) {
    if (item && !merged.has(`${item.ip}:${item.port}`)) {
      merged.set(`${item.ip}:${item.port}`, item);
    }
  }

  // Sort Radmin VPN servers first
  const servers = Array.from(merged.values()).sort((a, b) => {
    const aR = a.ip.startsWith("26.") ? 0 : 1;
    const bR = b.ip.startsWith("26.") ? 0 : 1;
    return aR - bR;
  });

  if (servers.length === 0) {
    console.log("\n  Активные серверы Sessione Prep в сети пока не найдены.");
    console.log("  • Убедитесь, что вы и хост находитесь в одной сети Radmin VPN.");
    console.log("  • Если на хосте включён Брандмауэр Windows — хосту нужно запустить allow-firewall.bat.");
    console.log("  • Чтобы самому стать сервером для всех — запустите start.bat.");
    process.exit(0);
  }

  console.log(`\n  Найдено серверов: ${servers.length}\n`);
  servers.forEach((srv, idx) => {
    const selfTag = srv.isSelf ? " (этот ПК)" : "";
    console.log(`  [${idx + 1}] ${srv.url}  —  ${srv.hostname}${selfTag} [${srv.via}]`);
  });

  if (LIST_ONLY) {
    process.exit(0);
  }

  if (servers.length === 1) {
    console.log(`\n  Открываем ${servers[0].url} в браузере...`);
    openBrowser(servers[0].url);
    process.exit(0);
  }

  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  rl.question(`\n  Выберите номер сервера (1–${servers.length}) [по умолчанию 1]: `, (ans) => {
    rl.close();
    const choice = parseInt(ans.trim(), 10);
    const picked = servers[choice >= 1 && choice <= servers.length ? choice - 1 : 0];
    console.log(`  Открываем ${picked.url} в браузере...`);
    openBrowser(picked.url);
    process.exit(0);
  });
}

main();
