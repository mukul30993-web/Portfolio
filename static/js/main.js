document.addEventListener("DOMContentLoaded", () => {
    initMobileNav();
    initFlashAlerts();
    initScrollReveal();
    initScrollRunner();
    initHeroPixelBg();
    initGameEmojiPopups();
    initArcadeBadgeCycler();
    initScrollTopRocket();
    initPasswordToggle();
    initAdminEditDrawers();
    initAvatarAnimations();
    initDevWorkspace();
    initHoldIntroGate();
});

function initMobileNav() {
    const toggle = document.getElementById("nav-toggle");
    const links = document.getElementById("nav-links");
    if (!toggle || !links) return;

    toggle.addEventListener("click", () => {
        const isOpen = links.classList.toggle("is-open");
        toggle.setAttribute("aria-expanded", String(isOpen));
    });

    links.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
            links.classList.remove("is-open");
            toggle.setAttribute("aria-expanded", "false");
        });
    });
}

function initFlashAlerts() {
    document.querySelectorAll(".flash-close").forEach((btn) => {
        btn.addEventListener("click", () => {
            const alert = btn.closest(".flash-alert");
            if (alert) alert.remove();
        });
    });
}

function initScrollReveal() {
    const elements = document.querySelectorAll(".reveal");
    if (!elements.length) return;

    if (!("IntersectionObserver" in window)) {
        elements.forEach((el) => el.classList.add("is-visible"));
        return;
    }

    document.documentElement.classList.add("js-reveal");

    function revealVisibleNow() {
        const vh = window.innerHeight || document.documentElement.clientHeight;
        elements.forEach((el) => {
            if (el.classList.contains("is-visible")) return;
            const rect = el.getBoundingClientRect();
            if (rect.top <= vh * 0.94 && rect.bottom >= 0) {
                el.classList.add("is-visible");
            }
        });
    }

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    observer.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.06, rootMargin: "0px 0px -24px 0px" }
    );

    elements.forEach((el) => observer.observe(el));
    window.addEventListener("scroll", revealVisibleNow, { passive: true });
    revealVisibleNow();
}

function initScrollRunner() {
    const runner = document.getElementById("pixel-runner");
    const progressFill = document.getElementById("scroll-progress-fill");
    const header = document.querySelector(".site-header");
    if (!runner || !progressFill) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let lastScrollY = window.scrollY;
    let idleTimer = null;
    let rafPending = false;
    let lastSparkX = -999;

    function spawnSpark(x) {
        if (!header || prefersReducedMotion || Math.abs(x - lastSparkX) < 28) return;
        lastSparkX = x;
        const spark = document.createElement("span");
        const colors = ["#2563eb", "#ff5a36"];
        const pick = colors[Math.floor(Math.random() * colors.length)];
        spark.style.cssText =
            "position:absolute;top:40px;left:0;width:4px;height:4px;pointer-events:none;z-index:55;" +
            `background:${pick};` +
            `transform:translate3d(${(x + 10).toFixed(1)}px, 0, 0);opacity:0.9;transition:opacity 0.45s linear, transform 0.45s linear;`;
        header.appendChild(spark);
        requestAnimationFrame(() => {
            spark.style.opacity = "0";
            spark.style.transform = `translate3d(${(x - 6).toFixed(1)}px, 4px, 0)`;
        });
        setTimeout(() => spark.remove(), 480);
    }

    function updateRunner(isScrollingEvent) {
        rafPending = false;
        const currentY = window.scrollY;
        const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        const progress = maxScroll > 0 ? Math.min(1, Math.max(0, currentY / maxScroll)) : 0;

        progressFill.style.width = `${(progress * 100).toFixed(2)}%`;

        const goalFlag = document.getElementById("track-goal-flag");
        if (goalFlag) {
            goalFlag.classList.toggle("is-reached", progress >= 0.96);
        }

        const trackWidth = Math.max(0, window.innerWidth - 48);
        const posX = 8 + progress * trackWidth;
        let bounceY = 0;

        if (isScrollingEvent && !prefersReducedMotion) {
            const delta = currentY - lastScrollY;
            if (delta < -1) {
                runner.classList.add("facing-left");
            } else if (delta > 1) {
                runner.classList.remove("facing-left");
            }

            const stride = Math.floor(Math.abs(currentY) / 22) % 2;
            runner.classList.add("is-walking");
            runner.classList.toggle("step-a", stride === 0);
            runner.classList.toggle("step-b", stride === 1);
            bounceY = stride === 1 ? -2 : 0;
            spawnSpark(posX);

            clearTimeout(idleTimer);
            idleTimer = setTimeout(() => {
                runner.classList.remove("is-walking", "step-a", "step-b", "facing-left");
                runner.style.transform = `translate3d(${posX.toFixed(1)}px, 0, 0)`;
            }, 260);
        }

        runner.style.transform = `translate3d(${posX.toFixed(1)}px, ${bounceY}px, 0)`;
        lastScrollY = currentY;
    }

    function scheduleUpdate(isScrollingEvent) {
        if (rafPending) return;
        rafPending = true;
        requestAnimationFrame(() => updateRunner(isScrollingEvent));
    }

    window.addEventListener("scroll", () => scheduleUpdate(true), { passive: true });
    window.addEventListener("resize", () => scheduleUpdate(false));

    updateRunner(false);
}

function initHeroPixelBg() {
    const canvas = document.getElementById("hero-bg-canvas");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const hero = canvas.closest(".hero-dotgrid");
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const grid = 40;
    const pointer = { x: -999, y: -999 };
    const drifters = [];
    const ripples = [];
    const palette = ["#2563eb", "#ff5a36"];
    const shapes = ["square", "plus", "diamond", "pixelL"];

    let width = 0;
    let height = 0;
    let tick = 0;

    function resize() {
        const rect = canvas.getBoundingClientRect();
        const dpr = window.devicePixelRatio || 1;
        width = Math.max(1, rect.width);
        height = Math.max(1, rect.height);
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        seedDrifters();
    }

    function makeDrifter(index, randomY) {
        return {
            x: Math.random() * width,
            y: randomY ? Math.random() * height : height + 20,
            vx: (Math.random() - 0.5) * 0.45,
            vy: -(0.35 + Math.random() * 0.65),
            size: 5 + (index % 3) * 2,
            shape: shapes[index % shapes.length],
            color: palette[index % palette.length],
            alpha: 0.25 + Math.random() * 0.4,
            phase: Math.random() * Math.PI * 2,
        };
    }

    function seedDrifters() {
        drifters.length = 0;
        for (let i = 0; i < 28; i++) {
            drifters.push(makeDrifter(i, true));
        }
    }

    function drawShape(d) {
        ctx.save();
        ctx.globalAlpha = d.alpha;
        ctx.strokeStyle = d.color;
        ctx.fillStyle = d.color;
        ctx.lineWidth = 1.4;
        const x = Math.round(d.x);
        const y = Math.round(d.y);
        const s = d.size;

        if (d.shape === "square") {
            ctx.strokeRect(x - s / 2, y - s / 2, s, s);
        } else if (d.shape === "plus") {
            ctx.beginPath();
            ctx.moveTo(x - s / 2, y);
            ctx.lineTo(x + s / 2, y);
            ctx.moveTo(x, y - s / 2);
            ctx.lineTo(x, y + s / 2);
            ctx.stroke();
        } else if (d.shape === "diamond") {
            ctx.beginPath();
            ctx.moveTo(x, y - s / 2);
            ctx.lineTo(x + s / 2, y);
            ctx.lineTo(x, y + s / 2);
            ctx.lineTo(x - s / 2, y);
            ctx.closePath();
            ctx.stroke();
        } else {
            ctx.fillRect(x - 3, y - 3, 3, 3);
            ctx.fillRect(x - 3, y, 3, 3);
            ctx.fillRect(x, y, 3, 3);
        }
        ctx.restore();
    }

    function drawFrame() {
        tick += 1;
        ctx.clearRect(0, 0, width, height);

        for (let x = 20; x < width; x += grid) {
            for (let y = 20; y < height; y += grid) {
                const wave = Math.sin(x * 0.015 + y * 0.015 - tick * 0.03) * 0.5 + 0.5;
                const dist = Math.hypot(x - pointer.x, y - pointer.y);

                if (dist < 135) {
                    const strength = 1 - dist / 135;
                    ctx.fillStyle = `rgba(37, 99, 235, ${(0.24 + strength * 0.65).toFixed(3)})`;
                    const dotSize = 2 + Math.round(strength * 2.5);
                    ctx.fillRect(x - dotSize / 2, y - dotSize / 2, dotSize, dotSize);
                } else {
                    const alpha = 0.08 + wave * 0.14;
                    ctx.fillStyle = `rgba(20, 20, 19, ${alpha.toFixed(3)})`;
                    ctx.fillRect(x - 1, y - 1, 2, 2);
                }
            }
        }

        drifters.forEach((d, idx) => {
            if (!prefersReducedMotion) {
                d.x += d.vx + Math.sin(tick * 0.02 + d.phase) * 0.15;
                d.y += d.vy;
                if (d.y < -20 || d.x < -20 || d.x > width + 20) {
                    drifters[idx] = makeDrifter(idx, false);
                    return;
                }
            }

            if (pointer.x > 0 && pointer.y > 0) {
                const pDist = Math.hypot(d.x - pointer.x, d.y - pointer.y);
                if (pDist < 150) {
                    ctx.strokeStyle = d.color;
                    ctx.globalAlpha = (1 - pDist / 150) * 0.45;
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.moveTo(d.x, d.y);
                    ctx.lineTo(pointer.x, pointer.y);
                    ctx.stroke();
                    ctx.globalAlpha = 1;
                }
            }

            drawShape(d);
        });

        for (let i = ripples.length - 1; i >= 0; i--) {
            const rp = ripples[i];
            rp.size += 3.5;
            rp.alpha -= 0.025;
            if (rp.alpha <= 0) {
                ripples.splice(i, 1);
                continue;
            }
            const r = rp.size / 2;
            ctx.strokeStyle = rp.color;
            ctx.globalAlpha = rp.alpha;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(rp.x, rp.y - r);
            ctx.lineTo(rp.x + r, rp.y);
            ctx.lineTo(rp.x, rp.y + r);
            ctx.lineTo(rp.x - r, rp.y);
            ctx.closePath();
            ctx.stroke();
            ctx.globalAlpha = 1;
        }

        if (!prefersReducedMotion) {
            requestAnimationFrame(drawFrame);
        }
    }

    if (hero) {
        hero.addEventListener("mousemove", (event) => {
            const rect = canvas.getBoundingClientRect();
            pointer.x = event.clientX - rect.left;
            pointer.y = event.clientY - rect.top;
        });

        hero.addEventListener("mouseleave", () => {
            pointer.x = -999;
            pointer.y = -999;
        });

        hero.addEventListener("click", (event) => {
            if (prefersReducedMotion) return;
            const rect = canvas.getBoundingClientRect();
            ripples.push({
                x: event.clientX - rect.left,
                y: event.clientY - rect.top,
                size: 12,
                alpha: 0.85,
                color: palette[Math.floor(Math.random() * palette.length)],
            });
        });
    }

    window.addEventListener("resize", () => {
        resize();
        if (prefersReducedMotion) drawFrame();
    });

    resize();
    drawFrame();
}

function initGameEmojiPopups() {
    const hero = document.getElementById("home");
    const buttons = document.querySelectorAll(".game-emoji-float");
    if (!hero || !buttons.length) return;

    const sparks = ["✨", "⭐", "🪙", "⚡", "🎮"];

    buttons.forEach((btn) => {
        btn.addEventListener("click", (event) => {
            event.stopPropagation();
            const heroRect = hero.getBoundingClientRect();
            const btnRect = btn.getBoundingClientRect();
            const originX = btnRect.left - heroRect.left + btnRect.width / 2;
            const originY = btnRect.top - heroRect.top;

            const xp = document.createElement("span");
            xp.className = "xp-popup";
            xp.textContent = btn.dataset.xp || "+100 XP";
            xp.style.left = `${originX}px`;
            xp.style.top = `${originY - 8}px`;
            hero.appendChild(xp);
            setTimeout(() => xp.remove(), 880);

            for (let i = 0; i < 4; i++) {
                const spark = document.createElement("span");
                spark.className = "emoji-spark";
                spark.textContent = sparks[(i + Math.floor(Math.random() * sparks.length)) % sparks.length];
                spark.style.left = `${originX - 8}px`;
                spark.style.top = `${originY + 8}px`;
                const angle = (-Math.PI * 0.9) + (i / 3) * (Math.PI * 0.8);
                spark.style.setProperty("--tx", `${Math.cos(angle) * 34}px`);
                spark.style.setProperty("--ty", `${Math.sin(angle) * 34 - 10}px`);
                hero.appendChild(spark);
                setTimeout(() => spark.remove(), 680);
            }
        });
    });
}

function initArcadeBadgeCycler() {
    const badge = document.querySelector(".hero-arcade-badge");
    if (!badge) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    const labels = [
        "⚡ PAPER & INK 2D // PORTFOLIO v2.0",
        "🐍 PYTHON & FLASK ENGINEER",
        "🗄️ MYSQL & REST API BUILDER",
        "💻 INTERACTIVE 2D WORKSPACE",
    ];
    let idx = 0;

    setInterval(() => {
        idx = (idx + 1) % labels.length;
        badge.style.opacity = "0.25";
        setTimeout(() => {
            badge.textContent = labels[idx];
            badge.style.opacity = "1";
        }, 120);
    }, 3200);
}

function initScrollTopRocket() {
    const rocket = document.getElementById("scroll-top-rocket");
    if (!rocket) return;

    function toggleRocket() {
        rocket.classList.toggle("is-shown", window.scrollY > 360);
    }

    rocket.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    });

    window.addEventListener("scroll", toggleRocket, { passive: true });
    toggleRocket();
}

function initPasswordToggle() {
    const toggleBtn = document.getElementById("toggle-password");
    const passwordInput = document.getElementById("admin-password");
    if (!toggleBtn || !passwordInput) return;

    const eyeOpen = toggleBtn.querySelector(".icon-eye-open");
    const eyeClosed = toggleBtn.querySelector(".icon-eye-closed");

    toggleBtn.addEventListener("click", () => {
        const showing = passwordInput.type === "text";
        passwordInput.type = showing ? "password" : "text";
        toggleBtn.setAttribute("aria-pressed", String(!showing));
        toggleBtn.setAttribute("aria-label", showing ? "Show password" : "Hide password");
        if (eyeOpen && eyeClosed) {
            eyeOpen.style.display = showing ? "block" : "none";
            eyeClosed.style.display = showing ? "none" : "block";
        }
    });
}

function initAdminEditDrawers() {
    document.querySelectorAll(".edit-toggle-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            const drawer = document.getElementById(btn.dataset.target || "");
            if (!drawer) return;
            const willShow = drawer.hidden;
            drawer.hidden = !willShow;
            btn.textContent = willShow ? "Close" : "Edit";
        });
    });

    document.querySelectorAll(".edit-cancel-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            const drawer = document.getElementById(btn.dataset.target || "");
            if (!drawer) return;
            drawer.hidden = true;
            const toggle = document.querySelector(`.edit-toggle-btn[data-target="${btn.dataset.target}"]`);
            if (toggle) toggle.textContent = "Edit";
        });
    });
}

function initAvatarAnimations() {
    const frames = document.querySelectorAll(".avatar-animated");
    if (!frames.length) return;

    const lines = ["PYTHON + FLASK", "COFFEE +10 HP", "READY TO SHIP!", "MYSQL + REST API"];
    let idx = 0;

    frames.forEach((frame) => {
        const hudTag = frame.querySelector(".avatar-hud-tag");

        function triggerHop() {
            frame.classList.remove("is-hopping");
            void frame.offsetWidth;
            frame.classList.add("is-hopping");

            if (hudTag) {
                hudTag.textContent = "P1 // BOOST!";
                setTimeout(() => {
                    hudTag.textContent = "P1 // IDLE";
                }, 900);
            }

            const existing = frame.querySelector(".avatar-speech-bubble");
            if (existing) existing.remove();

            const bubble = document.createElement("span");
            bubble.className = "avatar-speech-bubble";
            bubble.textContent = lines[idx % lines.length];
            idx += 1;
            frame.appendChild(bubble);
            setTimeout(() => bubble.remove(), 1100);
            setTimeout(() => frame.classList.remove("is-hopping"), 460);
        }

        frame.addEventListener("click", triggerHop);
        frame.addEventListener("keydown", (event) => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                triggerHop();
            }
        });
    });
}

function initDevWorkspace() {
    const panel = document.getElementById("desk-scene-panel");
    const outputEl = document.getElementById("terminal-output");
    const form = document.getElementById("terminal-form");
    const input = document.getElementById("terminal-input");
    if (!outputEl || !form || !input) return;

    const statusPill = document.getElementById("desk-status-pill");
    const screenLine1 = document.getElementById("desk-screen-line-1");
    const screenLine2 = document.getElementById("desk-screen-line-2");
    const screenLine3 = document.getElementById("desk-screen-line-3");
    const noteLine1 = document.getElementById("desk-note-line-1");
    const noteLine2 = document.getElementById("desk-note-line-2");
    const arcadeToggleBtn = document.getElementById("desk-arcade-toggle");
    const arcadeRestartBtn = document.getElementById("desk-arcade-restart");
    const arcadeExitBtn = document.getElementById("desk-arcade-exit");
    const arcadeOverlay = document.getElementById("desk-arcade-overlay");
    const arcadeCanvas = document.getElementById("desk-arcade-canvas");
    const arcadeScoreEl = document.getElementById("arcade-score");
    const arcadeBestEl = document.getElementById("arcade-best");
    const arcadeComboEl = document.getElementById("arcade-combo");
    const arcadeLivesEl = document.getElementById("arcade-lives");
    const chaosToggleBtn = document.getElementById("desk-chaos-toggle");
    const clockHour = document.getElementById("desk-clock-hour");
    const clockMin = document.getElementById("desk-clock-min");
    const clockSec = document.getElementById("desk-clock-sec");

    function updateDeskClock() {
        const now = new Date();
        const s = now.getSeconds();
        const m = now.getMinutes() + s / 60;
        const h = (now.getHours() % 12) + m / 60;
        const degToRad = Math.PI / 180;
        function setHand(el, deg, len) {
            if (!el) return;
            const rad = (deg - 90) * degToRad;
            el.setAttribute("x2", (63 + Math.cos(rad) * len).toFixed(1));
            el.setAttribute("y2", (112 + Math.sin(rad) * len).toFixed(1));
        }
        setHand(clockHour, h * 30, 11);
        setHand(clockMin, m * 6, 15.5);
        setHand(clockSec, s * 6, 17);
    }

    updateDeskClock();
    setInterval(updateDeskClock, 1000);

    const notes = [
        ["PYTHON", "+ FLASK"],
        ["BUGS:", "ZERO!"],
        ["HIRE", "MUKUL!"],
        ["TEA ->", "CLEAN CODE"],
    ];

    let lampOn = false;
    let coffeeCount = 1;
    let noteIdx = 0;
    let audioCtx = null;

    function playSynth(kind) {
        try {
            const Ctx = window.AudioContext || window.webkitAudioContext;
            if (!Ctx) return;
            if (!audioCtx) audioCtx = new Ctx();
            if (audioCtx.state === "suspended") audioCtx.resume();

            const now = audioCtx.currentTime;
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.connect(gain);
            gain.connect(audioCtx.destination);

            if (kind === "good") {
                osc.type = "triangle";
                osc.frequency.setValueAtTime(523.25, now);
                osc.frequency.exponentialRampToValueAtTime(880, now + 0.09);
                gain.gain.setValueAtTime(0.08, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
                osc.start(now);
                osc.stop(now + 0.12);
            } else if (kind === "bad") {
                osc.type = "sawtooth";
                osc.frequency.setValueAtTime(190, now);
                osc.frequency.exponentialRampToValueAtTime(95, now + 0.14);
                gain.gain.setValueAtTime(0.08, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
                osc.start(now);
                osc.stop(now + 0.15);
            } else if (kind === "chaos") {
                osc.type = "square";
                osc.frequency.setValueAtTime(330, now);
                osc.frequency.setValueAtTime(440, now + 0.06);
                osc.frequency.setValueAtTime(659, now + 0.12);
                gain.gain.setValueAtTime(0.06, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
                osc.start(now);
                osc.stop(now + 0.24);
            } else {
                osc.type = "sine";
                osc.frequency.setValueAtTime(460, now);
                gain.gain.setValueAtTime(0.04, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
                osc.start(now);
                osc.stop(now + 0.05);
            }
        } catch (_err) {
            /* ignore audio restrictions cleanly */
        }
    }

    function updateMonitorScreen(line1, line2, line3) {
        if (screenLine1) screenLine1.textContent = line1;
        if (screenLine2) screenLine2.textContent = line2;
        if (screenLine3) screenLine3.textContent = line3;
    }

    function floatDeskSticker(text) {
        if (!panel) return;
        const old = panel.querySelector(".desk-float-sticker");
        if (old) old.remove();
        const tag = document.createElement("span");
        tag.className = "desk-float-sticker";
        tag.textContent = text;
        panel.appendChild(tag);
        setTimeout(() => tag.remove(), 950);
    }

    function appendLine(text, className) {
        const div = document.createElement("div");
        div.className = className;
        div.textContent = text;
        outputEl.appendChild(div);
        outputEl.scrollTop = outputEl.scrollHeight;
    }

    /* --- Playable 2D Mini-Game: Bug Smasher (Hearts, Combos, Gold Boost) --- */
    let arcadeOpen = false;
    let arcadeRaf = null;
    let score = 0;
    let bestScore = 0;
    let lives = 3;
    let combo = 1;
    let streak = 0;
    let wideUntil = 0;
    let gameOver = false;
    try {
        bestScore = Number(localStorage.getItem("portfolio_arcade_best") || 0) || 0;
    } catch (_e) {}
    if (arcadeBestEl) arcadeBestEl.textContent = String(bestScore);

    const game = {
        w: 380,
        h: 230,
        paddleX: 190,
        basePaddleW: 76,
        paddleW: 76,
        keys: { left: false, right: false },
        items: [],
        pops: [],
        lastSpawn: 0,
        lastTick: 0,
    };

    function updateArcadeHud() {
        if (arcadeScoreEl) arcadeScoreEl.textContent = String(score);
        if (arcadeComboEl) arcadeComboEl.textContent = `x${combo}`;
        if (arcadeLivesEl) arcadeLivesEl.textContent = lives > 0 ? "\u2665".repeat(lives) : "GAME OVER";
    }

    function resetGameVars() {
        score = 0;
        lives = 3;
        combo = 1;
        streak = 0;
        wideUntil = 0;
        gameOver = false;
        game.paddleW = game.basePaddleW;
        game.items = [];
        game.pops = [];
        game.lastSpawn = 0;
        game.lastTick = 0;
        updateArcadeHud();
    }

    function syncArcadeSize() {
        if (!arcadeCanvas) return;
        const rect = arcadeCanvas.getBoundingClientRect();
        const dpr = window.devicePixelRatio || 1;
        game.w = Math.max(240, rect.width || 380);
        game.h = Math.max(170, rect.height || 220);
        arcadeCanvas.width = Math.floor(game.w * dpr);
        arcadeCanvas.height = Math.floor(game.h * dpr);
        const ctx = arcadeCanvas.getContext("2d");
        if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        game.paddleX = Math.max(game.paddleW / 2, Math.min(game.w - game.paddleW / 2, game.paddleX));
    }

    function spawnArcadeItem() {
        const roll = Math.random();
        let kind = "good";
        let label = ["</>", "{ }", "PY", "SQL"][Math.floor(Math.random() * 4)];
        if (roll < 0.27) {
            kind = "bug";
            label = "BUG";
        } else if (roll < 0.37) {
            kind = "boost";
            label = "WIDE";
        }
        game.items.push({
            x: 24 + Math.random() * (game.w - 48),
            y: -16,
            vy: 96 + Math.min(85, score * 0.22) + Math.random() * 75,
            kind,
            label,
        });
    }

    function arcadeLoop(now) {
        if (!arcadeOpen || !arcadeCanvas) return;
        const ctx = arcadeCanvas.getContext("2d");
        if (!ctx) return;

        if (!game.lastTick) game.lastTick = now;
        const dt = Math.min(0.05, (now - game.lastTick) / 1000);
        game.lastTick = now;

        game.paddleW = now < wideUntil ? 118 : game.basePaddleW;

        if (!gameOver) {
            if (game.keys.left) game.paddleX -= 280 * dt;
            if (game.keys.right) game.paddleX += 280 * dt;
            game.paddleX = Math.max(game.paddleW / 2 + 6, Math.min(game.w - game.paddleW / 2 - 6, game.paddleX));

            if (now - game.lastSpawn > 520) {
                spawnArcadeItem();
                game.lastSpawn = now;
            }
        }

        ctx.clearRect(0, 0, game.w, game.h);
        ctx.fillStyle = "#f6f2e9";
        ctx.fillRect(0, 0, game.w, game.h);

        ctx.fillStyle = "rgba(20, 20, 19, 0.12)";
        for (let gx = 16; gx < game.w; gx += 24) {
            for (let gy = 16; gy < game.h; gy += 24) {
                ctx.fillRect(gx, gy, 2, 2);
            }
        }

        const paddleY = game.h - 24;
        const paddleLeft = game.paddleX - game.paddleW / 2;

        if (!gameOver) {
            for (let i = game.items.length - 1; i >= 0; i--) {
                const it = game.items[i];
                it.y += it.vy * dt;

                if (it.y + 11 >= paddleY && it.y - 11 <= paddleY + 14 && Math.abs(it.x - game.paddleX) <= game.paddleW / 2 + 16) {
                    if (it.kind === "bug") {
                        lives = Math.max(0, lives - 1);
                        streak = 0;
                        combo = 1;
                        game.pops.push({ x: it.x, y: paddleY - 8, text: "-1 HEART!", color: "#ff5a36", alpha: 1 });
                        playSynth("bad");
                        if (lives === 0) gameOver = true;
                    } else if (it.kind === "boost") {
                        wideUntil = now + 6000;
                        score += 20;
                        game.pops.push({ x: it.x, y: paddleY - 8, text: "WIDE +20!", color: "#2563eb", alpha: 1 });
                        playSynth("chaos");
                    } else {
                        streak += 1;
                        combo = Math.min(4, 1 + Math.floor(streak / 3));
                        const pts = 10 * combo;
                        score += pts;
                        game.pops.push({ x: it.x, y: paddleY - 8, text: `+${pts}${combo > 1 ? ` x${combo}` : ""}`, color: "#2563eb", alpha: 1 });
                        playSynth("good");
                    }

                    if (score > bestScore) {
                        bestScore = score;
                        if (arcadeBestEl) arcadeBestEl.textContent = String(bestScore);
                        try {
                            localStorage.setItem("portfolio_arcade_best", String(bestScore));
                        } catch (_e) {}
                    }
                    updateArcadeHud();
                    game.items.splice(i, 1);
                    continue;
                }

                if (it.y > game.h + 24) {
                    game.items.splice(i, 1);
                    continue;
                }

                ctx.save();
                ctx.fillStyle = it.kind === "bug" ? "#ff5a36" : it.kind === "boost" ? "#2563eb" : "#facc15";
                ctx.strokeStyle = "#141413";
                ctx.lineWidth = 2;
                ctx.fillRect(it.x - 19, it.y - 11, 38, 22);
                ctx.strokeRect(it.x - 19, it.y - 11, 38, 22);
                ctx.fillStyle = it.kind === "boost" ? "#fffdf7" : "#141413";
                ctx.font = "bold 10px monospace";
                ctx.textAlign = "center";
                ctx.textBaseline = "middle";
                ctx.fillText(it.label, it.x, it.y + 1);
                ctx.restore();
            }
        }

        for (let i = game.pops.length - 1; i >= 0; i--) {
            const p = game.pops[i];
            p.y -= 42 * dt;
            p.alpha -= 1.6 * dt;
            if (p.alpha <= 0) {
                game.pops.splice(i, 1);
                continue;
            }
            ctx.save();
            ctx.globalAlpha = Math.max(0, p.alpha);
            ctx.fillStyle = p.color;
            ctx.font = "bold 12px monospace";
            ctx.textAlign = "center";
            ctx.fillText(p.text, p.x, p.y);
            ctx.restore();
        }

        ctx.fillStyle = "#141413";
        ctx.fillRect(paddleLeft + 3, paddleY + 3, game.paddleW, 14);
        ctx.fillStyle = now < wideUntil ? "#facc15" : "#2563eb";
        ctx.strokeStyle = "#141413";
        ctx.lineWidth = 2;
        ctx.fillRect(paddleLeft, paddleY, game.paddleW, 14);
        ctx.strokeRect(paddleLeft, paddleY, game.paddleW, 14);
        ctx.fillStyle = now < wideUntil ? "#141413" : "#fffdf7";
        ctx.font = "bold 9px monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(now < wideUntil ? "BOOST.PY" : "MUKUL.PY", game.paddleX, paddleY + 7);

        if (gameOver) {
            const cw = 210;
            const ch = 78;
            const cx = (game.w - cw) / 2;
            const cy = (game.h - ch) / 2;
            ctx.fillStyle = "#141413";
            ctx.fillRect(cx + 4, cy + 4, cw, ch);
            ctx.fillStyle = "#fffdf7";
            ctx.strokeStyle = "#141413";
            ctx.lineWidth = 2.5;
            ctx.fillRect(cx, cy, cw, ch);
            ctx.strokeRect(cx, cy, cw, ch);
            ctx.fillStyle = "#ff5a36";
            ctx.font = "bold 14px monospace";
            ctx.textAlign = "center";
            ctx.fillText("OUT OF HEARTS!", game.w / 2, cy + 25);
            ctx.fillStyle = "#141413";
            ctx.font = "bold 11px monospace";
            ctx.fillText(`SCORE: ${score}  |  CLICK ↻ TO RETRY`, game.w / 2, cy + 51);
        }

        arcadeRaf = requestAnimationFrame(arcadeLoop);
    }

    function setArcadeMode(open) {
        arcadeOpen = Boolean(open);
        if (arcadeOverlay) arcadeOverlay.hidden = !arcadeOpen;
        if (arcadeToggleBtn) arcadeToggleBtn.classList.toggle("is-active", arcadeOpen);
        if (statusPill) statusPill.textContent = arcadeOpen ? "STATUS: PLAYING 2D" : "STATUS: CODING";

        if (arcadeOpen) {
            resetGameVars();
            requestAnimationFrame(() => {
                syncArcadeSize();
                arcadeRaf = requestAnimationFrame(arcadeLoop);
            });
            playSynth("good");
        } else if (arcadeRaf) {
            cancelAnimationFrame(arcadeRaf);
            arcadeRaf = null;
        }
    }

    if (arcadeCanvas) {
        arcadeCanvas.addEventListener("pointermove", (event) => {
            const rect = arcadeCanvas.getBoundingClientRect();
            if (!rect.width) return;
            game.paddleX = ((event.clientX - rect.left) / rect.width) * game.w;
        });
    }

    window.addEventListener("keydown", (event) => {
        if (!arcadeOpen) return;
        if (event.key === "ArrowLeft" || event.key === "a" || event.key === "A") game.keys.left = true;
        if (event.key === "ArrowRight" || event.key === "d" || event.key === "D") game.keys.right = true;
    });
    window.addEventListener("keyup", (event) => {
        if (event.key === "ArrowLeft" || event.key === "a" || event.key === "A") game.keys.left = false;
        if (event.key === "ArrowRight" || event.key === "d" || event.key === "D") game.keys.right = false;
    });

    /* --- Fullscreen 2D Chaos Sticker Rain --- */
    let chaosActive = false;
    let chaosRainTimer = null;
    let chaosAutoStopTimer = null;
    let rainLayer = null;

    function stopChaosMode() {
        chaosActive = false;
        if (panel) panel.classList.remove("is-chaos-on");
        if (chaosToggleBtn) chaosToggleBtn.classList.remove("is-active");
        if (chaosRainTimer) {
            clearInterval(chaosRainTimer);
            chaosRainTimer = null;
        }
        if (chaosAutoStopTimer) {
            clearTimeout(chaosAutoStopTimer);
            chaosAutoStopTimer = null;
        }
        if (rainLayer) {
            setTimeout(() => {
                if (!chaosActive && rainLayer) {
                    rainLayer.remove();
                    rainLayer = null;
                }
            }, 900);
        }
    }

    function spawnChaosSticker() {
        if (!rainLayer || !chaosActive) return;
        const labels = ["</>", "{ }", "PY", "FLASK", "MYSQL", "⚡", "★", "BUG=0"];
        const variants = ["", "sticker-blue", "sticker-coral"];
        const el = document.createElement("button");
        el.type = "button";
        el.className = `chaos-sticker ${variants[Math.floor(Math.random() * variants.length)]}`;
        el.textContent = labels[Math.floor(Math.random() * labels.length)];
        el.style.left = `${4 + Math.random() * 88}%`;
        el.style.setProperty("--fall-dur", `${(3.2 + Math.random() * 2.2).toFixed(2)}s`);
        el.style.setProperty("--drift-x", `${Math.round((Math.random() - 0.5) * 140)}px`);
        el.style.setProperty("--rot-start", `${Math.round((Math.random() - 0.5) * 30)}deg`);
        el.style.setProperty("--rot-end", `${Math.round((Math.random() - 0.5) * 60)}deg`);
        el.addEventListener("click", () => {
            playSynth("good");
            floatDeskSticker("POP! +5");
            el.remove();
        });
        rainLayer.appendChild(el);
        setTimeout(() => el.remove(), 5500);
    }

    function startChaosMode() {
        if (!rainLayer) {
            rainLayer = document.createElement("div");
            rainLayer.className = "chaos-rain-layer";
            rainLayer.id = "chaos-rain-layer";
            document.body.appendChild(rainLayer);
        }
        chaosActive = true;
        if (panel) {
            panel.classList.remove("is-chaos-on");
            void panel.offsetWidth;
            panel.classList.add("is-chaos-on");
        }
        if (chaosToggleBtn) chaosToggleBtn.classList.add("is-active");
        if (statusPill) statusPill.textContent = "STATUS: CHAOS MODE";
        playSynth("chaos");

        for (let i = 0; i < 6; i++) spawnChaosSticker();
        chaosRainTimer = setInterval(spawnChaosSticker, 240);
        chaosAutoStopTimer = setTimeout(() => {
            if (chaosActive) {
                stopChaosMode();
                if (statusPill && !arcadeOpen) statusPill.textContent = "STATUS: CODING";
            }
        }, 12000);
    }

    const commandMap = {
        help: () => ({
            lines: [
                "Commands: play | chaos | about | skills | projects | contact | coffee | lamp | note | clear",
            ],
            screen: ["> help --all", "try 'play' or 'chaos'!", "2D sandbox active"],
        }),
        whoami: () => ({
            lines: ["mukul (B.A. IT @ Panjab University, Chandigarh — Python & Full-Stack Dev)"],
            screen: ["> whoami", "role: Python + Flask Dev", "loc: Chandigarh, IN"],
        }),
        about: () => ({
            lines: [
                "Name     : Mukul",
                "Degree   : B.A. Information Technology (2023-2026), Panjab University",
                "Focus    : Database-driven Flask web apps, REST APIs, clean 2D UIs",
            ],
            screen: ["> cat about.md", "Panjab Univ (2023-26)", "Python | Flask | SQL"],
        }),
        skills: () => ({
            lines: [
                "Languages : Python, JavaScript, HTML5, CSS3, SQL",
                "Backend   : Flask, REST APIs, OOP, Debugging",
                "Databases : MySQL, MongoDB | Tools: Git & GitHub",
            ],
            highlight: "Desk stack loaded -> MySQL + Flask + Python ready.",
            screen: ["> pip list --core", "flask + mysql + mongo", "git + rest_apis: ok"],
            sticker: "STACK LOADED!",
            status: "STATUS: STACK READY",
        }),
        projects: () => ({
            lines: [
                "1. TypingMaster       -> Flask + MySQL typing studio & leaderboard",
                "2. Expense Tracker    -> Flask + CSV budget dashboard + SMTP alerts",
                "3. Weather Pro        -> OpenWeather API + 5-day forecast UI",
            ],
            highlight: "Check #projects section below or open /projects for full demos.",
            screen: ["> ls ./projects", "TypingMaster | Expense", "Weather Dashboard Pro"],
            sticker: "3 APPS LIVE!",
            status: "STATUS: SHIPPING",
        }),
        contact: () => ({
            lines: [
                "Email  : mukul30993@gmail.com",
                "Phone  : +91 7743842221",
                "GitHub : github.com/mukul30993-web",
            ],
            highlight: "Scroll down to #contact to send a direct message.",
            screen: ["> ping contact", "mukul30993@gmail.com", "open for internships!"],
            sticker: "HIRE READY!",
        }),
        coffee: () => {
            coffeeCount += 1;
            return {
                lines: [`Refilled coffee cup #${coffeeCount}. Energy +100% — zero syntax errors detected.`],
                highlight: `Caffeine boost x${coffeeCount} active!`,
                screen: ["> brew coffee --hot", `cups brewed: ${coffeeCount}`, "focus: 100% locked in"],
                sticker: `CAFFEINE x${coffeeCount}!`,
                status: "STATUS: CAFFEINATED",
            };
        },
        lamp: () => {
            lampOn = !lampOn;
            if (panel) panel.classList.toggle("is-lamp-on", lampOn);
            return {
                lines: [`Desk spotlight turned ${lampOn ? "ON (warm focus mode)" : "OFF (daylight paper)"}.`],
                screen: ["> toggle_lamp()", `spotlight: ${lampOn ? "WARM ON" : "PAPER DAY"}`, "2D workspace updated"],
                sticker: lampOn ? "LAMP ON!" : "DAYLIGHT!",
                status: lampOn ? "STATUS: NIGHT FOCUS" : "STATUS: CODING",
            };
        },
        note: () => {
            noteIdx = (noteIdx + 1) % notes.length;
            const pair = notes[noteIdx];
            if (noteLine1) noteLine1.textContent = pair[0];
            if (noteLine2) noteLine2.textContent = pair[1];
            return {
                lines: [`Sticky note flipped: "${pair[0]} ${pair[1]}"`],
                screen: ["> sticky_note()", `note: ${pair[0]} ${pair[1]}`, "wall note updated!"],
                sticker: "NOTE FLIPPED!",
            };
        },
        time: () => {
            const nowStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
            return {
                lines: [`Local Dev Clock: ${nowStr} — Flask dev server active & ready.`],
                screen: ["> date --local", `clock: ${nowStr}`, "uptime: live 2D desk"],
                sticker: nowStr,
            };
        },
    };

    function runCommand(rawCmd) {
        const clean = (rawCmd || "").trim().toLowerCase();
        if (!clean) return;

        appendLine(`$ ${clean}`, "term-line-cmd");

        if (clean === "clear") {
            outputEl.innerHTML = "";
            appendLine("Terminal cleared. Type 'play', 'chaos', or 'help'.", "term-line-out");
            updateMonitorScreen("> clear", "terminal refreshed", "ready for input");
            playSynth("click");
            return;
        }

        if (clean === "play" || clean === "game" || clean === "arcade") {
            setArcadeMode(true);
            appendLine("Launched 2D Mini-Game: Bug Smasher! Catch code pills, dodge red BUGs.", "term-line-accent");
            return;
        }

        if (clean === "exit" && arcadeOpen) {
            setArcadeMode(false);
            appendLine("Returned to 2D Desk illustration.", "term-line-out");
            return;
        }

        if (clean === "chaos" || clean === "crazy") {
            if (chaosActive) {
                stopChaosMode();
                appendLine("Chaos Overdrive deactivated. Paper order restored.", "term-line-out");
                if (statusPill && !arcadeOpen) statusPill.textContent = "STATUS: CODING";
            } else {
                startChaosMode();
                appendLine("CHAOS OVERDRIVE ENGAGED! Click falling stickers to pop them!", "term-line-accent");
                floatDeskSticker("OVERDRIVE!");
            }
            return;
        }

        const handler = commandMap[clean];
        if (!handler) {
            appendLine(`Command not found: '${clean}'. Try 'play', 'chaos', 'about', 'skills', or 'help'.`, "term-line-out");
            updateMonitorScreen(`> ${clean}`, "err: unknown cmd", "try 'help'");
            playSynth("bad");
            return;
        }

        if (arcadeOpen && (clean === "projects" || clean === "skills" || clean === "lamp")) {
            setArcadeMode(false);
        }

        playSynth("click");
        const res = handler();
        res.lines.forEach((line) => appendLine(line, "term-line-out"));
        if (res.highlight) appendLine(res.highlight, "term-line-accent");
        if (res.screen) updateMonitorScreen(res.screen[0], res.screen[1], res.screen[2]);
        if (res.sticker) floatDeskSticker(res.sticker);
        if (res.status && statusPill) statusPill.textContent = res.status;
    }

    if (arcadeToggleBtn) {
        arcadeToggleBtn.addEventListener("click", () => {
            if (arcadeOpen) {
                setArcadeMode(false);
                appendLine("$ exit", "term-line-cmd");
                appendLine("Exited 2D Mini-Game.", "term-line-out");
            } else {
                runCommand("play");
            }
        });
    }

    if (arcadeRestartBtn) {
        arcadeRestartBtn.addEventListener("click", () => {
            resetGameVars();
            playSynth("good");
        });
    }

    if (arcadeExitBtn) {
        arcadeExitBtn.addEventListener("click", () => {
            setArcadeMode(false);
        });
    }

    if (chaosToggleBtn) {
        chaosToggleBtn.addEventListener("click", () => {
            runCommand("chaos");
        });
    }

    form.addEventListener("submit", (event) => {
        event.preventDefault();
        runCommand(input.value);
        input.value = "";
    });

    document.querySelectorAll("[data-term-cmd]").forEach((btn) => {
        btn.addEventListener("click", () => runCommand(btn.dataset.termCmd));
    });

    document.querySelectorAll("[data-desk-cmd]").forEach((spot) => {
        spot.addEventListener("click", () => runCommand(spot.dataset.deskCmd));
        spot.addEventListener("keydown", (event) => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                runCommand(spot.dataset.deskCmd);
            }
        });
    });

    appendLine("Welcome to Mukul's 2D Paper & Ink Terminal!", "term-line-accent");
    appendLine("Try 'play' for 2D Bug Smasher or 'chaos' for sticker rain!", "term-line-out");
}

function initHoldIntroGate() {
    document.querySelectorAll('.nav-links a[href="/"], .footer-mini-links a[href="/"]').forEach((link) => {
        link.addEventListener("click", () => {
            try {
                sessionStorage.setItem("skip_intro_once", "1");
            } catch (_err) {
                /* ignore storage errors */
            }
        });
    });

    const gate = document.getElementById("hold-intro-gate");
    if (!gate) return;

    const skipBtn = document.getElementById("intro-skip-btn");
    const holdBtn = document.getElementById("intro-hold-btn");
    const ringProgress = document.getElementById("intro-ring-progress");
    const pctLabel = document.getElementById("intro-hold-pct");
    const statusLabel = document.getElementById("intro-hold-status");
    const clipRect = document.getElementById("intro-char-clip-rect");
    const meniscus = document.getElementById("intro-char-meniscus");
    const wordLines = gate.querySelectorAll(".intro-word-line");

    const CIRCUMFERENCE = 2 * Math.PI * 46;
    const HOLD_CHARGE_RATE = 0.78;
    const WHEEL_SENSITIVITY = 0.0011;

    let progress = 0;
    let targetProgress = 0;
    let isHolding = false;
    let isUnlocked = gate.hidden;
    let rafId = null;
    let lastTime = 0;
    let touchLastY = null;
    let unlockTimestamp = 0;
    let lastNonTopTime = Date.now();

    function clamp01(val) {
        return Math.max(0, Math.min(1, val));
    }

    function render(p) {
        const line1 = clamp01(p / 0.58) * 100;
        const line2 = clamp01((p - 0.35) / 0.65) * 100;
        const fills = [line1, line2];

        wordLines.forEach((lineEl, idx) => {
            const fillPct = fills[idx] !== undefined ? fills[idx] : p * 100;
            lineEl.style.setProperty("--word-fill", `${fillPct.toFixed(1)}%`);
        });

        const fillTop = 260 - p * 252;
        if (clipRect) {
            clipRect.setAttribute("y", fillTop.toFixed(1));
            clipRect.setAttribute("height", (280 - fillTop).toFixed(1));
        }
        if (meniscus) {
            meniscus.setAttribute("y", (fillTop - 1.5).toFixed(1));
            meniscus.style.opacity = p > 0.02 && p < 0.99 ? "0.92" : "0";
        }

        if (ringProgress) {
            ringProgress.style.strokeDashoffset = (CIRCUMFERENCE * (1 - p)).toFixed(2);
        }
        if (pctLabel) {
            pctLabel.textContent = `${Math.round(p * 100)}%`;
        }
        if (statusLabel && !isUnlocked) {
            statusLabel.textContent = p > 0.02
                ? "KEEP SCROLLING TO UNLOCK..."
                : "SCROLL MOUSE WHEEL DOWN TO FILL";
        }
    }

    function unlockGate(immediate) {
        if (isUnlocked) return;
        isUnlocked = true;
        isHolding = false;
        unlockTimestamp = Date.now();
        if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = null;
        }
        gate.classList.remove("is-holding");
        document.body.classList.remove("intro-locked");

        if (immediate) {
            gate.classList.remove("is-active", "is-charged", "is-unlocking");
            gate.hidden = true;
            return;
        }

        progress = 1;
        targetProgress = 1;
        render(1);
        gate.classList.add("is-charged");
        if (statusLabel) {
            statusLabel.textContent = "PORTAL CHARGED — ENTERING PORTFOLIO!";
        }
        setTimeout(() => {
            gate.classList.add("is-unlocking");
            gate.classList.remove("is-active");
            setTimeout(() => {
                gate.hidden = true;
                gate.classList.remove("is-unlocking", "is-charged");
            }, 520);
        }, 240);
    }

    function reopenGateFromTop(initialDelta) {
        isUnlocked = false;
        isHolding = false;
        progress = 0.96;
        targetProgress = clamp01(0.96 + initialDelta);
        lastTime = 0;
        gate.hidden = false;
        gate.classList.remove("is-unlocking", "is-charged");
        gate.classList.add("is-active", "is-holding");
        document.body.classList.add("intro-locked");
        window.scrollTo({ top: 0, behavior: "auto" });
        render(progress);
        ensureAnimating();
    }

    function ensureAnimating() {
        if (!rafId && !isUnlocked) {
            lastTime = 0;
            rafId = requestAnimationFrame(step);
        }
    }

    function nudgeProgress(delta) {
        if (isUnlocked || gate.hidden) return;
        targetProgress = clamp01(targetProgress + delta);
        gate.classList.toggle("is-holding", targetProgress > 0.02);
        ensureAnimating();
    }

    function step(now) {
        if (!lastTime) lastTime = now;
        const dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;

        if (isHolding) {
            targetProgress = clamp01(targetProgress + HOLD_CHARGE_RATE * dt);
        }

        const diff = targetProgress - progress;
        if (Math.abs(diff) > 0.0015) {
            progress += diff * Math.min(1, dt * 12);
        } else {
            progress = targetProgress;
        }

        render(progress);

        if (targetProgress >= 0.995 && progress >= 0.985) {
            unlockGate(false);
            return;
        }

        if (isHolding || Math.abs(targetProgress - progress) > 0.0015) {
            rafId = requestAnimationFrame(step);
        } else {
            rafId = null;
            lastTime = 0;
        }
    }

    function startHold() {
        if (isUnlocked || gate.hidden) return;
        if (!isHolding) {
            isHolding = true;
            gate.classList.add("is-holding");
            ensureAnimating();
        }
    }

    function stopHold() {
        if (!isHolding) return;
        isHolding = false;
        if (progress <= 0.02) {
            gate.classList.remove("is-holding");
        }
    }

    window.addEventListener("scroll", () => {
        if (window.scrollY > 4) {
            lastNonTopTime = Date.now();
        }
    }, { passive: true });

    window.addEventListener("wheel", (event) => {
        if (!isUnlocked && !gate.hidden) {
            event.preventDefault();
            nudgeProgress(event.deltaY * WHEEL_SENSITIVITY);
            return;
        }

        const now = Date.now();
        if (
            isUnlocked &&
            window.scrollY <= 2 &&
            event.deltaY < -12 &&
            now - lastNonTopTime > 260 &&
            now - unlockTimestamp > 650
        ) {
            event.preventDefault();
            reopenGateFromTop(event.deltaY * WHEEL_SENSITIVITY);
        }
    }, { passive: false });

    window.addEventListener("touchstart", (event) => {
        if (event.target.closest("#intro-skip-btn")) return;
        if (event.touches.length) {
            touchLastY = event.touches[0].clientY;
        }
    }, { passive: true });

    window.addEventListener("touchmove", (event) => {
        if (touchLastY === null || !event.touches.length) return;
        const curY = event.touches[0].clientY;
        const dy = touchLastY - curY;
        touchLastY = curY;

        if (!isUnlocked && !gate.hidden) {
            event.preventDefault();
            nudgeProgress(dy * 0.0042);
            return;
        }

        const now = Date.now();
        if (
            isUnlocked &&
            window.scrollY <= 2 &&
            dy < -16 &&
            now - lastNonTopTime > 260 &&
            now - unlockTimestamp > 650
        ) {
            reopenGateFromTop(dy * 0.0042);
        }
    }, { passive: false });

    window.addEventListener("touchend", () => {
        touchLastY = null;
    });

    gate.addEventListener("pointerdown", (event) => {
        if (event.target.closest("#intro-skip-btn") || event.pointerType === "touch") return;
        if (event.button !== undefined && event.button !== 0 && event.pointerType === "mouse") return;
        event.preventDefault();
        startHold();
    });

    window.addEventListener("pointerup", stopHold);
    window.addEventListener("pointercancel", stopHold);
    window.addEventListener("blur", stopHold);

    if (holdBtn) {
        holdBtn.addEventListener("keydown", (event) => {
            if (event.key === " " || event.key === "Enter") {
                event.preventDefault();
                startHold();
            }
        });
        holdBtn.addEventListener("keyup", (event) => {
            if (event.key === " " || event.key === "Enter") {
                stopHold();
            }
        });
    }

    window.addEventListener("keydown", (event) => {
        if (isUnlocked || gate.hidden) return;
        if (event.key === "ArrowDown" || event.key === "PageDown") {
            event.preventDefault();
            nudgeProgress(0.18);
        } else if (event.key === "ArrowUp" || event.key === "PageUp") {
            event.preventDefault();
            nudgeProgress(-0.18);
        } else if (event.key === " " || event.key === "Enter") {
            if (document.activeElement && document.activeElement.id === "intro-skip-btn") return;
            event.preventDefault();
            startHold();
        } else if (event.key === "Escape") {
            unlockGate(true);
        }
    });

    window.addEventListener("keyup", (event) => {
        if (event.key === " " || event.key === "Enter") {
            stopHold();
        }
    });

    if (skipBtn) {
        skipBtn.addEventListener("click", (event) => {
            event.stopPropagation();
            unlockGate(true);
        });
    }

    render(0);
}
