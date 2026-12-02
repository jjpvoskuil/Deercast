// Hit-analysis deer, drawn as an illustration in two layers (12-02, John: "more life-like, not overlapping ovals").
// Art is authored in the deer's own frame (inches: x forward toward the head, z up — the same frame as lib/shot.js)
// and placed with the same projection the arrow is traced with, so organs sit where the shot math puts them.
// Each organ's drawing fills its model ellipsoid (unit square → that organ's x/z half-sizes), and paired parts
// (legs, ears, lungs, shoulders) sit at their own left/right depth, so quartering angles show real parallax.
import { useId } from "react";
import { BODY, DECOR, ORGANS, VIEW, depth, outline, viewBasis } from "./lib/shot.js";

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

// ---------------------------------------------------------------- the deer (profile, model inches, z up)
const BODY_PATH = `M42.9,15 C42.4,17.9 40,18.9 38,19.3 C35.4,20.4 32.6,22.6 29.6,23.1 C28,23.2 26.8,21.6 25,19.6
 C22,16.4 19,13.6 15,12.4 C9,11.4 0,10.2 -8,10.2 C-13,10.4 -16,11.3 -19,9.8 C-21,8.8 -21.8,7.6 -22.1,6.4
 C-23.9,3 -24.1,-4 -22.7,-9 C-22,-12 -21.6,-13 -21.3,-15 L-16.6,-15 C-15.6,-12 -14,-9.6 -11.5,-8.7
 C-5,-10.4 4,-10.7 9.6,-9.5 L10.8,-12 L16.6,-12 C17.4,-8 19,-5 20.6,-2.6 C22.4,1.6 24.4,5 27,7.8
 C29.2,10.6 32.2,12.8 35.3,13.2 C38.2,13.4 40.2,13.1 41.9,13.6 C42.7,14.1 43.1,14.6 42.9,15 Z`;
const FRONT_LEG = `M10.2,-7 C11,-14 12.5,-18.5 13,-22.5 C13.3,-26 13.5,-30 13.9,-32.6 L13.7,-34 L16.2,-34 L15.7,-32.6
 C15.4,-29 15.3,-26 15.6,-23 C15.9,-21 16.6,-17 16.8,-13 C17,-10 17.1,-8 17,-6 Z`;
const HIND_LEG = `M-22.6,-7 C-21.8,-11 -21.3,-15 -21.8,-19.6 C-21,-24 -20,-29 -19.4,-32.6 L-19.5,-34 L-16.8,-34
 L-17.1,-32.6 C-17.4,-29 -17.7,-25 -17.9,-23 C-18.1,-21 -18.4,-19.6 -17.6,-17.6 C-16.8,-15.4 -15.6,-13 -14.4,-9.4 Z`;
const HOOF = (x0) => `M${x0 - 0.3},-33.9 L${x0 + 2.4},-33.7 C${x0 + 3.1},-34.6 ${x0 + 3.2},-35.3 ${x0 + 3.1},-35.7 L${x0 - 0.5},-35.7 C${x0 - 0.6},-35 ${x0 - 0.5},-34.4 ${x0 - 0.3},-33.9 Z`;
const EAR = `M30.6,21.4 C30.4,23.6 28.6,26.2 25.6,27.4 C25.2,25.2 26.6,22.6 28.6,21 Z`;
const EAR_IN = `M29.9,22.2 C29.6,23.8 28.2,25.6 26.4,26.4 C26.4,24.9 27.4,23.1 28.8,22 Z`;
const TAIL = `M-21.4,7.6 C-23.2,7.2 -24.3,4.3 -24,1.6 C-23.2,2 -21.9,4 -21.1,6.4 Z`;
const TAIL_WHITE = `M-23.9,2.1 C-23.6,3.8 -22.9,5.6 -21.7,6.9 C-22.3,6.6 -23.6,5 -24.2,2.6 Z`;
const EYE = `M35.6,19.1 C36.1,19.7 36.9,19.8 37.4,19.3 C36.9,18.7 36.1,18.6 35.6,19.1 Z`;
const NOSE = `M40.2,15.2 C40.6,16.6 41.3,16.9 41.5,16 C41.6,15.3 41.1,14.8 40.6,14.8 Z`;
const MUZZLE_BAND = `M38.6,18.4 C39.4,17.4 39.6,15.6 39.4,14.3 L38.4,14.3 C38.6,15.6 38.3,17.3 37.6,18.5 Z`;
const MOUTH = `M40.3,14.6 C39.4,14.7 38.6,14.9 38,15.2`;
const SHOULDER_LINE = `M17,6 C13.6,3.6 11.6,-1.4 11.8,-6.6`;
const HAM_LINE = `M-13.6,7.6 C-11.6,3 -11.8,-2.6 -13.6,-7.6`;
const NECK_FOLD = `M24.8,13.2 C23.6,9.8 22.8,6 22.6,2.6`;
// ribs, behind the hide (in the body plane): from the spine down and forward
// eyes, nose, ears etc. are drawn for the original head; scale them with the bigger head (pivot = head center)
const HEADT = "translate(34 17.5) scale(1.25) translate(-34 -17.5)";
const RIBS = [16, 12.5, 9, 5.5, 2, -1.5, -4.5].map((x, i) => `M${x},8.6 C${x - 1.6},4 ${x - 1.2 + i * 0.1},-3 ${x + 1.8},${-8.6 + i * 0.25}`);

// ---------------------------------------------------------------- organs, each in a unit square (x forward, z up)
const ORGAN_ART = {
  lung: { d: "M-1,0.25 C-1,-0.55 -0.55,-1 0.15,-0.96 C0.62,-0.92 0.92,-0.62 1,-0.15 C1.04,0.45 0.75,0.9 0.25,1 C-0.35,1.04 -1,0.85 -1,0.25 Z",
    lines: ["M0.05,0.95 C-0.05,0.3 0.15,-0.3 0.55,-0.85", "M-0.55,0.75 C-0.4,0.3 -0.45,-0.2 -0.7,-0.6"] },
  heart: { d: "M0.15,-1 C-0.55,-0.6 -1,0 -0.85,0.5 C-0.7,0.95 -0.2,1.02 0.05,0.7 C0.3,1.02 0.8,0.9 0.92,0.45 C1.02,0 0.7,-0.55 0.15,-1 Z",
    lines: ["M0.05,0.7 C0.2,0.2 0.25,-0.3 0.15,-0.95", "M-0.3,0.9 C-0.35,1.2 -0.2,1.4 -0.05,1.5", "M0.35,0.9 C0.45,1.15 0.7,1.25 0.9,1.2"] },
  liver: { d: "M-1,0.55 C-0.6,1 0.55,1.02 1,0.4 C0.95,-0.35 0.45,-1 -0.2,-0.92 C-0.8,-0.75 -1.02,-0.05 -1,0.55 Z", lines: ["M-0.1,0.95 C0,0.3 -0.2,-0.3 -0.45,-0.8"] },
  rumen: { d: "M-0.95,0.2 C-1,-0.6 -0.4,-1 0.3,-0.95 C0.85,-0.9 1,-0.3 0.95,0.3 C0.9,0.85 0.4,1 -0.15,0.98 C-0.65,0.95 -0.92,0.65 -0.95,0.2 Z",
    lines: ["M-0.6,0.8 C-0.2,0.2 -0.3,-0.4 -0.6,-0.8", "M0.2,0.95 C0.45,0.3 0.4,-0.4 0.1,-0.9", "M-0.9,0 C-0.3,0.15 0.4,0.05 0.95,-0.1"] },
  intestines: { d: "M-0.95,0 C-0.95,-0.7 -0.3,-1 0.3,-0.95 C0.9,-0.85 1,-0.2 0.95,0.3 C0.85,0.85 0.3,1 -0.2,0.95 C-0.7,0.9 -0.95,0.5 -0.95,0 Z",
    coils: [[-0.45, 0.4, 0.32], [0.3, 0.45, 0.3], [-0.4, -0.35, 0.33], [0.35, -0.35, 0.33], [0, 0.02, 0.22]] },
  kidneys: { d: "M-1,0 C-1,-0.8 -0.3,-1 0.2,-0.7 C0.4,-0.55 0.5,-0.2 0.35,0 C0.5,0.2 0.4,0.55 0.2,0.7 C-0.3,1 -1,0.8 -1,0 Z" },
  spine: { vert: true }, neck_spine: { vert: true },
  aorta: { tube: true }, femoral: { tube: true },
  neck_vessels: { d: "M-1,0.35 C-0.5,0.5 0.5,0.5 1,0.35 L1,-0.35 C0.5,-0.5 -0.5,-0.5 -1,-0.35 Z", rings: true },
  brain: { d: "M-1,0 C-1,-0.8 -0.2,-1 0.4,-0.85 C0.9,-0.7 1,-0.2 0.95,0.25 C0.85,0.8 0.3,1 -0.25,0.95 C-0.75,0.9 -1,0.5 -1,0 Z", lines: ["M-0.6,0.5 C-0.2,0.2 0.2,0.5 0.6,0.3", "M-0.6,-0.2 C-0.2,-0.4 0.2,-0.1 0.6,-0.35"] },
  shoulder: { d: "M-0.75,1 C-0.2,1 0.6,0.95 0.85,0.85 C0.5,0.2 0.25,-0.3 0.2,-0.55 C0.45,-0.75 0.45,-1 0.15,-1.02 C-0.15,-1.02 -0.3,-0.8 -0.2,-0.55 C-0.35,-0.1 -0.6,0.5 -0.75,1 Z",
    lines: ["M-0.6,0.9 C-0.2,0.3 0,-0.2 0.02,-0.55"] },
};
const artFor = (key) => ORGAN_ART[key.replace(/_(l|r)$/, "")] || ORGAN_ART[key] || { d: "M-1,0 C-1,-1 1,-1 1,0 C1,1 -1,1 -1,0 Z" };

/** `box` = [xMin, xMax, yMin, yMax] in screen inches (default VIEW); `children` draw on top (the arrow-path diagram). */
export default function DeerView({ refEl, yaw, pitch, flip, buck, see = 35, cross, hitKeys, onTap, box = null, children = null, label = null }) {
  const U = "da" + useId().replace(/[^a-zA-Z0-9]/g, "") + "-"; // ids unique per picture (two deer can be on one screen)
  const [d, r, u] = viewBasis(yaw, pitch);
  const near = d[1] < 0 ? 1 : -1; // which side (+y = deer's left) faces you
  const torso = BODY[0];
  // flat art plane at depth y → SVG transform; x stretched so the body is as long as the model's torso outline
  const m11 = r.reduce((s, ri, i) => s + ri * ri * torso.semi[i] * torso.semi[i], 0);
  const kx = Math.max(1, Math.sqrt(m11) / (torso.semi[0] * Math.max(0.2, Math.hypot(r[0], u[0]))));
  const plane = (y = 0, sx = kx) => `matrix(${flip * r[0] * sx} ${-u[0] * sx} ${flip * r[2]} ${-u[2]} ${flip * r[1] * y} ${-u[1] * y})`;
  // one organ: unit square → its ellipsoid's x and z half-sizes, at its own 3D center
  const organT = (p) => {
    const [a, , c] = p.semi, ctr = p.center;
    return `matrix(${flip * r[0] * a} ${-u[0] * a} ${flip * r[2] * c} ${-u[2] * c} ${flip * dot(r, ctr)} ${-dot(u, ctr)})`;
  };
  const ell = (p) => "M" + outline(p, r, u).map(([x, y]) => `${(flip * x).toFixed(2)},${(-y).toFixed(2)}`).join("L") + "Z";
  const skin = Math.max(0, Math.min(1, 1 - see / 100));
  const [bx0, bx1, by0, by1] = box || [VIEW.xMin, VIEW.xMax, VIEW.yMin, VIEW.yMax];
  const W = bx1 - bx0, H = by1 - by0;
  // paired parts drawn far side first
  const sides = [-near, near];
  const legY = { front: 4, hind: 4 };
  // drawn far to near, except the heart and liver go last so you can see them (from the side the near lung and the
  // stomach would hide them) — John, 12-02
  const onTop = ["liver", "heart"];
  const organs = [...ORGANS].sort((a, b) => (onTop.indexOf(a.key) - onTop.indexOf(b.key)) || (depth(b, d) - depth(a, d)));
  const antlers = [];
  if (buck) for (const s of sides) {
    const beam = [[31, 1.5 * s, 21.5], [29, 5 * s, 26], [31, 7 * s, 29], [36, 6.5 * s, 31], [40, 4.5 * s, 30.5]];
    const tines = [[[30.5, 6 * s, 28], [31, 6.5 * s, 33]], [[34, 7 * s, 30.5], [34.5, 7.5 * s, 35]], [[37.5, 5.8 * s, 31], [38.5, 6 * s, 34.5]]];
    const pr = (p) => `${(flip * dot(r, p)).toFixed(2)},${(-dot(u, p)).toFixed(2)}`;
    antlers.push({ pts: beam.map(pr).join(" "), w: 1.35, far: s !== near });
    for (const t of tines) antlers.push({ pts: t.map(pr).join(" "), w: 0.85, far: s !== near });
  }
  const legSet = (s, far) => (
    <g key={s} transform={plane(legY.front * s)} fill={far ? `url(#${U}coat-far)` : `url(#${U}leg)`}>
      <path d={FRONT_LEG} /><path d={HIND_LEG} transform={`translate(0 0)`} />
      <path d={HOOF(13.5)} fill="#1b1410" /><path d={HOOF(-19.6)} fill="#1b1410" />
            {!far && <ellipse cx="-20.6" cy="-24.5" rx="0.8" ry="1.7" fill="#2a1f17" opacity="0.8" />}
    </g>
  );
  return (
    <svg ref={refEl} className="deer-view" viewBox={`${bx0} ${-by1} ${W} ${H}`}
      onClick={onTap} role="img" aria-label={label || "Deer seen from your position — tap where you hit"}>
      <defs>
        <linearGradient id={U + "bg"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#40513b" /><stop offset="0.72" stopColor="#2e3a2b" /><stop offset="1" stopColor="#4a4430" /></linearGradient>
        {/* winter coat: grey-brown, darker along the back, lighter low on the flank */}
        <linearGradient id={U + "coat"} gradientUnits="userSpaceOnUse" x1="0" y1="12" x2="0" y2="-12">
          <stop offset="0" stopColor="#5a4634" /><stop offset="0.35" stopColor="#7d6650" /><stop offset="0.75" stopColor="#8f7860" /><stop offset="1" stopColor="#a8957c" />
        </linearGradient>
        <linearGradient id={U + "coat-far"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5b4a3a" /><stop offset="1" stopColor="#4a3c2f" /></linearGradient>
        <linearGradient id={U + "leg"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7a634d" /><stop offset="0.55" stopColor="#8c7559" /><stop offset="1" stopColor="#9b8466" /></linearGradient>
        <radialGradient id={U + "hl"} cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#f6e9d2" stopOpacity="0.22" /><stop offset="1" stopColor="#f6e9d2" stopOpacity="0" /></radialGradient>
        <radialGradient id={U + "lung"} cx="0.4" cy="0.35" r="0.8"><stop offset="0" stopColor="#f7b2b8" /><stop offset="1" stopColor="#d46a78" /></radialGradient>
        <radialGradient id={U + "heart"} cx="0.4" cy="0.4" r="0.7"><stop offset="0" stopColor="#e2463c" /><stop offset="1" stopColor="#9c1712" /></radialGradient>
        <radialGradient id={U + "liver"} cx="0.4" cy="0.35" r="0.8"><stop offset="0" stopColor="#9a3040" /><stop offset="1" stopColor="#5a1420" /></radialGradient>
        <radialGradient id={U + "rumen"} cx="0.4" cy="0.35" r="0.8"><stop offset="0" stopColor="#a9b97a" /><stop offset="1" stopColor="#6f8045" /></radialGradient>
        <radialGradient id={U + "gut"} cx="0.4" cy="0.35" r="0.8"><stop offset="0" stopColor="#e0c79a" /><stop offset="1" stopColor="#b39260" /></radialGradient>
        <radialGradient id={U + "meat"} cx="0.45" cy="0.4" r="0.7"><stop offset="0" stopColor="#8a3a30" /><stop offset="1" stopColor="#4a1a16" /></radialGradient>
        <filter id={U + "soft"} x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="0.6" /></filter>
        <filter id={U + "soft2"} x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="1.2" /></filter>
        <filter id={U + "fur"} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="2.2 0.7" numOctaves="2" seed="11" result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.1  0 0 0 0 0.07  0 0 0 0 0.04  0 0 0 1.7 -0.8" />
        </filter>
        <filter id={U + "sponge"} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="3.5" numOctaves="1" seed="3" result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.55  0 0 0 0 0.2  0 0 0 0 0.25  0 0 0 2 -1" />
        </filter>
        <clipPath id={U + "clip"}><path d={BODY_PATH} transform={plane(0)} />{sides.map((s) => <g key={s} transform={plane(legY.front * s)}><path d={FRONT_LEG} /><path d={HIND_LEG} /></g>)}</clipPath>
      </defs>
      <rect x={bx0} y={-by1} width={W} height={H} fill={`url(#${U}bg)`} />
      <ellipse cx="0" cy="36.6" rx="32" ry="2.4" fill="#000" opacity="0.32" filter={`url(#${U}soft2)`} />

      {/* ================= inside: meat, ribs, bones, organs */}
      {see > 0 && <g>
        <g fill={`url(#${U}meat)`}>
          <path d={BODY_PATH} transform={plane(0)} />
          {sides.map((s) => <g key={s} transform={plane(legY.front * s)}><path d={FRONT_LEG} /><path d={HIND_LEG} /></g>)}
        </g>
        <g clipPath={`url(#${U}clip)`}>
          {organs.map((p) => {
            const art = artFor(p.key), on = hitKeys.has(p.key);
            const fill = /lung/.test(p.key) ? `url(#${U}lung)` : p.key === "heart" ? `url(#${U}heart)` : p.key === "liver" ? `url(#${U}liver)` : p.key === "rumen" ? `url(#${U}rumen)`
              : p.key === "intestines" ? `url(#${U}gut)` : p.color;
            const st = on ? "#fff" : "#00000055", sw = on ? 0.09 : 0.04;
            return (
              <g key={p.key} transform={organT(p)} opacity={on ? 1 : /shoulder/.test(p.key) ? 0.6 : /lung/.test(p.key) ? 0.82 : p.key === "liver" ? 0.8 : 1}>
                {art.vert ? Array.from({ length: Math.max(6, Math.round(p.semi[0] / 1.6)) }, (_, i, _a, n = Math.max(6, Math.round(p.semi[0] / 1.6))) => {
                  const w = 2 / n;
                  return <rect key={i} x={-1 + i * w + w * 0.12} y={-0.62} width={w * 0.76} height={1.24} rx={w * 0.38} fill="#e4d9c2" stroke={st} strokeWidth={sw} vectorEffect="non-scaling-stroke" />;
                }) : art.tube ? <rect x="-1" y="-0.7" width="2" height="1.4" rx="0.7" fill={p.color} stroke={st} strokeWidth={sw} />
                  : <path d={art.d} fill={fill} stroke={st} strokeWidth={on ? 0.06 : 0.03} />}
                {art.lines && <g fill="none" stroke="#00000040" strokeWidth="0.035">{art.lines.map((l, i) => <path key={i} d={l} />)}</g>}
                {art.coils && <g fill="none" stroke="#8a6a40" strokeWidth="0.05">{art.coils.map(([x, y, rr], i) => <circle key={i} cx={x} cy={y} r={rr} />)}</g>}
                {art.rings && <g stroke="#f3d6d0" strokeWidth="0.06">{[-0.8, -0.5, -0.2, 0.1, 0.4, 0.7].map((x) => <line key={x} x1={x} y1="-0.35" x2={x} y2="0.35" />)}</g>}
                {/lung/.test(p.key) && <path d={art.d} filter={`url(#${U}sponge)`} opacity="0.5" />}
              </g>
            );
          })}
          {/* rib cage over the chest */}
          <g transform={plane(near * 6)} fill="none" stroke="#efe6d4" strokeWidth="0.75" strokeLinecap="round" opacity="0.55">{RIBS.map((p, i) => <path key={i} d={p} />)}</g>
        </g>
      </g>}

      {/* ================= outside: the deer as you'd see it */}
      {skin > 0 && <g opacity={skin}>
        {/* far legs and far ear, then the body, then near legs */}
        {legSet(-near, true)}
        <g transform={plane(-near * 3.2)}><path d={EAR} transform={HEADT} fill="#5d4a39" /></g>
        <g transform={plane(0)}>
          <path d={BODY_PATH} fill={`url(#${U}coat)`} />
        </g>
        {legSet(near, false)}
        <g clipPath={`url(#${U}clip)`}>
          <g transform={plane(0)}>
            {/* muscle volume: light on shoulder and ham, shadow lines where they meet */}
            <ellipse cx="12" cy="2" rx="7" ry="8" fill={`url(#${U}hl)`} />
            <ellipse cx="-15" cy="1" rx="7" ry="8" fill={`url(#${U}hl)`} />
            <ellipse cx="25" cy="13" rx="5" ry="5" fill={`url(#${U}hl)`} />
            <g fill="none" stroke="#2c2016" strokeLinecap="round" filter={`url(#${U}soft)`} opacity="0.5">
              <path d={SHOULDER_LINE} strokeWidth="1.1" opacity="0.55" /><path d={HAM_LINE} strokeWidth="1.1" opacity="0.5" /><path d={NECK_FOLD} strokeWidth="0.8" opacity="0.5" />
            </g>
            {/* dark dorsal stripe */}
            <path d="M30,20.5 C26,16.5 20,12.6 15,12 C8,11.4 0,10.4 -8,10.4 C-13,10.6 -16,11.4 -19.5,9.8" fill="none" stroke="#3f3024" strokeWidth="2.4" filter={`url(#${U}soft2)`} opacity="0.7" />
            {/* white belly, brisket shadow, throat patch, face */}
            <path d="M-10.5,-8.2 C-4,-9.8 4,-10 9.4,-8.9 C4,-8 -4,-7.6 -10.5,-8.2 Z" fill="#efe7d8" filter={`url(#${U}soft)`} opacity="0.85" />
            <ellipse cx="30.6" cy="11.8" rx="2.6" ry="1.7" fill="#f1ebe0" filter={`url(#${U}soft)`} />
            <path d="M33,20.8 C35,19.6 37,18.9 38.6,18.4" transform={HEADT} fill="none" stroke="#4b3727" strokeWidth="1.5" filter={`url(#${U}soft)`} opacity="0.75" />
          </g>
          <rect x={bx0} y={-by1} width={W} height={H} filter={`url(#${U}fur)`} opacity="0.5" />
        </g>
        <g transform={plane(0)}><g transform={HEADT}>
          <path d={MUZZLE_BAND} fill="#efe8dc" filter={`url(#${U}soft)`} opacity="0.9" />
          <ellipse cx="36.5" cy="19.2" rx="1.3" ry="0.9" fill="#ece5d8" opacity="0.6" filter={`url(#${U}soft)`} />
          <path d={EYE} fill="#120d09" />
          <circle cx="36.9" cy="19.35" r="0.16" fill="#fff" opacity="0.8" />
          <path d={NOSE} fill="#141010" />
          <path d={MOUTH} fill="none" stroke="#2a1d14" strokeWidth="0.25" strokeLinecap="round" />
          </g>
          <path d={TAIL} fill="#5e4836" /><path d={TAIL_WHITE} fill="#f3eee4" />
        </g>
        <g transform={plane(near * 3.2)}><g transform={HEADT}><path d={EAR} fill="#73604c" /><path d={EAR_IN} fill="#dccdb6" opacity="0.85" /><path d="M30.6,21.4 C30.4,23.6 28.6,26.2 25.6,27.4" fill="none" stroke="#2c2117" strokeWidth="0.3" /></g></g>
        {antlers.map((a, i) => <polyline key={i} points={a.pts} fill="none" stroke={a.far ? "#8d7c62" : "#cdbd9b"} strokeWidth={a.w} strokeLinecap="round" strokeLinejoin="round" />)}
        {antlers.filter((a) => !a.far).map((a, i) => <polyline key={`h${i}`} points={a.pts} fill="none" stroke="#f3ecdc" strokeWidth={a.w * 0.35} strokeLinecap="round" strokeLinejoin="round" opacity="0.6" transform="translate(-0.15 -0.2)" />)}
      </g>}
      {/* the organs you hit: outlined through the hide only part-way (Outside shows none — no peeking) */}
      {skin > 0.35 && skin < 1 && organs.filter((p) => hitKeys.has(p.key)).map((p) => <path key={p.key} d={ell(p)} fill="none" stroke="#fff" strokeWidth="0.35" strokeDasharray="1 0.8" opacity="0.9" />)}

      {children}
      {typeof location !== "undefined" && /[?&]outline/.test(location.search) && <ModelOutlines yaw={yaw} pitch={pitch} flip={flip} />}
      {cross && (() => {
        const cx = flip * cross[0], cy = -cross[1];
        return <g stroke="#ff3b30" strokeWidth="0.65" strokeLinecap="round" fill="none">
          <circle cx={cx} cy={cy} r="3.2" />
          {[[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => <line key={`${a}${b}`} x1={cx + a * 1.2} y1={cy + b * 1.2} x2={cx + a * 6} y2={cy + b * 6} />)}
          <circle cx={cx} cy={cy} r="0.5" fill="#ff3b30" />
        </g>;
      })()}
    </svg>
  );
}

/** Debug: the model's ellipsoids over the art, to check they line up (?outline in the URL). */
export function ModelOutlines({ yaw, pitch, flip }) {
  const [, r, u] = viewBasis(yaw, pitch);
  const ell = (p) => "M" + outline(p, r, u).map(([x, y]) => `${(flip * x).toFixed(2)},${(-y).toFixed(2)}`).join("L") + "Z";
  return <g fill="none" stroke="#0ff" strokeWidth="0.2" opacity="0.8">{[...BODY, ...DECOR, ...ORGANS].map((p) => <path key={p.key} d={ell(p)} />)}</g>;
}

// ---------------------------------------------------------------- seen from above (arrow-path top view)
// right half of the outline (x forward, y = deer's left), mirrored for the other side
const TOP_HALF = [[42.6, 0], [42.3, 1.1, 41.2, 1.8, 40, 1.95], [38, 2.3, 36.5, 3.7, 35, 3.9], [33.4, 4, 31.8, 3.5, 30.6, 3.5],
  [28.4, 3.6, 26, 4, 23.4, 5.4], [20.4, 7, 18, 8.2, 15.6, 8.6], [10, 9.2, 4, 9.3, 0, 9.1], [-5, 8.6, -9, 8.5, -14, 9],
  [-17.5, 9.2, -20.6, 8.1, -22.3, 5.8], [-23.3, 4.2, -23.5, 2.6, -23.3, 1.3], [-24.2, 1, -25.2, 0.7, -25.3, 0]];
const TOP_PATH = (() => {
  const f = (v) => v.toFixed(2);
  let p = `M${f(TOP_HALF[0][0])},${f(TOP_HALF[0][1])}`;
  for (const s of TOP_HALF.slice(1)) p += ` C${f(s[0])},${f(s[1])} ${f(s[2])},${f(s[3])} ${f(s[4])},${f(s[5])}`;
  const back = [...TOP_HALF].reverse(); // mirror: same curves backwards with y → −y
  for (let i = 0; i < back.length - 1; i++) {
    const s = back[i], prev = back[i + 1], end = prev.length === 2 ? prev : [prev[4], prev[5]];
    p += ` C${f(s[2])},${f(-s[3])} ${f(s[0])},${f(-s[1])} ${f(end[0])},${f(-end[1])}`;
  }
  return p + " Z";
})();
const TOP_EAR = "M31.4,3.2 C30.4,5.4 28.6,7.6 26.4,8.4 C26.2,6.6 27.8,4.4 29.6,3 Z";

/** The deer from above for the top view of the arrow path: hide over organs (`see` 0–100), arrow drawn by `children`.
 *  Screen = (x, −y·ys): head to the right; `ys` = −1 mirrors left/right. */
export function TopView({ ys = 1, see = 0, hitKeys, buck, box, children, label }) {
  const U = "dt" + useId().replace(/[^a-zA-Z0-9]/g, "") + "-";
  const [bx0, bx1, by0, by1] = box, W = bx1 - bx0, H = by1 - by0;
  const T = `matrix(1 0 0 ${-ys} 0 0)`;
  const skin = Math.max(0, Math.min(1, 1 - see / 100));
  const organs = [...ORGANS].sort((a, b) => a.center[2] + a.semi[2] - (b.center[2] + b.semi[2])); // lowest first: spine ends on top
  const organT = (p) => `matrix(${p.semi[0]} 0 0 ${p.semi[1]} ${p.center[0]} ${p.center[1]})`;
  const beams = buck ? [1, -1].map((s) => [[31, 1.5 * s], [29.5, 5 * s], [31.5, 7.5 * s], [36, 7.6 * s], [40.5, 5.5 * s]]) : [];
  return (
    <svg viewBox={`${bx0} ${-by1} ${W} ${H}`} role="img" aria-label={label}>
      <defs>
        <linearGradient id={U + "bg"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3f4f38" /><stop offset="1" stopColor="#34412f" /></linearGradient>
        {/* darker down the spine, lighter at the sides */}
        <linearGradient id={U + "coat"} gradientUnits="userSpaceOnUse" x1="0" y1="-9.5" x2="0" y2="9.5">
          <stop offset="0" stopColor="#9a8268" /><stop offset="0.38" stopColor="#7a634d" /><stop offset="0.5" stopColor="#4f3d2e" /><stop offset="0.62" stopColor="#7a634d" /><stop offset="1" stopColor="#9a8268" />
        </linearGradient>
        <radialGradient id={U + "meat"} cx="0.5" cy="0.5" r="0.6"><stop offset="0" stopColor="#8a3a30" /><stop offset="1" stopColor="#4a1a16" /></radialGradient>
        <filter id={U + "fur"} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.7 2.2" numOctaves="2" seed="5" result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.1  0 0 0 0 0.07  0 0 0 0 0.04  0 0 0 1.7 -0.8" />
        </filter>
        <filter id={U + "soft"} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="0.8" /></filter>
        <clipPath id={U + "clip"}><path d={TOP_PATH} transform={T} /></clipPath>
      </defs>
      <rect x={bx0} y={-by1} width={W} height={H} fill={`url(#${U}bg)`} />
      {see > 0 && <g>
        <path d={TOP_PATH} transform={T} fill={`url(#${U}meat)`} />
        <g clipPath={`url(#${U}clip)`}><g transform={T}>
          {organs.map((p) => {
            const art = artFor(p.key), on = hitKeys.has(p.key);
            const st = on ? "#fff" : "#00000055";
            return (
              <g key={p.key} transform={organT(p)} opacity={on ? 1 : /lung/.test(p.key) ? 0.85 : 1}>
                {art.vert ? Array.from({ length: Math.max(6, Math.round(p.semi[0] / 1.6)) }, (_, i, _a, n = Math.max(6, Math.round(p.semi[0] / 1.6))) =>
                  <rect key={i} x={-1 + (i * 2) / n + 0.24 / n} y={-0.62} width={1.52 / n} height={1.24} rx={0.7 / n} fill="#e4d9c2" stroke={st} strokeWidth="0.04" />)
                  : art.tube ? <rect x="-1" y="-0.7" width="2" height="1.4" rx="0.7" fill={p.color} stroke={st} strokeWidth="0.04" />
                  : <path d={art.d} fill={p.color} stroke={st} strokeWidth={on ? 0.08 : 0.03} />}
              </g>
            );
          })}
        </g></g>
      </g>}
      {skin > 0 && <g opacity={skin}>
        <g transform={T}>
          <path d={TOP_EAR} fill="#6f5a45" /><path d={TOP_EAR} transform="scale(1 -1)" fill="#6f5a45" />
          <path d={TOP_PATH} fill={`url(#${U}coat)`} />
          <ellipse cx="13" cy="0" rx="6" ry="6.5" fill="#f6e9d2" opacity="0.08" filter={`url(#${U}soft)`} />
          <ellipse cx="-15" cy="0" rx="6" ry="7" fill="#f6e9d2" opacity="0.08" filter={`url(#${U}soft)`} />
          <path d="M-23.3,1.1 C-24.4,0.8 -25.3,0.5 -25.3,0 C-25.3,-0.5 -24.4,-0.8 -23.3,-1.1 Z" fill="#5e4836" />
          <ellipse cx="41.6" cy="0" rx="0.8" ry="0.9" fill="#141010" />
        </g>
        <g clipPath={`url(#${U}clip)`}><rect x={bx0} y={-by1} width={W} height={H} filter={`url(#${U}fur)`} opacity="0.5" /></g>
        {beams.map((b, i) => <polyline key={i} points={b.map(([x, y]) => `${x},${-y * ys}`).join(" ")} fill="none" stroke="#cdbd9b" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />)}
      </g>}
      {children}
    </svg>
  );
}
