import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import { createPortal } from "react-dom";

const P = window.PROFILE;
const DEVICON = "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons";

const NAV = [
	{ id: "home", label: "Home", icon: "home" },
	{ id: "about", label: "About", icon: "user" },
	{ id: "experience", label: "Experience", short: "Work", icon: "briefcase" },
	{ id: "services", label: "Services", icon: "grid" },
	{ id: "skills", label: "Tech Stack", short: "Stack", icon: "code" },
	{ id: "contact", label: "Contact", icon: "mail" },
];

// Clean section URLs: /portfolio/contact instead of /portfolio/#contact.
// BASE comes from <base href> in index.html; .htaccess sends every section URL to index.html.
const BASE = new URL(document.baseURI).pathname.replace(/\/?$/, "/");
const sectionPath = (id) => (id === "home" ? BASE : BASE + id);
const sectionFromUrl = (url) => {
	if (url.hash.length > 1) return decodeURIComponent(url.hash.slice(1)); // old #links still work
	if (!url.pathname.startsWith(BASE)) return null;
	return url.pathname.slice(BASE.length).replace(/\/+$/, "") || "home";
};

/* =========================================================
   Icons (inline SVG, lucide-style)
   ========================================================= */
const ICONS = {
	mail: "M4 6h16v12H4z M4 7l8 6 8-6",
	phone: "M6 3h4l2 5-3 2a11 11 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 4 5a2 2 0 0 1 2-2z",
	pin: "M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z M12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
	globe: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M3 12h18 M12 3c2.5 2.5 3.8 5.5 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3z",
	github: "M9 19c-4 1.3-4-2-6-2.5m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1-.3-3.4 1.3a11.6 11.6 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21",
	linkedin: "M4 4h16v16H4z M8 10v6 M8 7.5v.01 M12 16v-6 M12 13a2.5 2.5 0 0 1 5 0v3",
	download: "M12 3v12 M7 10l5 5 5-5 M5 21h14",
	sun: "M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10z M12 1v2 M12 21v2 M4.2 4.2l1.4 1.4 M18.4 18.4l1.4 1.4 M1 12h2 M21 12h2 M4.2 19.8l1.4-1.4 M18.4 5.6l1.4-1.4",
	moon: "M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z",
	arrow: "M7 17L17 7 M8 7h9v9",
	arrowRight: "M5 12h14 M13 6l6 6-6 6",
	copy: "M9 9h11v11H9z M5 15H4V4h11v1",
	check: "M5 12l5 5L20 7",
	briefcase: "M3 7h18v13H3z M8 7V4h8v3 M3 13h18",
	cap: "M2 9l10-5 10 5-10 5z M6 11v5c3 2 9 2 12 0v-5 M22 9v6",
	award: "M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12z M8.5 14L7 22l5-3 5 3-1.5-8",
	sparkles: "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z M19 3v4 M17 5h4 M5 17v4 M3 19h4",
	code: "M8 6l-6 6 6 6 M16 6l6 6-6 6",
	heart: "M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z",
	chat: "M4 5h16v11H8l-4 4z",
	home: "M3 11l9-7 9 7 M5 9.5V20h5v-6h4v6h5V9.5",
	user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 21a8 8 0 0 1 16 0",
	grid: "M4 4h7v7H4z M13 4h7v7h-7z M4 13h7v7H4z M13 13h7v7h-7z",
	server: "M4 4h16v6H4z M4 14h16v6H4z M8 7h.01 M8 17h.01",
	wrench: "M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z",
	star: "M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z",
	network: "M9 3h6v5H9z M3 16h6v5H3z M15 16h6v5h-6z M12 8v4 M6 16v-4h12v4",
	x: "M6 6l12 12 M18 6L6 18",
	external: "M14 4h6v6 M20 4l-9 9 M18 14v6H4V6h6",
	file: "M6 3h8l4 4v14H6z M14 3v4h4 M9 12h6 M9 16h6",
	braces:"M8 4c-2 0-3 1-3 3v2c0 1.5-.8 3-2 3 1.2 0 2 1.5 2 3v2c0 2 1 3 3 3 M16 4c2 0 3 1 3 3v2c0 1.5.8 3 2 3-1.2 0-2 1.5-2 3v2c0 2-1 3-3 3",
	idcard: "M6 7h12v14H6z M10 3h4v4h-4z M12 10.5a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6z M9 18a3 3 0 0 1 6 0",
};
const Icon = ({ name, size = 16 }) => (
	<svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
		strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
		<path d={ICONS[name]} />
	</svg>
);

/* =========================================================
   Hooks
   ========================================================= */
function useInView(options = { threshold: 0.15 }) {
	const ref = useRef(null);
	const [inView, setInView] = useState(false);
	useEffect(() => {
		const el = ref.current;
		if (!el) return;
		const io = new IntersectionObserver(([e]) => {
			if (e.isIntersecting) { setInView(true); io.disconnect(); }
		}, options);
		io.observe(el);
		return () => io.disconnect();
	}, []);
	return [ref, inView];
}

/* =========================================================
   21st.dev-style building blocks
   ========================================================= */

// Fades/slides children in when they scroll into view
function Reveal({ children, delay = 0, className = "", as: Tag = "div" }) {
	const [ref, inView] = useInView();
	return (
		<Tag ref={ref} className={`reveal ${inView ? "in" : ""} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
			{children}
		</Tag>
	);
}

// Card with a radial spotlight that follows the cursor + glowing border
function SpotlightCard({ children, className = "" }) {
	const ref = useRef(null);
	const onMove = (e) => {
		const r = ref.current.getBoundingClientRect();
		ref.current.style.setProperty("--x", `${e.clientX - r.left}px`);
		ref.current.style.setProperty("--y", `${e.clientY - r.top}px`);
	};
	return (
		<div ref={ref} onMouseMove={onMove} className={`spotlight ${className}`}>
			{children}
		</div>
	);
}

// Button with a light sweep animation
function ShimmerButton({ children, ...props }) {
	return <button className="btn btn-shimmer" {...props}><span>{children}</span></button>;
}

// "Download CV": previews the PDF in a window, with Download / Open in new tab.
// Phones and tablets that can't show a PDF inside a page get the two buttons only.
function ResumePreview({ open, onClose }) {
	const closeRef = useRef(null);
	const canEmbed = typeof navigator.pdfViewerEnabled === "boolean"
		? navigator.pdfViewerEnabled
		: !/Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

	useEffect(() => {
		if (!open) return;
		const prevFocus = document.activeElement;
		const onKey = (e) => e.key === "Escape" && onClose();
		document.addEventListener("keydown", onKey);
		document.body.style.overflow = "hidden"; // stop the page scrolling behind the window
		closeRef.current?.focus();
		return () => {
			document.removeEventListener("keydown", onKey);
			document.body.style.overflow = "";
			prevFocus?.focus?.();
		};
	}, [open]);

	if (!open) return null;
	return createPortal(
		<div className="cv-backdrop no-print" onClick={onClose}>
			<div className="cv-dialog" role="dialog" aria-modal="true" aria-labelledby="cv-title" onClick={(e) => e.stopPropagation()}>
				<div className="cv-head">
					<div className="cv-title" id="cv-title"><Icon name="file" /> Curriculum Vitae</div>
					<div className="cv-actions">
						<a className="btn btn-primary cv-btn" href={P.resume} download={P.resumeName}>
							<Icon name="download" /> <span>Download</span>
						</a>
						<a className="btn btn-outline cv-btn" href={P.resume} target="_blank" rel="noreferrer">
							<Icon name="external" /> <span>Open in new tab</span>
						</a>
						<button ref={closeRef} className="icon-btn" onClick={onClose} aria-label="Close preview"><Icon name="x" /></button>
					</div>
				</div>
				{canEmbed ? (
					<iframe className="cv-frame" src={`${P.resume}#view=FitH&navpanes=0`} title="CV preview" />
				) : (
					<div className="cv-fallback">
						<Icon name="file" size={40} />
						<p>This device can't preview the PDF here. Use <strong>Download</strong> or <strong>Open in new tab</strong> above.</p>
					</div>
				)}
			</div>
		</div>,
		document.body
	);
}

// Rotating-gradient "moving border" wrapper
function MovingBorder({ children, className = "" }) {
	return (
		<div className={`moving-border ${className}`}>
			<div className="moving-border-inner">{children}</div>
		</div>
	);
}

// Counts from 0 to value when visible
function NumberTicker({ value, suffix = "" }) {
	const [ref, inView] = useInView();
	const [n, setN] = useState(0);
	useEffect(() => {
		if (!inView) return;
		const start = performance.now(), dur = 1400;
		let raf;
		const tick = (t) => {
			const p = Math.min((t - start) / dur, 1);
			setN(Math.round(value * (1 - Math.pow(1 - p, 3))));
			if (p < 1) raf = requestAnimationFrame(tick);
		};
		raf = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(raf);
	}, [inView, value]);
	return <span ref={ref}>{n}{suffix}</span>;
}

// Types each phrase, pauses, deletes it, then moves to the next (loops forever)
function Typewriter({ words, typeMs = 70, deleteMs = 35, holdMs = 2200 }) {
	const reduce = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
	const [i, setI] = useState(0);
	const [text, setText] = useState("");
	const [deleting, setDeleting] = useState(false);
	const word = words[i % words.length];

	useEffect(() => {
		if (reduce) return;
		let delay = deleting ? deleteMs : typeMs;
		if (!deleting && text === word) delay = holdMs;
		if (deleting && text === "") delay = 400;
		const t = setTimeout(() => {
			if (!deleting && text === word) setDeleting(true);
			else if (deleting && text === "") { setDeleting(false); setI((x) => x + 1); }
			else setText(word.slice(0, text.length + (deleting ? -1 : 1)));
		}, delay);
		return () => clearTimeout(t);
	}, [text, deleting, word, reduce]);

	const longest = words.reduce((a, b) => (b.length > a.length ? b : a), "");
	return (
		<span className="typewriter">
			<span className="sr-only">{words[0]}</span>
			{/* invisible copy reserves the space so nothing below jumps while typing */}
			<span className="tw-sizer" aria-hidden="true">{longest}</span>
			<span className="tw-text" aria-hidden="true">
				<span className="tw-typed">{reduce ? word : text}</span>
				<span className="tw-caret" />
			</span>
			<span className="tw-print">{words[0]}</span>
		</span>
	);
}

// The profile photo redrawn as monochrome pixel blocks that sit on the hero's background grid.
// Blocks are 1/4 of a grid square (44px / 4 = 11px) and share the grid's origin, so they line up.
const GRID = 44, CELL = GRID / 4;
function PixelPortrait({ theme }) {
	const ref = useRef(null);
	useEffect(() => {
		if (!P.photo) return;
		const canvas = ref.current;
		const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		let raf = 0, alive = true, timer = 0;
		const img = new Image();

		const draw = () => {
			if (!alive || !img.complete || !img.naturalWidth) return;
			cancelAnimationFrame(raf);
			const W = canvas.parentElement.clientWidth, H = canvas.parentElement.clientHeight;
			const wide = W >= 1024;
			const snap = (v) => Math.floor(v / GRID) * GRID;
			// portrait area (multiples of the grid, so blocks sit exactly on the grid lines)
			const rows = Math.floor(Math.min(H * 0.8, wide ? 660 : 528) / GRID) * 4;
			const cols = Math.floor((rows * 0.84) / 4) * 4;
			const pw = cols * CELL, ph = rows * CELL;
			// desktop: face lands at ~86% of the width (right of the hanging ID card); phone: top-right
			const x0 = snap(wide ? W * 0.84 - pw / 2 : W - pw * 0.75);
			const y0 = GRID * (wide ? 2 : 1);

			const dpr = Math.min(window.devicePixelRatio || 1, 2);
			canvas.width = pw * dpr; canvas.height = ph * dpr;
			Object.assign(canvas.style, { width: `${pw}px`, height: `${ph}px`, left: `${x0}px`, top: `${y0}px` });
			const ctx = canvas.getContext("2d");
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
			ctx.clearRect(0, 0, pw, ph);

			// tight crop on head + shoulders around photoFocus
			const f = P.photoFocus || { x: 0.5, y: 0.4 };
			const sh = img.naturalHeight * 0.52, sw = sh * (cols / rows);
			const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
			const sx = clamp(f.x * img.naturalWidth - sw / 2, 0, img.naturalWidth - sw);
			const sy = clamp(f.y * img.naturalHeight - sh * 0.42, 0, img.naturalHeight - sh);
			const off = document.createElement("canvas");
			off.width = cols; off.height = rows;
			const octx = off.getContext("2d", { willReadFrequently: true });
			octx.drawImage(img, sx, sy, sw, sh, 0, 0, cols, rows);
			const px = octx.getImageData(0, 0, cols, rows).data;

			// brightness per block, stretched to full range, then quantised to a few grey levels
			const lum = new Float32Array(cols * rows);
			let lo = 1, hi = 0;
			for (let i = 0; i < lum.length; i++) {
				const v = (0.299 * px[i * 4] + 0.587 * px[i * 4 + 1] + 0.114 * px[i * 4 + 2]) / 255;
				lum[i] = v; lo = Math.min(lo, v); hi = Math.max(hi, v);
			}
			const dark = theme !== "light";
			const LEVELS = 5;
			const maxAlpha = (dark ? 0.34 : 0.26) * (wide ? 1 : 0.4); // fainter on phones, where it sits behind text
			const ink = dark ? "250, 250, 250" : "9, 9, 11";
			const cells = [];
			for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
				let v = (lum[j * cols + i] - lo) / (hi - lo || 1);
				if (!dark) v = 1 - v;
				v = Math.max(0, Math.min(1, (v - 0.22) / 0.7)); // more contrast, drop the faintest tones
				v = v * v * (3 - 2 * v);
				const q = Math.round(v * (LEVELS - 1)) / (LEVELS - 1);
				if (q > 0) cells.push([i * CELL + 1, j * CELL + 1, q * maxAlpha]);
			}

			const paint = (list) => list.forEach(([x, y, a]) => {
				ctx.fillStyle = `rgba(${ink}, ${a})`;
				ctx.fillRect(x, y, CELL - 2, CELL - 2);
			});
			if (reduce) return paint(cells);

			// "draft" reveal: blocks appear in random order over ~1.2s
			for (let i = cells.length - 1; i > 0; i--) {
				const k = Math.floor(Math.random() * (i + 1));
				[cells[i], cells[k]] = [cells[k], cells[i]];
			}
			const start = performance.now();
			let done = 0;
			const step = (t) => {
				const upto = Math.min(cells.length, Math.ceil(((t - start) / 1200) * cells.length));
				paint(cells.slice(done, upto));
				done = upto;
				if (done < cells.length && alive) raf = requestAnimationFrame(step);
			};
			raf = requestAnimationFrame(step);
		};

		img.onload = draw;
		img.src = P.photo;
		const onResize = () => { clearTimeout(timer); timer = setTimeout(draw, 150); };
		window.addEventListener("resize", onResize);
		return () => { alive = false; cancelAnimationFrame(raf); clearTimeout(timer); window.removeEventListener("resize", onResize); };
	}, [theme]);
	return <canvas ref={ref} className="pixel-portrait" aria-hidden="true" />;
}

// Infinite strip of technology logos
function LogoMarquee({ logos, copies = 4 }) {
	return (
		<div className="logo-marquee" role="group" aria-label="Technology stack">
			{Array.from({ length: copies }, (_, c) => (
				<div key={c} className="logo-track" aria-hidden={c > 0 || undefined}>
					{logos.map((l) => (
						<div key={l.name} className="logo-tile" title={l.name}>
							<img src={l.image} alt={c === 0 ? l.name : ""} loading="lazy" />
						</div>
					))}
				</div>
			))}
		</div>
	);
}

// "Let's connect" button whose dot grows into an arrow on hover
function ConnectButton({ href, children }) {
	return (
		<a href={href} className="btn-connect">
			<span className="connect-dot"><Icon name="arrowRight" size={16} /></span>
			{children}
		</a>
	);
}

// Loads the 3D lanyard only on wide screens (it pulls in three.js + physics)
function LazyIdCard({ theme }) {
	const [Comp, setComp] = useState(null);
	useEffect(() => {
		if (window.innerWidth < 1024) return;
		import("./components/ui/id-card.js")
			.then((m) => setComp(() => m.default))
			.catch((err) => console.warn("3D ID card could not load:", err));
	}, []);
	return Comp ? <Comp profile={P} theme={theme} className="id-card-canvas no-print" /> : null;
}

function SectionHeader({ eyebrow, title, subtitle }) {
	return (
		<Reveal className="section-header">
			<span className="eyebrow">{eyebrow}</span>
			<h2>{title}</h2>
			{subtitle && <p>{subtitle}</p>}
		</Reveal>
	);
}

/* =========================================================
   Page sections
   ========================================================= */
// Desktop: floating pill at the top. Mobile: bottom tab bar (see styles.css).
function Navbar({ active, theme, toggleTheme, showCard, toggleCard }) {
	const themeIcon = <Icon name={theme === "dark" ? "sun" : "moon"} />;
	return (
		<>
			<header className="navbar-wrap">
				<nav className="navbar" aria-label="Sections">
					<a href={sectionPath("home")} className="brand">{P.initials}</a>
					<div className="nav-links">
						{NAV.map((n) => (
							<a key={n.id} href={sectionPath(n.id)} className={active === n.id ? "active" : ""}
								aria-current={active === n.id ? "true" : undefined}>
								<span className="nav-icon"><Icon name={n.icon} size={20} /></span>
								<span className="nav-label">{n.label}</span>
								<span className="nav-label-short">{n.short || n.label}</span>
							</a>
						))}
					</div>
					{/* desktop only: show / hide the 3D ID card */}
					<button className={`icon-btn card-toggle${showCard ? " on" : ""}`} onClick={toggleCard}
						aria-pressed={showCard} aria-label={showCard ? "Hide ID card" : "Show ID card"}
						title={showCard ? "Hide ID card" : "Show ID card"}>
						<Icon name="idcard" />
					</button>
					<button className="icon-btn theme-in-nav" onClick={toggleTheme} aria-label="Toggle theme">{themeIcon}</button>
				</nav>
			</header>
			{/* mobile only: theme switch stays at the top right */}
			<button className="icon-btn theme-float" onClick={toggleTheme} aria-label="Toggle theme">{themeIcon}</button>
		</>
	);
}

function Socials() {
	const c = P.contact;
	const links = [
		c.github && { icon: "github", href: c.github, label: "GitHub" },
		c.linkedin && { icon: "linkedin", href: c.linkedin, label: "LinkedIn" },
		c.website && { icon: "globe", href: c.website, label: "Website" },
		c.email && { icon: "mail", href: `mailto:${c.email}`, label: "Email" },
	].filter(Boolean);
	return (
		<div className="socials">
			{links.map((l) => (
				<a key={l.icon} href={l.href} target="_blank" rel="noreferrer" className="icon-btn" aria-label={l.label} title={l.label}>
					<Icon name={l.icon} />
				</a>
			))}
		</div>
	);
}

function Hero({ theme, showCard }) {
	const [cvOpen, setCvOpen] = useState(false);
	return (
		<section id="home" className="hero">
			<ResumePreview open={cvOpen} onClose={() => setCvOpen(false)} />
			<div className="hero-bg" aria-hidden="true">
				<div className="grid-pattern" />
				<PixelPortrait theme={theme} />
				<div className="blob blob-1" />
				<div className="blob blob-2" />
				<div className="blob blob-3" />
			</div>

			{/* 3D hanging ID card (desktop only), pinned to the right side.
					Shown or hidden with the ID-card button in the navbar. */}
			{showCard && <LazyIdCard theme={theme} />}

			<div className="container">
				<div className="hero-copy">
					{P.availability && (
						<Reveal>
							<span className="badge">
								<span className="ping"><span /></span>
								{P.availability}
							</span>
						</Reveal>
					)}

					<Reveal delay={100} as="h1" className="hero-title">{P.name}</Reveal>

					<Reveal delay={180} as="p" className="hero-role">
						<Typewriter words={P.roles?.length ? P.roles : [P.title]} />
					</Reveal>

					<Reveal delay={260} as="p" className="hero-sub">{P.tagline}</Reveal>

					<Reveal delay={340} className="hero-actions">
						<ShimmerButton onClick={() => setCvOpen(true)} aria-haspopup="dialog">
							<Icon name="download" /> Download CV
						</ShimmerButton>
						<ConnectButton href={sectionPath("contact")}>Let's connect</ConnectButton>
					</Reveal>

					<Reveal delay={420}><Socials /></Reveal>
				</div>
			</div>

			{P.logos?.length > 0 && (
				<Reveal delay={200} className="container logos-wrap">
					<LogoMarquee logos={P.logos} />
				</Reveal>
			)}

			{P.stats?.length > 0 && (
				<div className="container">
					<div className="stats">
						{P.stats.map((s, i) => (
							<Reveal key={s.label} delay={i * 90} className="stat">
								<div className="stat-value"><NumberTicker value={s.value} suffix={s.suffix} /></div>
								<div className="stat-label">{s.label}</div>
							</Reveal>
						))}
					</div>
				</div>
			)}
		</section>
	);
}

function About() {
	const edu = P.education?.[0];
	const job = P.experience?.[0];
	return (
		<section id="about" className="section">
			<div className="container">
				<SectionHeader eyebrow="About me" title="A bit about who I am" />
				<div className="bento">
					<Reveal className="bento-a">
						<SpotlightCard className="card h-full">
							<div className="card-icon"><Icon name="sparkles" size={18} /></div>
							<h3>Career objective</h3>
							<p className="muted">{P.summary}</p>
						</SpotlightCard>
					</Reveal>

					{edu && (
						<Reveal delay={80} className="bento-c">
							<SpotlightCard className="card h-full">
								<div className="card-icon"><Icon name="cap" size={18} /></div>
								<h3>Education</h3>
								<p className="strong">{edu.degree}</p>
								<p className="muted small">{edu.school} · {edu.period}</p>
							</SpotlightCard>
						</Reveal>
					)}

					{job && (
						<Reveal delay={160} className="bento-e">
							<SpotlightCard className="card h-full">
								<div className="card-icon"><Icon name="briefcase" size={18} /></div>
								<h3>Currently</h3>
								<p className="strong">{job.role}</p>
								<p className="muted small">{job.org} · since {job.period.split("—")[0].trim()}</p>
							</SpotlightCard>
						</Reveal>
					)}
				</div>
			</div>
		</section>
	);
}

function Experience() {
	return (
		<section id="experience" className="section">
			<div className="container narrow">
				<SectionHeader eyebrow="Experience" title="Where I've worked" />
				<div className="timeline">
					<div className="timeline-beam" aria-hidden="true" />
					{P.experience.map((e, i) => (
						<Reveal key={i} delay={i * 100} className="timeline-item">
							<div className="timeline-dot"><Icon name="briefcase" size={14} /></div>
							<SpotlightCard className="card">
								<div className="entry-head">
									<div>
										<h3>{e.role}</h3>
										<p className="muted small">{e.org}{e.location && ` · ${e.location}`}</p>
									</div>
									<span className="pill">{e.period}</span>
								</div>
								<ul className="points">{e.points.map((p, j) => <li key={j}>{p}</li>)}</ul>
							</SpotlightCard>
						</Reveal>
					))}
				</div>
			</div>
		</section>
	);
}

// name -> tech stack item, so services can reuse the same logos/icons
const STACK_BY_NAME = Object.fromEntries((P.techStack || []).flatMap((g) => g.items).map((t) => [t.name, t]));

function TechTag({ name }) {
	const t = STACK_BY_NAME[name] || { name };
	return (
		<span className="tag tech-tag">
			{t.logo
				? <img src={`${DEVICON}/${t.logo}.svg`} alt="" loading="lazy" className={t.invertDark ? "invert-dark" : ""} />
				: t.icon && <Icon name={t.icon} size={13} />}
			{t.name}
		</span>
	);
}

function Services() {
	return (
		<section id="services" className="section">
			<div className="container">
				<SectionHeader eyebrow="Services" title="What I do" subtitle="Three areas I've worked in every day at the CPSU MIS Office since 2018." />
				<div className="projects">
					{P.services.map((p, i) => (
						<Reveal key={p.name} delay={i * 90}>
							<SpotlightCard className="card project h-full">
								<div className="project-top">
									<div className="card-icon"><Icon name={p.icon} size={18} /></div>
								</div>
								<h3>{p.name}</h3>
								<p className="muted">{p.description}</p>
								<div className="tags">{p.tech.map((t) => <TechTag key={t} name={t} />)}</div>
							</SpotlightCard>
						</Reveal>
					))}
				</div>
			</div>
		</section>
	);
}

function Skills() {
	return (
		<section id="skills" className="section">
			<div className="container">
				<SectionHeader eyebrow="Tech Stack" title="Tech Stack" subtitle="The languages, frameworks and tools I work with." />
				<div className="stack-grid">
					{P.techStack.map((g, i) => (
						<Reveal key={g.group} delay={i * 90}>
							<SpotlightCard className="card h-full">
								<div className="stack-head">
									<h3>{g.group}</h3>
									<span className="pill">{g.items.length}</span>
								</div>
								{g.description && <p className="muted small">{g.description}</p>}
								<div className="stack-items">
									{g.items.map((t) => (
										<div key={t.name} className="stack-item">
											<span className="stack-logo">
												{t.logo
													? <img src={`${DEVICON}/${t.logo}.svg`} alt="" loading="lazy" className={t.invertDark ? "invert-dark" : ""} />
													: <Icon name={t.icon || "code"} size={22} />}
											</span>
											<span className="stack-name">{t.name}</span>
										</div>
									))}
								</div>
							</SpotlightCard>
						</Reveal>
					))}
				</div>
				{P.personalSkills?.length > 0 && (
					<Reveal>
						<div className="card">
							<h3>Personal skills</h3>
							<ul className="checklist">
								{P.personalSkills.map((s) => (
									<li key={s}><span className="check"><Icon name="check" size={14} /></span>{s}</li>
								))}
							</ul>
						</div>
					</Reveal>
				)}
			</div>
		</section>
	);
}

function Education() {
	return (
		<section id="education" className="section">
			<div className="container">
				<SectionHeader eyebrow="Education" title="Learning & credentials" />
				<div className="edu-grid">
					{P.education.map((e, i) => (
						<Reveal key={i} delay={i * 90}>
							<SpotlightCard className="card h-full">
								<div className="entry-head">
									<div className="card-icon"><Icon name="cap" size={18} /></div>
									<span className="pill">{e.period}</span>
								</div>
								<h3>{e.degree}</h3>
								<p className="muted small">{e.school}</p>
								{e.details && <p className="muted small mt">{e.details}</p>}
							</SpotlightCard>
						</Reveal>
					))}
					{(P.certifications || []).map((c, i) => (
						<Reveal key={c.name} delay={(i + P.education.length) * 90}>
							<SpotlightCard className="card h-full">
								<div className="entry-head">
									<div className="card-icon"><Icon name="award" size={18} /></div>
									<span className="pill">{c.year}</span>
								</div>
								<h3>{c.name}</h3>
								<p className="muted small">{c.issuer}</p>
							</SpotlightCard>
						</Reveal>
					))}
				</div>

			</div>
		</section>
	);
}

function Contact() {
	const [copied, setCopied] = useState(false);
	const c = P.contact;
	const copy = async () => {
		try {
			await navigator.clipboard.writeText(c.email);
			setCopied(true);
			setTimeout(() => setCopied(false), 1800);
		} catch { window.location.href = `mailto:${c.email}`; }
	};
	return (
		<section id="contact" className="section">
			<div className="container narrow">
				<Reveal>
					<MovingBorder>
						<div className="contact-card">
							<span className="eyebrow">Contact</span>
							<h2>Let's work <span className="gradient-text">together</span></h2>
							<p className="muted">
								I'm open to IT roles in web development and system administration. Whether you have a question or an opportunity, feel free to reach out.
							</p>
							<div className="hero-actions">
								<a href={`mailto:${c.email}`} className="btn btn-primary"><Icon name="mail" /> Send an email</a>
								<button className="btn btn-outline" onClick={copy}>
									<Icon name={copied ? "check" : "copy"} /> {copied ? "Copied!" : c.email}
								</button>
							</div>
							<div className="contact-meta">
								{c.phone && <span><Icon name="phone" /> {c.phone}</span>}
								{c.location && <span><Icon name="pin" /> {c.location}</span>}
							</div>
							<Socials />
						</div>
					</MovingBorder>
				</Reveal>
			</div>
		</section>
	);
}

/* =========================================================
   App
   ========================================================= */
function App() {
	const [active, setActive] = useState("home");
	const [theme, setTheme] = useState(() => localStorage.getItem("theme") || "dark");

	// ID card is on by default; the choice is remembered between visits
	const [showCard, setShowCard] = useState(() => localStorage.getItem("showCard") !== "false");

	useEffect(() => {
		document.documentElement.dataset.theme = theme;
		localStorage.setItem("theme", theme);
	}, [theme]);

	useEffect(() => { localStorage.setItem("showCard", String(showCard)); }, [showCard]);

	useEffect(() => {
		const io = new IntersectionObserver(
			(entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
			{ rootMargin: "-45% 0px -50% 0px" }
		);
		NAV.forEach((n) => { const el = document.getElementById(n.id); if (el) io.observe(el); });
		return () => io.disconnect();
	}, []);

	// Clean section URLs (/portfolio/contact):
	//  - menu, logo and "Let's connect" scroll to their section and set the URL
	//  - opening /portfolio/contact directly jumps to Contact
	//  - Back / Forward move between sections
	//  - while you scroll, the URL follows the section in view
	const spyPausedUntil = useRef(0);

	useEffect(() => {
		const scrollToId = (id, smooth = true) => {
			const el = document.getElementById(id);
			if (!el) return false;
			el.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
			return true;
		};

		const onClick = (e) => {
			if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
			const link = e.target.closest("a[href]");
			if (!link || link.target === "_blank") return;
			const url = new URL(link.href, location.href);
			if (url.origin !== location.origin) return;
			const id = sectionFromUrl(url);
			if (!id || !document.getElementById(id)) return; // a real file such as profile.jpg
			e.preventDefault();
			spyPausedUntil.current = Date.now() + 1200; // let the smooth scroll finish first
			if (location.pathname !== sectionPath(id)) history.pushState({ id }, "", sectionPath(id));
			scrollToId(id);
		};

		const onPopState = () => {
			const id = sectionFromUrl(new URL(location.href));
			spyPausedUntil.current = Date.now() + 1200;
			if (id) scrollToId(id);
		};

		document.addEventListener("click", onClick);
		window.addEventListener("popstate", onPopState);

		// Page opened on /portfolio/contact (or an old /portfolio/#contact link)
		const startId = sectionFromUrl(new URL(location.href));
		if (startId && startId !== "home" && document.getElementById(startId)) {
			history.replaceState({ id: startId }, "", sectionPath(startId));
			spyPausedUntil.current = Date.now() + 1200;
			requestAnimationFrame(() => scrollToId(startId, false));
			// Sections above can grow while logos and fonts load, pushing the target down.
			// For the first few seconds, re-align whenever the page changes size,
			// and stop as soon as the visitor scrolls or taps.
			const realign = () => scrollToId(startId, false);
			const ro = new ResizeObserver(realign);
			ro.observe(document.querySelector("main") || document.body);
			const stop = () => {
				ro.disconnect();
				["wheel", "touchstart", "keydown", "mousedown"].forEach((t) => window.removeEventListener(t, stop));
			};
			["wheel", "touchstart", "keydown", "mousedown"].forEach((t) => window.addEventListener(t, stop, { passive: true }));
			setTimeout(stop, 3000);
		} else if (location.hash || location.pathname !== sectionPath(startId || "home")) {
			history.replaceState(null, "", BASE); // unknown path: show the clean home URL
		}

		return () => {
			document.removeEventListener("click", onClick);
			window.removeEventListener("popstate", onPopState);
		};
	}, []);

	// Keep the URL in step with the section you scroll to (no new history entries)
	useEffect(() => {
		if (Date.now() < spyPausedUntil.current) return;
		const path = sectionPath(active);
		if (location.pathname !== path) history.replaceState({ id: active }, "", path);
	}, [active]);

	return (
		<>
			<Navbar active={active} theme={theme} toggleTheme={() => setTheme(theme === "dark" ? "light" : "dark")}
				showCard={showCard} toggleCard={() => setShowCard((s) => !s)} />
			<main>
				<Hero theme={theme} showCard={showCard} />
				<About />
				<Experience />
				<Services />
				<Skills />
				<Education />
				<Contact />
			</main>
			<footer className="footer">
				<div className="container footer-inner">
					<span>© {new Date().getFullYear()} {P.name}</span>
					<span className="muted">Built with React</span>
				</div>
			</footer>
		</>
	);
}

createRoot(document.getElementById("root")).render(<App />);
