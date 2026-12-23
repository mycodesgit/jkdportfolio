// Physics-driven hanging ID card on a lanyard: swings under gravity and can be dragged.
// Ported from the shadcn-studio "hero-section-44" IdCard (itself adapted from React Bits' Lanyard).
// Written without JSX because the browser imports this file directly (no build step).

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import {
	BallCollider, CuboidCollider, Physics, RigidBody, useRopeJoint, useSphericalJoint,
} from "@react-three/rapier";

const h = React.createElement;

/* ------------------------------- constants -------------------------------- */
const ROPE_RADIUS = 0.1;
const ROPE_RADIAL_SEGMENTS = 24;
const ROPE_TAPER_FRACTION = 0.06;
const CARD_ROPE_ANCHOR_Y = 1.1;
const ROPE_TOP_EXTENSION = 0.05;

const CARD_WIDTH = 0.716;
const CARD_HEIGHT = 1;
const CARD_BOTTOM_Y = 0.023;
const CARD_CORNER_RADIUS = 0.05;
const CARD_CANVAS_SCALE = 1000;

const REFERENCE_HEIGHT_PX = 520;
const CAMERA_Z = 20;
const CAMERA_FOV_DEG = 20;
const PX_PER_WORLD_UNIT = REFERENCE_HEIGHT_PX / (2 * CAMERA_Z * Math.tan((CAMERA_FOV_DEG / 2) * (Math.PI / 180)));
const TARGET_FROM_RIGHT_FRACTION = 0.4; // leaves room on the right for the pixel portrait
const TARGET_FROM_RIGHT_FRACTION_AT_LG = 0.3;
const LG_BREAKPOINT_PX = 1024;
const XL_BREAKPOINT_PX = 1280;

/* ------------------------------- geometry --------------------------------- */
const buildCardFaceGeometry = () => {
	const x0 = -CARD_WIDTH / 2, x1 = CARD_WIDTH / 2;
	const y0 = CARD_BOTTOM_Y, y1 = CARD_BOTTOM_Y + CARD_HEIGHT;
	const r = CARD_CORNER_RADIUS;
	const shape = new THREE.Shape();
	shape.moveTo(x0 + r, y0);
	shape.lineTo(x1 - r, y0);
	shape.quadraticCurveTo(x1, y0, x1, y0 + r);
	shape.lineTo(x1, y1 - r);
	shape.quadraticCurveTo(x1, y1, x1 - r, y1);
	shape.lineTo(x0 + r, y1);
	shape.quadraticCurveTo(x0, y1, x0, y1 - r);
	shape.lineTo(x0, y0 + r);
	shape.quadraticCurveTo(x0, y0, x0 + r, y0);

	const geometry = new THREE.ShapeGeometry(shape, 12);
	const position = geometry.getAttribute("position");
	const uv = geometry.getAttribute("uv");
	for (let i = 0; i < position.count; i++) {
		uv.setXY(i, (position.getX(i) - x0) / CARD_WIDTH, (position.getY(i) - y0) / CARD_HEIGHT);
	}
	return geometry;
};

// Tube whose radius tapers to 0 at t=0 (the card end) instead of a flat cut.
const buildTaperedTubeGeometry = (curve, tubularSegments, radius, radialSegments, taperFraction) => {
	const frames = curve.computeFrenetFrames(tubularSegments, false);
	const positions = [], normals = [], uvs = [], indices = [];
	const vertex = new THREE.Vector3(), normal = new THREE.Vector3();

	for (let i = 0; i <= tubularSegments; i++) {
		const t = i / tubularSegments;
		const point = curve.getPointAt(t);
		const N = frames.normals[i], B = frames.binormals[i];
		const ringRadius = t < taperFraction ? radius * (t / taperFraction) : radius;
		for (let j = 0; j <= radialSegments; j++) {
			const angle = (j / radialSegments) * Math.PI * 2;
			const sin = Math.sin(angle), cos = -Math.cos(angle);
			normal.set(cos * N.x + sin * B.x, cos * N.y + sin * B.y, cos * N.z + sin * B.z).normalize();
			normals.push(normal.x, normal.y, normal.z);
			vertex.copy(point).addScaledVector(normal, ringRadius);
			positions.push(vertex.x, vertex.y, vertex.z);
			uvs.push(t, j / radialSegments);
		}
	}
	for (let j = 1; j <= tubularSegments; j++) {
		for (let i = 1; i <= radialSegments; i++) {
			const a = (radialSegments + 1) * (j - 1) + (i - 1);
			const b = (radialSegments + 1) * j + (i - 1);
			const c = (radialSegments + 1) * j + i;
			const d = (radialSegments + 1) * (j - 1) + i;
			indices.push(a, b, d, b, c, d);
		}
	}
	const geometry = new THREE.BufferGeometry();
	geometry.setIndex(indices);
	geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
	geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
	geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
	return geometry;
};

/* ------------------------------ card artwork ------------------------------ */
const FONT = '"Geist", "Inter", system-ui, sans-serif';

function wrapText(ctx, text, maxWidth) {
	const words = text.split(/\s+/);
	const lines = [];
	let line = "";
	for (const w of words) {
		const test = line ? `${line} ${w}` : w;
		if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = w; }
		else line = test;
	}
	if (line) lines.push(line);
	return lines;
}

function roundRect(ctx, x, y, w, hgt, r) {
	ctx.beginPath();
	ctx.moveTo(x + r, y);
	ctx.arcTo(x + w, y, x + w, y + hgt, r);
	ctx.arcTo(x + w, y + hgt, x, y + hgt, r);
	ctx.arcTo(x, y + hgt, x, y, r);
	ctx.arcTo(x, y, x + w, y, r);
	ctx.closePath();
}

// Draws the badge face: gradient stripe, photo (or initials), name, role, school and a barcode.
function drawCard(ctx, W, H, profile, photo) {
	ctx.clearRect(0, 0, W, H);

	// flat colours only (no gradients)
	ctx.fillStyle = "#18181b";
	ctx.fillRect(0, 0, W, H);

	ctx.strokeStyle = "rgba(255, 255, 255, 0.035)";
	ctx.lineWidth = 1;
	for (let x = 0; x <= W; x += 36) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
	for (let y = 0; y <= H; y += 36) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

	const stripe = "#d4d4d8"; // neutral gray (monochrome design)
	ctx.fillStyle = stripe;
	ctx.fillRect(0, 0, W, 28);

	// slot for the clip
	ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
	roundRect(ctx, W / 2 - 70, 70, 140, 22, 11);
	ctx.fill();

	// photo / initials
	const cx = W / 2, cy = 320, R = 150;
	ctx.save();
	ctx.beginPath();
	ctx.arc(cx, cy, R + 8, 0, Math.PI * 2);
	ctx.fillStyle = stripe;
	ctx.fill();
	ctx.beginPath();
	ctx.arc(cx, cy, R, 0, Math.PI * 2);
	ctx.clip();
	if (photo) {
		// cover-fit, zoomed in a little and centred on the face (profile.photoFocus)
		const f = profile.photoFocus || { x: 0.5, y: 0.5 };
		const s = Math.max((2 * R) / photo.width, (2 * R) / photo.height) * 1.6;
		const dw = photo.width * s, dh = photo.height * s;
		const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
		const x = clamp(cx - f.x * dw, cx + R - dw, cx - R);
		const y = clamp(cy - f.y * dh, cy + R - dh, cy - R);
		ctx.drawImage(photo, x, y, dw, dh);
	} else {
		ctx.fillStyle = "#27272a";
		ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R);
		ctx.fillStyle = "#fafafa";
		ctx.font = `700 120px ${FONT}`;
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		ctx.fillText(profile.initials || "", cx, cy + 6);
	}
	ctx.restore();

	// name
	ctx.textAlign = "center";
	ctx.textBaseline = "alphabetic";
	ctx.fillStyle = "#fafafa";
	ctx.font = `700 58px ${FONT}`;
	let y = 560;
	for (const line of wrapText(ctx, profile.name, W - 100).slice(0, 2)) { ctx.fillText(line, W / 2, y); y += 64; }

	// role
	ctx.fillStyle = "#a1a1aa";
	ctx.font = `500 28px ${FONT}`;
	y += 4;
	for (const line of wrapText(ctx, profile.title || "", W - 110).slice(0, 2)) { ctx.fillText(line, W / 2, y); y += 38; }

	// divider + school
	ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
	ctx.beginPath(); ctx.moveTo(70, 800); ctx.lineTo(W - 70, 800); ctx.stroke();
	const org = profile.cardOrg || profile.education?.[0]?.school || "";
	ctx.fillStyle = "#d4d4d8";
	ctx.font = `500 22px ${FONT}`;
	const orgLines = wrapText(ctx, org, W - 100).slice(0, 2);
	orgLines.forEach((line, i) => ctx.fillText(line, W / 2, (orgLines.length > 1 ? 832 : 845) + i * 28));

	// barcode (deterministic from the name)
	let seed = [...profile.name].reduce((a, c) => a + c.charCodeAt(0), 0);
	const rand = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
	ctx.fillStyle = "rgba(250, 250, 250, 0.85)";
	let bx = 150;
	while (bx < W - 150) {
		const bw = 2 + Math.floor(rand() * 5);
		ctx.fillRect(bx, 885, bw, 60);
		bx += bw + 3 + Math.floor(rand() * 5);
	}
}

/* --------------------------------- band ----------------------------------- */
const getLerped = (body) => {
	if (!body.lerped) body.lerped = new THREE.Vector3().copy(body.translation());
	return body.lerped;
};

function Band({ profile, isMobile, ropeColor }) {
	const rope = useRef(null);
	const fixed = useRef(null);
	const j1 = useRef(null);
	const j2 = useRef(null);
	const j3 = useRef(null);
	const card = useRef(null);

	const [tmp] = useState(() => ({
		vec: new THREE.Vector3(), ang: new THREE.Vector3(), rot: new THREE.Vector3(),
		dir: new THREE.Vector3(), quat: new THREE.Quaternion(),
	}));

	const segmentProps = { type: "dynamic", canSleep: true, colliders: false, angularDamping: 1.5, linearDamping: 1.5 };

	const cardGeometry = useMemo(() => buildCardFaceGeometry(), []);

	// Card face is drawn on a canvas, redrawn when fonts or the photo finish loading.
	const cardMap = useMemo(() => {
		const canvas = document.createElement("canvas");
		canvas.width = Math.round(CARD_WIDTH * CARD_CANVAS_SCALE);
		canvas.height = Math.round(CARD_HEIGHT * CARD_CANVAS_SCALE);
		const texture = new THREE.CanvasTexture(canvas);
		texture.colorSpace = THREE.SRGBColorSpace;
		texture.anisotropy = 16;
		return texture;
	}, []);

	useEffect(() => {
		const canvas = cardMap.image;
		const ctx = canvas.getContext("2d");
		let photo = null;
		let alive = true;
		const redraw = () => {
			if (!alive) return;
			drawCard(ctx, canvas.width, canvas.height, profile, photo);
			cardMap.needsUpdate = true;
		};
		redraw();
		document.fonts?.ready.then(redraw);
		if (profile.photo) {
			const img = new Image();
			img.crossOrigin = "anonymous";
			img.onload = () => { photo = img; redraw(); };
			img.src = profile.photo;
		}
		return () => { alive = false; };
	}, [cardMap, profile]);

	const [curve] = useState(() => {
		const c = new THREE.CatmullRomCurve3([new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()]);
		c.curveType = "chordal";
		return c;
	});

	const [dragged, drag] = useState(false);
	const [hovered, hover] = useState(false);

	useEffect(() => {
		document.body.style.cursor = dragged ? "grabbing" : hovered ? "grab" : "";
		return () => { document.body.style.cursor = ""; };
	}, [hovered, dragged]);

	useRopeJoint(fixed, j1, [[0, 0, 0], [0, 0, 0], 0.85]);
	useRopeJoint(j1, j2, [[0, 0, 0], [0, 0, 0], 0.85]);
	useRopeJoint(j2, j3, [[0, 0, 0], [0, 0, 0], 0.85]);
	useSphericalJoint(j3, card, [[0, 0, 0], [0, CARD_ROPE_ANCHOR_Y, 0]]);

	useFrame((state, delta) => {
		const { vec, ang, rot, dir, quat } = tmp;
		if (!fixed.current || !card.current || !j1.current || !j2.current) return;    if (dragged) {
			vec.set(state.pointer.x, state.pointer.y, 0.5).unproject(state.camera);
			dir.copy(vec).sub(state.camera.position).normalize();
			vec.add(dir.multiplyScalar(state.camera.position.length()));
			[card, j1, j2, j3, fixed].forEach((ref) => ref.current?.wakeUp());
			card.current.setNextKinematicTranslation({ x: vec.x - dragged.x, y: vec.y - dragged.y, z: vec.z - dragged.z });
		}

		[j1, j2].forEach((ref) => {
			const lerped = getLerped(ref.current);
			const clamped = Math.max(0.1, Math.min(1, lerped.distanceTo(ref.current.translation())));
			lerped.lerp(ref.current.translation(), Math.min(1, delta * 50 * clamped));
		});

		// keep the rope glued to the clip at any card orientation
		const cardPos = card.current.translation();
		const cardRot = card.current.rotation();
		quat.set(cardRot.x, cardRot.y, cardRot.z, cardRot.w);
		curve.points[0]
			.set(0, CARD_ROPE_ANCHOR_Y + ROPE_TOP_EXTENSION, 0)
			.applyQuaternion(quat)
			.add(vec.set(cardPos.x, cardPos.y, cardPos.z));
		curve.points[1].copy(getLerped(j2.current));
		curve.points[2].copy(getLerped(j1.current));
		curve.points[3].copy(fixed.current.translation());

		const old = rope.current.geometry;
		rope.current.geometry = buildTaperedTubeGeometry(curve, isMobile ? 16 : 32, ROPE_RADIUS, ROPE_RADIAL_SEGMENTS, ROPE_TAPER_FRACTION);
		old.dispose();

		// counter-rotate so the card always settles facing the camera
		ang.copy(card.current.angvel());
		rot.copy(card.current.rotation());
		card.current.setAngvel({ x: ang.x, y: ang.y - rot.y * 0.25, z: ang.z }, true);
	});

	const metal = { color: "#b4b4bc", metalness: 0.85, roughness: 0.25 };

	return h(React.Fragment, null,
		h("group", { position: [0, 4, 0] },
			h(RigidBody, { ref: fixed, ...segmentProps, type: "fixed" }),
			h(RigidBody, { position: [0.425, 0, 0], ref: j1, ...segmentProps }, h(BallCollider, { args: [0.1] })),
			h(RigidBody, { position: [0.85, 0, 0], ref: j2, ...segmentProps }, h(BallCollider, { args: [0.1] })),
			h(RigidBody, { position: [1.275, 0, 0], ref: j3, ...segmentProps }, h(BallCollider, { args: [0.1] })),
			h(RigidBody, { position: [1.7, 0, 0], ref: card, ...segmentProps, type: dragged ? "kinematicPosition" : "dynamic" },
				// Collider covers the card face only (local y ≈ -3.07 → 0.93), so it never overlaps
				// the cord's last ball at y = 1.1; an overlap there keeps pumping energy into the swing.
				h(CuboidCollider, { args: [1.42, 2.0, 0.018], position: [0, -1.07, -0.09] }),
				h("group", {
					scale: 4,
					position: [0, -3.16, -0.09],
					onPointerOver: () => hover(true),
					onPointerOut: () => hover(false),
					onPointerUp: (e) => {
						e.target.releasePointerCapture?.(e.pointerId);
						drag(false);
						document.body.style.userSelect = "";
					},
					onPointerDown: (e) => {
						e.target.setPointerCapture?.(e.pointerId);
						drag(new THREE.Vector3().copy(e.point).sub(tmp.vec.copy(card.current.translation())));
						document.body.style.userSelect = "none";
					},
				},
					h("mesh", { geometry: cardGeometry, position: [0, 0, 0.004] },
						h("meshBasicMaterial", { map: cardMap, toneMapped: false })),
					h("mesh", { geometry: cardGeometry, position: [0, 0, 0.001], rotation: [0, Math.PI, 0] },
						h("meshBasicMaterial", { map: cardMap, toneMapped: false })),
				),
				// metal clip that hides where the cord meets the card
				h("mesh", { position: [0, 1.0, 0] },
					h("boxGeometry", { args: [0.46, 0.5, 0.26] }),
					h("meshStandardMaterial", metal)),
				h("mesh", { position: [0, 0.74, -0.02] },
					h("boxGeometry", { args: [0.62, 0.1, 0.12] }),
					h("meshStandardMaterial", metal)),
			),
		),
		h("mesh", { ref: rope, frustumCulled: false },
			h("meshStandardMaterial", { color: ropeColor, roughness: 0.55, metalness: 0.15 })),
	);
}

function CameraAlign() {
	useFrame((state) => {
		const t = THREE.MathUtils.clamp((state.size.width - LG_BREAKPOINT_PX) / (XL_BREAKPOINT_PX - LG_BREAKPOINT_PX), 0, 1);
		const fromRight = THREE.MathUtils.lerp(TARGET_FROM_RIGHT_FRACTION_AT_LG, TARGET_FROM_RIGHT_FRACTION, t) * state.size.width;
		state.camera.position.x = (fromRight - state.size.width / 2) / PX_PER_WORLD_UNIT;
		state.camera.position.z = CAMERA_Z * (state.size.height / REFERENCE_HEIGHT_PX);
	});
	return null;
}

/* ------------------------------- export ----------------------------------- */
export default function IdCard({ profile, theme, className = "" }) {
	const [isMobile, setIsMobile] = useState(() => window.innerWidth < 768);
	const [contextLossKey, setContextLossKey] = useState(0);

	useEffect(() => {
		const onResize = () => setIsMobile(window.innerWidth < 768);
		window.addEventListener("resize", onResize);
		return () => window.removeEventListener("resize", onResize);
	}, []);

	const ropeColor = theme === "light" ? "#27272a" : "#d4d4d8";

	return h("div", { "aria-hidden": "true", className },
		h(Canvas, {
			key: contextLossKey,
			eventSource: document.body,
			camera: { position: [0, 0, CAMERA_Z], fov: CAMERA_FOV_DEG },
			dpr: [1, isMobile ? 1.25 : 1.5],
			gl: { alpha: true, antialias: true, powerPreference: "default" },
			onCreated: (state) => {
				state.gl.setClearAlpha(0);        state.gl.domElement.addEventListener("webglcontextlost", (event) => {
					event.preventDefault();
					setContextLossKey((k) => k + 1);
				});
				// pointer coordinates relative to the canvas, since events come from document.body
				state.setEvents({
					compute: (event, s) => {
						const rect = s.gl.domElement.getBoundingClientRect();
						s.pointer.set(((event.clientX - rect.left) / s.size.width) * 2 - 1, -((event.clientY - rect.top) / s.size.height) * 2 + 1);
						s.raycaster.setFromCamera(s.pointer, s.camera);
					},
				});
			},
		},
			h(CameraAlign),
			h("ambientLight", { intensity: Math.PI }),
			h("directionalLight", { position: [5, 6, 8], intensity: 2.5 }),
			h("directionalLight", { position: [-6, -2, 4], intensity: 1 }),
			h(Suspense, { fallback: null },
				h(Physics, { gravity: [0, -40, 0], timeStep: isMobile ? 1 / 30 : 1 / 60 },
					h(Band, { profile, isMobile, ropeColor }))),
		),
	);
}
