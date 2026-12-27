(() => {
  "use strict";

  /* --------------------------------------------------------------------------
     GitHub Repository Configuration
     Update `owner` and `repo` once your GitHub repository is created.
     All links, clone commands, and the latest .dmg release lookup update here.
  -------------------------------------------------------------------------- */
  const OPENPORTS_CONFIG = {
    owner: "ratnesh-jain",
    repo: "OpenPorts",
    fetchLatestRelease: true
  };

  const repoBaseUrl = `https://github.com/${OPENPORTS_CONFIG.owner}/${OPENPORTS_CONFIG.repo}`;
  const cloneCommand = `git clone ${repoBaseUrl}.git`;
  const ghUrls = {
    repo: repoBaseUrl,
    releases: `${repoBaseUrl}/releases`,
    dmg: `${repoBaseUrl}/releases/latest`,
    issues: `${repoBaseUrl}/issues`
  };

  function applyGitHubLinks(overrides = {}) {
    const resolved = { ...ghUrls, ...overrides };
    document.querySelectorAll("[data-gh]").forEach((el) => {
      const key = el.getAttribute("data-gh");
      if (resolved[key]) {
        el.setAttribute("href", resolved[key]);
      }
    });
    document.querySelectorAll("[data-gh-copy='clone']").forEach((el) => {
      el.setAttribute("data-copy", cloneCommand);
    });
    document.querySelectorAll("[data-gh-text='clone']").forEach((el) => {
      el.textContent = cloneCommand;
    });
  }

  function formatBytes(bytes) {
    if (!Number.isFinite(bytes) || bytes <= 0) return "";
    const mb = bytes / (1024 * 1024);
    return mb >= 1 ? `${mb.toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`;
  }

  async function hydrateLatestRelease() {
    if (!OPENPORTS_CONFIG.fetchLatestRelease || !OPENPORTS_CONFIG.owner || !OPENPORTS_CONFIG.repo) {
      return;
    }
    const apiUrl = `https://api.github.com/repos/${OPENPORTS_CONFIG.owner}/${OPENPORTS_CONFIG.repo}/releases/latest`;
    try {
      const response = await fetch(apiUrl, {
        headers: { Accept: "application/vnd.github+json" }
      });
      if (!response.ok) return;
      const release = await response.json();
      const assets = Array.isArray(release.assets) ? release.assets : [];
      const dmgAsset = assets.find((asset) =>
        typeof asset.name === "string" && asset.name.toLowerCase().endsWith(".dmg")
      );

      const tag = release.tag_name || "";
      const dateStr = release.published_at
        ? new Date(release.published_at).toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric"
          })
        : "";
      const sizeStr = dmgAsset ? formatBytes(dmgAsset.size) : "";
      const metaParts = ["Apple Silicon (arm64)", "GitHub Releases", dateStr, sizeStr].filter(Boolean);

      if (tag) {
        document.querySelectorAll("[data-release-tag]").forEach((el) => {
          el.textContent = tag;
        });
        document.querySelectorAll("[data-release-cta-label]").forEach((el) => {
          el.textContent = `Download ${tag} · Apple Silicon`;
        });
        document.querySelectorAll("[data-release-btn-label]").forEach((el) => {
          el.textContent = `Download ${dmgAsset ? dmgAsset.name : `${tag} .dmg`}`;
        });
      }

      if (metaParts.length > 0) {
        document.querySelectorAll("[data-release-meta]").forEach((el) => {
          el.textContent = metaParts.join(" · ");
        });
      }

      if (dmgAsset) {
        document.querySelectorAll("[data-release-asset]").forEach((el) => {
          el.textContent = dmgAsset.name;
        });
        applyGitHubLinks({ dmg: dmgAsset.browser_download_url });
      } else if (release.html_url) {
        applyGitHubLinks({ dmg: release.html_url });
      }
    } catch {
      // Quietly keep static GitHub Releases links when repo/release isn't live yet.
    }
  }

  applyGitHubLinks();
  hydrateLatestRelease();

  /* --------------------------------------------------------------------------
     Theme toggle (dark-first with persisted preference)
  -------------------------------------------------------------------------- */
  const root = document.documentElement;
  const themeToggle = document.getElementById("themeToggle");
  const savedTheme = localStorage.getItem("openports-theme");

  if (savedTheme === "light" || savedTheme === "dark") {
    root.setAttribute("data-theme", savedTheme);
  } else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches) {
    root.setAttribute("data-theme", "light");
  }

  function updateThemeButtonLabel() {
    const isLight = root.getAttribute("data-theme") === "light";
    themeToggle.setAttribute("aria-label", isLight ? "Switch to dark mode" : "Switch to light mode");
  }

  updateThemeButtonLabel();

  themeToggle.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    root.setAttribute("data-theme", next);
    localStorage.setItem("openports-theme", next);
    updateThemeButtonLabel();
  });

  /* --------------------------------------------------------------------------
     Live macOS menu bar clock
  -------------------------------------------------------------------------- */
  const macClock = document.getElementById("macClock");
  function updateClock() {
    const now = new Date();
    const day = now.toLocaleDateString("en-US", { weekday: "short" });
    const time = now.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
    macClock.textContent = `${day} ${time}`;
  }
  updateClock();
  setInterval(updateClock, 30000);

  /* --------------------------------------------------------------------------
     Interactive OpenPorts Menu Bar Popover Simulator
     Mirrors PortsServiceFeature & PortsServiceView state/actions
  -------------------------------------------------------------------------- */
  const INITIAL_ENDPOINTS = [
    {
      port: 3000,
      kind: "TCP",
      address: "*:3000",
      services: [
        { name: "/usr/local/bin/node", pid: 4821 },
        { name: "/usr/local/bin/node", pid: 4822 }
      ]
    },
    {
      port: 5173,
      kind: "TCP",
      address: "127.0.0.1:5173",
      services: [{ name: "/opt/homebrew/bin/node", pid: 6142 }]
    },
    {
      port: 5353,
      kind: "UDP",
      address: "*:5353",
      services: [{ name: "mDNSResponder", pid: 344 }]
    },
    {
      port: 5432,
      kind: "TCP",
      address: "127.0.0.1:5432",
      services: [{ name: "/opt/homebrew/opt/postgresql/bin/postgres", pid: 912 }]
    },
    {
      port: 6379,
      kind: "TCP",
      address: "127.0.0.1:6379",
      services: [{ name: "/opt/homebrew/bin/redis-server", pid: 1208 }]
    },
    {
      port: 8080,
      kind: "TCP",
      address: "*:8080",
      services: [{ name: "/usr/bin/python3", pid: 7315 }]
    },
    {
      port: 1900,
      kind: "UDP",
      address: "*:1900",
      services: [{ name: "/usr/libexec/rapportd", pid: 498 }]
    }
  ];

  const SPAWNABLE_SERVERS = [
    { port: 3001, kind: "TCP", address: "*:3001", name: "/usr/local/bin/next-server" },
    { port: 8000, kind: "TCP", address: "127.0.0.1:8000", name: "/opt/homebrew/bin/uvicorn" },
    { port: 8088, kind: "TCP", address: "*:8088", name: "/usr/local/bin/docker-proxy" },
    { port: 443, kind: "TCP", address: "*:443", name: "/opt/homebrew/bin/caddy" },
    { port: 3002, kind: "TCP", address: "127.0.0.1:3002", name: "/opt/homebrew/bin/grafana" },
    { port: 5354, kind: "UDP", address: "127.0.0.1:5354", name: "/opt/homebrew/sbin/dnsmasq" }
  ];

  const state = {
    entries: cloneInitial(),
    searchText: "",
    protocol: "ALL",
    isRefreshing: false,
    isOpen: true,
    confirmingPID: null,
    expandedPort: null,
    newlySpawnedPort: null,
    errorMessage: null,
    terminatingPIDs: new Set(),
    copiedPort: null,
    lastUpdated: new Date(),
    nextPID: 8400
  };

  function cloneInitial() {
    return INITIAL_ENDPOINTS.map((item) => ({
      port: item.port,
      kind: item.kind,
      address: item.address,
      services: item.services.map((s) => ({ ...s }))
    }));
  }

  const statusItemBtn = document.getElementById("statusItemBtn");
  const popoverWindow = document.getElementById("popoverWindow");
  const popoverClosedHint = document.getElementById("popoverClosedHint");
  const reopenPopoverBtn = document.getElementById("reopenPopoverBtn");
  const popSubtitle = document.getElementById("popSubtitle");
  const popRefreshBtn = document.getElementById("popRefreshBtn");
  const popSearchInput = document.getElementById("popSearchInput");
  const popClearSearch = document.getElementById("popClearSearch");
  const popSegThumb = document.getElementById("popSegThumb");
  const popSegButtons = Array.from(document.querySelectorAll(".pop-seg-btn"));
  const popErrorBanner = document.getElementById("popErrorBanner");
  const popErrorText = document.getElementById("popErrorText");
  const popErrorDismiss = document.getElementById("popErrorDismiss");
  const popList = document.getElementById("popList");
  const popUpdated = document.getElementById("popUpdated");
  const popResetBtn = document.getElementById("popResetBtn");
  const popQuitBtn = document.getElementById("popQuitBtn");
  const demoToast = document.getElementById("demoToast");
  const sandboxLogList = document.getElementById("sandboxLogList");
  const sbRefreshBtn = document.getElementById("sbRefreshBtn");
  const sbSpawnBtn = document.getElementById("sbSpawnBtn");
  const sbErrorBtn = document.getElementById("sbErrorBtn");
  const sbResetBtn = document.getElementById("sbResetBtn");
  const sandboxChips = Array.from(document.querySelectorAll(".sandbox-chip"));

  let toastTimer = null;
  let copyTimer = null;
  let spawnFlashTimer = null;

  function logEvent(tag, message) {
    if (!sandboxLogList) return;
    const item = document.createElement("li");
    item.className = "sandbox-log-item";

    const time = document.createElement("span");
    time.className = "log-time";
    time.textContent = formatTimestamp(new Date());

    const badge = document.createElement("span");
    badge.className = `log-tag log-tag-${tag.toLowerCase()}`;
    badge.textContent = tag.toUpperCase();

    const msg = document.createElement("span");
    msg.className = "log-msg";
    msg.textContent = message;

    item.append(time, badge, msg);
    sandboxLogList.prepend(item);

    while (sandboxLogList.children.length > 24) {
      sandboxLogList.removeChild(sandboxLogList.lastChild);
    }
  }

  function showToast(message) {
    demoToast.textContent = message;
    demoToast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      demoToast.classList.remove("is-visible");
    }, 2200);
  }

  function basename(path) {
    if (!path) return "Unknown process";
    const parts = path.split("/");
    return parts[parts.length - 1] || path;
  }

  function formatTimestamp(date) {
    return date.toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    });
  }

  function getFilteredEntries() {
    const query = state.searchText.trim().toLowerCase();
    return state.entries
      .filter((item) => {
        if (state.protocol !== "ALL" && item.kind !== state.protocol) {
          return false;
        }
        if (!query) return true;
        if (String(item.port).includes(query)) return true;
        if (item.kind.toLowerCase().includes(query)) return true;
        return item.services.some(
          (svc) =>
            svc.name.toLowerCase().includes(query) ||
            String(svc.pid).includes(query)
        );
      })
      .sort((a, b) => (a.port !== b.port ? a.port - b.port : a.kind.localeCompare(b.kind)));
  }

  function setPopoverOpen(open) {
    state.isOpen = open;
    statusItemBtn.classList.toggle("is-active", open);
    statusItemBtn.setAttribute("aria-expanded", String(open));
    popoverWindow.classList.toggle("is-closed", !open);
    popoverClosedHint.hidden = open;
    if (open) {
      triggerRefresh(false);
    }
  }

  function triggerRefresh(showToastMessage) {
    if (state.isRefreshing) return;
    if (!state.isOpen) setPopoverOpen(true);
    state.isRefreshing = true;
    state.errorMessage = null;
    popRefreshBtn.classList.add("is-spinning");
    popUpdated.textContent = "Refreshing…";
    renderErrorBanner();
    renderSubtitle();
    logEvent("SCAN", "lsof -nP -iTCP -sTCP:LISTEN & -iUDP");

    setTimeout(() => {
      state.isRefreshing = false;
      state.lastUpdated = new Date();
      popRefreshBtn.classList.remove("is-spinning");
      popUpdated.textContent = `Updated ${formatTimestamp(state.lastUpdated)}`;
      render();
      logEvent("SCAN", `${state.entries.length} listening port(s) found`);
      if (showToastMessage) {
        showToast(`Scanned ${state.entries.length} listening ports`);
      }
    }, 360);
  }

  function renderErrorBanner() {
    if (!popErrorBanner) return;
    if (state.errorMessage) {
      popErrorText.textContent = state.errorMessage;
      popErrorBanner.hidden = false;
    } else {
      popErrorBanner.hidden = true;
    }
  }

  function renderQuickChips() {
    sandboxChips.forEach((chip) => {
      const match =
        (chip.dataset.quickSearch || "") === state.searchText &&
        (chip.dataset.quickProto || "ALL") === state.protocol;
      chip.classList.toggle("is-active", match);
    });
  }

  function spawnMockServer() {
    if (!state.isOpen) setPopoverOpen(true);
    const activePorts = new Set(state.entries.map((e) => e.port));
    const available = SPAWNABLE_SERVERS.filter((s) => !activePorts.has(s.port));
    let next;
    if (available.length > 0) {
      next = available[Math.floor(Math.random() * available.length)];
    } else {
      const port = 9000 + Math.floor(Math.random() * 900);
      next = { port, kind: "TCP", address: `127.0.0.1:${port}`, name: "/usr/local/bin/dev-server" };
    }
    const pid = state.nextPID++;
    state.entries.push({
      port: next.port,
      kind: next.kind,
      address: next.address,
      services: [{ name: next.name, pid }]
    });
    state.searchText = "";
    state.protocol = "ALL";
    popSearchInput.value = "";
    state.newlySpawnedPort = next.port;
    state.lastUpdated = new Date();
    render();
    logEvent("SPAWN", `${basename(next.name)} listening on :${next.port} (${next.kind}, PID ${pid})`);
    showToast(`Spawned ${basename(next.name)} on port ${next.port}`);
    clearTimeout(spawnFlashTimer);
    spawnFlashTimer = setTimeout(() => {
      state.newlySpawnedPort = null;
      render();
    }, 1250);
  }

  function triggerSimulatedError() {
    if (!state.isOpen) setPopoverOpen(true);
    state.errorMessage = "Port discovery failed: Permission denied running /usr/sbin/lsof";
    renderErrorBanner();
    logEvent("ERR", state.errorMessage);
    showToast("Simulated error banner — click × to dismiss");
  }

  function renderSubtitle() {
    const count = state.entries.length;
    if (count === 0) {
      popSubtitle.textContent = state.isRefreshing ? "Scanning…" : "No listeners";
      return;
    }
    popSubtitle.textContent = `${count} listening ${count === 1 ? "port" : "ports"}`;
  }

  function renderSegmentedControl() {
    const idx = popSegButtons.findIndex((b) => b.dataset.protocol === state.protocol);
    popSegThumb.style.transform = `translateX(${Math.max(0, idx) * 100}%)`;
    popSegButtons.forEach((btn) => {
      const selected = btn.dataset.protocol === state.protocol;
      btn.classList.toggle("is-selected", selected);
      btn.setAttribute("aria-selected", String(selected));
    });
  }

  function renderEmptyState(isFiltered) {
    const wrap = document.createElement("div");
    wrap.className = "pop-empty";

    const icon = document.createElement("div");
    icon.className = "pop-empty-icon";
    icon.innerHTML = isFiltered
      ? `<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="11" cy="11" r="7"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>`
      : `<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="9"></circle><line x1="4" y1="4" x2="20" y2="20"></line></svg>`;

    const title = document.createElement("strong");
    title.textContent = isFiltered ? "No matching ports" : "No active ports";

    const desc = document.createElement("p");
    desc.textContent = isFiltered
      ? "Try a different port number, process name, or protocol filter."
      : "Listening TCP and UDP ports will appear here.";

    const action = document.createElement("button");
    action.type = "button";
    action.className = "mini-btn";
    action.textContent = isFiltered ? "Clear Filters" : "Restore Demo Ports";
    action.addEventListener("click", () => {
      if (isFiltered) {
        state.searchText = "";
        state.protocol = "ALL";
        popSearchInput.value = "";
        render();
      } else {
        resetDemo();
      }
    });

    wrap.append(icon, title, desc, action);
    popList.replaceChildren(wrap);
  }

  function createIconButton(title, className, svgHTML, onClick) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `row-action-btn ${className}`;
    btn.title = title;
    btn.setAttribute("aria-label", title);
    btn.innerHTML = svgHTML;
    btn.addEventListener("click", onClick);
    return btn;
  }

  function render() {
    renderSubtitle();
    renderSegmentedControl();
    renderErrorBanner();
    renderQuickChips();
    popClearSearch.hidden = state.searchText.length === 0;
    const isModified =
      state.entries.length !== INITIAL_ENDPOINTS.length ||
      state.searchText.length > 0 ||
      state.protocol !== "ALL" ||
      state.errorMessage !== null;
    popResetBtn.hidden = !isModified;
    if (!state.isRefreshing) {
      popUpdated.textContent = `Updated ${formatTimestamp(state.lastUpdated)}`;
    }

    const filtered = getFilteredEntries();
    if (state.entries.length === 0) {
      renderEmptyState(false);
      return;
    }
    if (filtered.length === 0) {
      renderEmptyState(true);
      return;
    }

    const frag = document.createDocumentFragment();
    filtered.forEach((entry, index) => {
      const primary = entry.services[0];
      const isTCP = entry.kind === "TCP";
      const isConfirming = primary && state.confirmingPID === primary.pid;
      const isTerminating = primary && state.terminatingPIDs.has(primary.pid);
      const isCopied = state.copiedPort === entry.port;
      const isExpanded = state.expandedPort === entry.port;

      const row = document.createElement("div");
      row.className = "port-row";
      row.setAttribute("role", "listitem");
      if (isConfirming) row.classList.add("is-confirming");
      if (isCopied) row.classList.add("did-copy");
      if (state.newlySpawnedPort === entry.port) row.classList.add("is-new");

      const main = document.createElement("div");
      main.className = "port-row-main";
      main.addEventListener("click", (event) => {
        if (event.target.closest("button")) return;
        state.expandedPort = isExpanded ? null : entry.port;
        render();
      });

      const portCol = document.createElement("div");
      portCol.className = "port-col";
      const portNum = document.createElement("span");
      portNum.className = "port-number";
      portNum.textContent = String(entry.port);
      const pill = document.createElement("span");
      pill.className = `proto-pill ${isTCP ? "proto-tcp" : "proto-udp"}`;
      pill.textContent = entry.kind;
      portCol.append(portNum, pill);

      const svcCol = document.createElement("div");
      svcCol.className = "service-col";
      svcCol.title = primary ? `${primary.name} (PID ${primary.pid})` : "No process info available";
      const svcName = document.createElement("span");
      svcName.className = "service-name";
      svcName.textContent = primary ? basename(primary.name) : "Unknown process";
      const svcMeta = document.createElement("div");
      svcMeta.className = "service-meta";
      if (primary) {
        const pidSpan = document.createElement("span");
        pidSpan.textContent = `PID ${primary.pid}`;
        svcMeta.appendChild(pidSpan);
      }
      if (entry.services.length > 1) {
        const more = document.createElement("span");
        more.className = "service-more";
        more.textContent = `+${entry.services.length - 1} more`;
        svcMeta.appendChild(more);
      }
      svcCol.append(svcName, svcMeta);

      main.append(portCol, svcCol);

      if (isTerminating) {
        const spinner = document.createElement("span");
        spinner.className = "row-spinner";
        spinner.setAttribute("aria-label", "Terminating");
        main.appendChild(spinner);
      } else {
        const actions = document.createElement("div");
        actions.className = "row-actions";

        if (isTCP) {
          actions.appendChild(
            createIconButton(
              `Open http://localhost:${entry.port}`,
              "",
              `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>`,
              () => {
              logEvent("FIND", `open http://localhost:${entry.port}`);
              showToast(`Preview: would open http://localhost:${entry.port}`);
            }
            )
          );
        }

        actions.appendChild(
          createIconButton(
            isCopied ? "Copied" : `Copy port ${entry.port}`,
            isCopied ? "is-copied" : "",
            isCopied
              ? `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`
              : `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="12" height="12" rx="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>`,
            () => {
              if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(String(entry.port)).catch(() => {});
              }
              state.copiedPort = entry.port;
              render();
              logEvent("COPY", `copied port ${entry.port} to clipboard`);
              showToast(`Copied port ${entry.port}`);
              clearTimeout(copyTimer);
              copyTimer = setTimeout(() => {
                state.copiedPort = null;
                render();
              }, 1200);
            }
          )
        );

        if (primary) {
          actions.appendChild(
            createIconButton(
              `Terminate PID ${primary.pid}`,
              `is-stop ${isConfirming ? "is-armed" : ""}`,
              `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"></circle><rect x="9" y="9" width="6" height="6" rx="1"></rect></svg>`,
              () => {
                state.confirmingPID = isConfirming ? null : primary.pid;
                render();
              }
            )
          );
        }

        main.appendChild(actions);
      }

      row.appendChild(main);

      if (isExpanded && primary && !isConfirming) {
        const details = document.createElement("div");
        details.className = "port-details";
        const pathLine = document.createElement("div");
        pathLine.innerHTML = `<strong>path:</strong> `;
        pathLine.appendChild(document.createTextNode(primary.name));
        const addrLine = document.createElement("div");
        addrLine.innerHTML = `<strong>bind:</strong> `;
        addrLine.appendChild(
          document.createTextNode(`${entry.address || `*:${entry.port}`} (${entry.kind}${isTCP ? " LISTEN" : ""})`)
        );
        details.append(pathLine, addrLine);
        if (entry.services.length > 1) {
          const pidsLine = document.createElement("div");
          pidsLine.innerHTML = `<strong>pids:</strong> `;
          pidsLine.appendChild(document.createTextNode(entry.services.map((s) => s.pid).join(", ")));
          details.appendChild(pidsLine);
        }
        row.appendChild(details);
      }

      if (isConfirming && primary) {
        const bar = document.createElement("div");
        bar.className = "terminate-bar";

        const label = document.createElement("span");
        label.className = "terminate-label";
        label.textContent = `Stop PID ${primary.pid}?`;

        const btns = document.createElement("div");
        btns.className = "terminate-btns";

        const cancelBtn = document.createElement("button");
        cancelBtn.type = "button";
        cancelBtn.className = "mini-btn";
        cancelBtn.textContent = "Cancel";
        cancelBtn.addEventListener("click", () => {
          state.confirmingPID = null;
          render();
        });

        const termBtn = document.createElement("button");
        termBtn.type = "button";
        termBtn.className = "mini-btn";
        termBtn.title = `Send SIGTERM to PID ${primary.pid}`;
        termBtn.textContent = "Terminate";
        termBtn.addEventListener("click", () => confirmTerminate(primary.pid, false));

        const killBtn = document.createElement("button");
        killBtn.type = "button";
        killBtn.className = "mini-btn mini-btn-danger";
        killBtn.title = `Send SIGKILL to PID ${primary.pid}`;
        killBtn.textContent = "Force Kill";
        killBtn.addEventListener("click", () => confirmTerminate(primary.pid, true));

        btns.append(cancelBtn, termBtn, killBtn);
        bar.append(label, btns);
        row.appendChild(bar);
      }

      frag.appendChild(row);

      if (index < filtered.length - 1) {
        const div = document.createElement("div");
        div.className = "port-row-divider";
        frag.appendChild(div);
      }
    });

    popList.replaceChildren(frag);
  }

  function confirmTerminate(pid, force) {
    const target = state.entries.find((entry) => entry.services[0]?.pid === pid);
    const label = target ? `${basename(target.services[0].name)} (:${target.port})` : `PID ${pid}`;
    state.confirmingPID = null;
    if (state.terminatingPIDs.has(pid)) return;
    state.terminatingPIDs.add(pid);
    render();
    logEvent("KILL", `kill -${force ? "9" : "15"} ${pid} → ${label}`);

    setTimeout(() => {
      state.terminatingPIDs.delete(pid);
      state.entries = state.entries.filter((entry) => entry.services[0]?.pid !== pid);
      if (target && state.expandedPort === target.port) state.expandedPort = null;
      state.lastUpdated = new Date();
      render();
      showToast(`Simulated ${force ? "SIGKILL" : "SIGTERM"} sent to ${label}`);
    }, 340);
  }

  function resetDemo() {
    state.entries = cloneInitial();
    state.searchText = "";
    state.protocol = "ALL";
    state.confirmingPID = null;
    state.expandedPort = null;
    state.newlySpawnedPort = null;
    state.errorMessage = null;
    state.terminatingPIDs.clear();
    state.lastUpdated = new Date();
    popSearchInput.value = "";
    if (!state.isOpen) setPopoverOpen(true);
    render();
    logEvent("SCAN", "demo reset — 7 initial ports restored");
    showToast("Demo ports restored");
  }

  statusItemBtn.addEventListener("click", () => setPopoverOpen(!state.isOpen));
  reopenPopoverBtn.addEventListener("click", () => setPopoverOpen(true));
  popQuitBtn.addEventListener("click", () => {
    setPopoverOpen(false);
    logEvent("SCAN", "popover closed (app stays in menu bar)");
    showToast("Popover closed — click the network icon to reopen");
  });
  popRefreshBtn.addEventListener("click", () => triggerRefresh(true));
  popResetBtn.addEventListener("click", resetDemo);
  if (sbRefreshBtn) sbRefreshBtn.addEventListener("click", () => triggerRefresh(true));
  if (sbSpawnBtn) sbSpawnBtn.addEventListener("click", spawnMockServer);
  if (sbErrorBtn) sbErrorBtn.addEventListener("click", triggerSimulatedError);
  if (sbResetBtn) sbResetBtn.addEventListener("click", resetDemo);
  if (popErrorDismiss) {
    popErrorDismiss.addEventListener("click", () => {
      state.errorMessage = null;
      render();
      logEvent("SCAN", "error banner dismissed");
    });
  }

  sandboxChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      if (!state.isOpen) setPopoverOpen(true);
      state.searchText = chip.dataset.quickSearch || "";
      state.protocol = chip.dataset.quickProto || "ALL";
      popSearchInput.value = state.searchText;
      render();
      const count = getFilteredEntries().length;
      const summary = state.searchText
        ? `query="${state.searchText}" (${count} match${count === 1 ? "" : "es"})`
        : `protocol=${state.protocol} (${count} match${count === 1 ? "" : "es"})`;
      logEvent("FIND", summary);
    });
  });

  popSearchInput.addEventListener("input", (event) => {
    state.searchText = event.target.value;
    render();
    if (state.searchText.trim().length > 0) {
      const count = getFilteredEntries().length;
      logEvent("FIND", `query="${state.searchText.trim()}" → ${count} match${count === 1 ? "" : "es"}`);
    }
  });

  popClearSearch.addEventListener("click", () => {
    state.searchText = "";
    popSearchInput.value = "";
    popSearchInput.focus();
    render();
    logEvent("FIND", "search cleared");
  });

  popSegButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.protocol = btn.dataset.protocol;
      render();
      logEvent("FIND", `protocol filter → ${state.protocol}`);
    });
  });

  document.addEventListener("keydown", (event) => {
    const active = document.activeElement;
    const isTyping = active && (active.tagName === "INPUT" || active.tagName === "TEXTAREA");
    if (event.key === "Escape") {
      if (state.confirmingPID !== null || state.errorMessage !== null) {
        state.confirmingPID = null;
        state.errorMessage = null;
        render();
      }
      return;
    }
    if (isTyping) return;
    if (event.key === "/") {
      const demoSection = document.getElementById("demo");
      if (demoSection) {
        event.preventDefault();
        if (!state.isOpen) setPopoverOpen(true);
        popSearchInput.focus();
      }
    }
  });

  logEvent("SCAN", "lsof -nP -iTCP -sTCP:LISTEN & -iUDP");
  logEvent("SCAN", "7 listening ports ready — try hovering or clicking");
  render();

  /* --------------------------------------------------------------------------
     Interactive Architecture Explorer
  -------------------------------------------------------------------------- */
  const MODULES = {
    app: {
      kind: "macOS Application Target",
      title: "OpenPorts.app",
      desc: "Bootstraps NSApplication with .accessory activation policy (LSUIElement = 1), builds the root TCA Store, and hosts the status bar item plus 360×440 transient NSPopover.",
      files: [
        "OpenPorts/MyApp.swift",
        "OpenPorts/StatusItemHost.swift",
        "OpenPorts/Info.plist",
        "OpenPorts/OpenPorts.entitlements"
      ],
      deps: ["AppFeature", "PortsServiceFeature", "ComposableArchitecture"]
    },
    AppFeature: {
      kind: "Library Product",
      title: "AppFeature",
      desc: "The root Composable Architecture reducer that scopes state and actions into PortsServiceFeature, paired with AppView for the menu bar popover content.",
      files: [
        "Sources/AppFeature/AppFeature.swift",
        "Sources/AppFeature/AppView.swift"
      ],
      deps: ["PortsServiceFeature", "Models", "ComposableArchitecture"]
    },
    PortsServiceFeature: {
      kind: "Library Product",
      title: "PortsServiceFeature",
      desc: "Owns listening port state, search & protocol filtering, error banners, and two-step process termination. Renders the native SwiftUI list, hover actions, and inline confirmation drawer.",
      files: [
        "Sources/PortsServiceFeature/PortsServiceFeature.swift",
        "Sources/PortsServiceFeature/PortsServiceView.swift"
      ],
      deps: ["NetworkService", "Models", "ComposableArchitecture"]
    },
    NetworkService: {
      kind: "Package Target",
      title: "NetworkService",
      desc: "Defines the @DependencyClient interface and typed NetworkServiceError, backed by the NetworkLiveEngine actor that shells out to /usr/sbin/lsof, /bin/ps, and sends signals via Darwin.kill.",
      files: [
        "Sources/NetworkService/NetworkService.swift",
        "Sources/NetworkService/NetworkLiveEngine.swift"
      ],
      deps: ["Models", "Dependencies", "DependenciesMacros"]
    },
    Models: {
      kind: "Core Package Target",
      title: "Models",
      desc: "Zero-dependency Sendable, Codable, Equatable value types shared across the entire package: PortEndpoint, ServiceEndpoint, and NetworkSnapshot.",
      files: ["Sources/Models/PortModels.swift"],
      deps: []
    },
    AppFeatureTests: {
      kind: "Test Target",
      title: "AppFeatureTests",
      desc: "Verifies lsof line parsing and invalid-PID termination guards alongside exhaustive TCA TestStore tests for refresh, error, filtering, and termination flows.",
      files: [
        "Tests/AppFeatureTests/NetworkServiceTests.swift",
        "Tests/AppFeatureTests/PortsServiceFeatureTests.swift"
      ],
      deps: ["AppFeature", "PortsServiceFeature", "NetworkService", "Models", "Swift Testing"]
    }
  };

  const archNodes = Array.from(document.querySelectorAll(".arch-node"));
  const archKind = document.getElementById("archKind");
  const archTitle = document.getElementById("archTitle");
  const archDesc = document.getElementById("archDesc");
  const archFiles = document.getElementById("archFiles");
  const archDeps = document.getElementById("archDeps");

  function selectModule(key) {
    const mod = MODULES[key];
    if (!mod) return;

    archNodes.forEach((node) => {
      const nodeKey = node.dataset.module;
      const isSelected = nodeKey === key;
      const isDep = mod.deps.includes(nodeKey);
      node.classList.toggle("is-active", isSelected);
      node.classList.toggle("is-dep", !isSelected && isDep);
      node.setAttribute("aria-selected", String(isSelected));
    });

    archKind.textContent = mod.kind;
    archTitle.textContent = mod.title;
    archDesc.textContent = mod.desc;

    archFiles.replaceChildren(
      ...mod.files.map((file) => {
        const li = document.createElement("li");
        li.textContent = file;
        return li;
      })
    );

    if (mod.deps.length === 0) {
      const chip = document.createElement("span");
      chip.className = "dep-chip dep-chip-none";
      chip.textContent = "Zero dependencies";
      archDeps.replaceChildren(chip);
    } else {
      archDeps.replaceChildren(
        ...mod.deps.map((dep) => {
          const chip = document.createElement("span");
          chip.className = "dep-chip";
          chip.textContent = dep;
          return chip;
        })
      );
    }
  }

  archNodes.forEach((node) => {
    node.addEventListener("click", () => selectModule(node.dataset.module));
  });

  selectModule("AppFeature");

  /* --------------------------------------------------------------------------
     Copy build commands
  -------------------------------------------------------------------------- */
  document.querySelectorAll(".copy-cmd-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const text = btn.dataset.copy;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).catch(() => {});
      }
      const prev = btn.textContent;
      btn.textContent = "Copied";
      btn.classList.add("is-copied");
      setTimeout(() => {
        btn.textContent = prev;
        btn.classList.remove("is-copied");
      }, 1400);
    });
  });

  /* --------------------------------------------------------------------------
     Scroll reveal animations
  -------------------------------------------------------------------------- */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }
})();
