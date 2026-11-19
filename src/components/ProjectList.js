import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useInView, useReducedMotion } from "framer-motion";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";

// "FirM (Winner)" -> { title: "FirM", tag: "Winner" }
export const splitName = (name) => {
    const m = name.match(/^(.*?)\s*\((.+)\)$/);
    return m ? { title: m[1], tag: m[2] } : { title: name, tag: null };
};

// Shortest signed distance from active to i on a ring of n.
export const ringOffset = (i, active, n) => {
    let d = (i - active) % n;
    if (d > n / 2) d -= n;
    if (d < -n / 2) d += n;
    return d;
};

const kindOf = (tag) => (!tag ? "personal" : tag === "Client" ? "client" : "hackathon");
const FILTERS = [["all", "All"], ["hackathon", "Hackathons"], ["client", "Client work"], ["personal", "Personal"]];
const VISIBLE = 2; // cards shown on each side of the active one

const Tag = ({ tag }) => tag && (
    <span className={`rounded-full px-3 py-1 text-xs font-bold ${tag === "Winner" ? "bg-hot text-fg" : "border border-line text-fg"}`}>{tag}</span>
);

const ProjectList = ({ projects }) => {
    const [filter, setFilter] = useState("all");
    const [active, setActive] = useState(0);
    const [dir, setDir] = useState(1);
    const [paused, setPaused] = useState(false);
    const panned = useRef(false);
    const stage = useRef(null);
    const inView = useInView(stage, { amount: 0.5 });
    const reduce = useReducedMotion();

    const shown = projects.filter((p) => filter === "all" || kindOf(splitName(p.name).tag) === filter);
    const n = shown.length;
    const go = (step) => { setDir(Math.sign(step)); setActive((a) => (a + step + n) % n); };
    const current = shown[active] ?? shown[0];
    const { title, tag } = splitName(current.name);

    useEffect(() => {
        if (!inView || paused || reduce || n < 2) return;
        const id = setInterval(() => go(1), 4000);
        return () => clearInterval(id);
    }, [inView, paused, reduce, n]); // eslint-disable-line react-hooks/exhaustive-deps

    return (
        <div onKeyDown={(e) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); }}>
            <div className="mb-8 flex flex-wrap gap-2" role="tablist" aria-label="Filter projects">
                {FILTERS.map(([id, label]) => {
                    const count = projects.filter((p) => id === "all" || kindOf(splitName(p.name).tag) === id).length;
                    const on = filter === id;
                    return (
                        <button key={id} role="tab" aria-selected={on} onClick={() => { setFilter(id); setActive(0); }}
                            className={`relative rounded-full px-5 py-2.5 text-sm font-semibold transition-colors ${on ? "text-ink" : "text-muted hover:text-fg"}`}>
                            {on && <motion.span layoutId="filter-pill" className="absolute inset-0 rounded-full bg-fg" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
                            <span className="relative">{label} <span className="opacity-60">{count}</span></span>
                        </button>
                    );
                })}
            </div>

            {/* Stage */}
            <motion.div
                ref={stage}
                className="relative h-[clamp(240px,48vw,440px)] touch-pan-y select-none"
                style={{ perspective: 1400 }}
                onHoverStart={() => setPaused(true)}
                onHoverEnd={() => setPaused(false)}
                onPanStart={() => { panned.current = true; }}
                onPanEnd={(_, info) => {
                    if (info.offset.x < -40) go(1);
                    else if (info.offset.x > 40) go(-1);
                    setTimeout(() => { panned.current = false; }, 0);
                }}
            >
                {/* Ambient glow taken from the active screenshot */}
                <AnimatePresence>
                    <motion.img key={current.name} src={current.image} alt="" aria-hidden
                        className="pointer-events-none absolute left-1/2 top-1/2 h-[80%] w-[70%] -translate-x-1/2 -translate-y-1/2 object-cover blur-3xl"
                        initial={{ opacity: 0 }} animate={{ opacity: 0.45 }} exit={{ opacity: 0 }} transition={{ duration: 0.8 }} />
                </AnimatePresence>

                {shown.map((p, i) => {
                    const d = ringOffset(i, active, n);
                    const far = Math.abs(d) > VISIBLE;
                    const c = Math.max(-VISIBLE - 1, Math.min(VISIBLE + 1, d));
                    const isActive = d === 0;
                    return (
                        <motion.a
                            key={p.name}
                            href={p.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            tabIndex={isActive ? 0 : -1}
                            aria-hidden={!isActive}
                            draggable={false}
                            onClick={(e) => {
                                if (panned.current || !isActive) e.preventDefault();
                                if (!panned.current && !isActive) go(d);
                            }}
                            className="group absolute left-1/2 top-0 h-full aspect-[16/10] max-w-[86vw] overflow-hidden rounded-2xl border border-line bg-panel shadow-[0_30px_60px_-30px_rgba(10,26,63,0.45)]"
                            initial={false}
                            animate={{
                                x: `${-50 + c * 56}%`,
                                z: -Math.abs(c) * 220,
                                rotateY: c * -32,
                                scale: isActive ? 1 : 0.86,
                                opacity: far ? 0 : 1 - Math.abs(c) * 0.28,
                                filter: isActive ? "brightness(1)" : "brightness(0.8) saturate(0.7)",
                            }}
                            transition={{ type: "spring", stiffness: 140, damping: 22, mass: 0.9 }}
                            style={{ zIndex: 10 - Math.abs(c), pointerEvents: far ? "none" : "auto", transformStyle: "preserve-3d" }}
                        >
                            <img src={p.image} alt={isActive ? `${splitName(p.name).title} screenshot` : ""} draggable={false}
                                className="h-full w-full object-cover object-top transition-transform duration-[1200ms] ease-out group-hover:scale-105" />
                            {/* glass reflection on the active card */}
                            <motion.div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/15 to-transparent"
                                initial={false} animate={{ x: isActive ? "120%" : "-120%" }} transition={{ duration: isActive ? 1.1 : 0, delay: isActive ? 0.25 : 0 }} />
                            {isActive && (
                                <span className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-fg text-ink opacity-0 scale-75 transition-all duration-300 group-hover:opacity-100 group-hover:scale-100">
                                    <ArrowUpRight size={20} aria-hidden />
                                </span>
                            )}
                        </motion.a>
                    );
                })}
            </motion.div>

            {/* Details */}
            <div className="mt-10 grid items-end gap-6 md:grid-cols-[1fr_auto]">
                <div className="min-h-[120px] overflow-hidden">
                    <AnimatePresence mode="wait" custom={dir}>
                        <motion.div key={current.name} custom={dir}
                            initial={{ opacity: 0, x: dir * 40, filter: "blur(6px)" }}
                            animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                            exit={{ opacity: 0, x: dir * -40, filter: "blur(6px)" }}
                            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}>
                            <div className="flex flex-wrap items-center gap-3">
                                <h3 className="font-display text-3xl md:text-5xl font-bold text-fg">{title}</h3>
                                <Tag tag={tag} />
                            </div>
                            <p className="mt-3 max-w-xl text-lg text-muted">{current.description}</p>
                        </motion.div>
                    </AnimatePresence>
                </div>

                <div className="flex items-center gap-3">
                    <button onClick={() => go(-1)} aria-label="Previous project" className="grid h-12 w-12 place-items-center rounded-full border border-line bg-white/75 backdrop-blur text-fg transition-colors hover:bg-fg hover:text-ink">
                        <ChevronLeft size={20} />
                    </button>
                    <span className="w-16 text-center font-mono text-sm text-muted tabular-nums" aria-live="polite">
                        {String(active + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
                    </span>
                    <button onClick={() => go(1)} aria-label="Next project" className="grid h-12 w-12 place-items-center rounded-full border border-line bg-white/75 backdrop-blur text-fg transition-colors hover:bg-fg hover:text-ink">
                        <ChevronRight size={20} />
                    </button>
                    <a href={current.link} target="_blank" rel="noopener noreferrer" className="ml-2 inline-flex items-center gap-2 rounded-full px-6 py-3 font-semibold bg-fg text-white shadow-[0_12px_30px_-12px_rgba(10,26,63,0.55)] transition-all hover:-translate-y-0.5 hover:shadow-[0_14px_34px_-10px_rgba(212,160,23,0.75)] hover:ring-2 hover:ring-gold">
                        Open project <ArrowUpRight size={18} />
                    </a>
                </div>
            </div>

            {/* Progress: one tick per project, click to jump */}
            <div className="mt-8 flex gap-1.5">
                {shown.map((p, i) => (
                    <button key={p.name} onClick={() => go(i - active)} aria-label={`Show ${splitName(p.name).title}`}
                        className="group h-6 flex-1 py-2.5">
                        <span className={`block h-1 rounded-full transition-colors duration-300 ${i === active ? "bg-brand" : "bg-line group-hover:bg-muted"}`} />
                    </button>
                ))}
            </div>
        </div>
    );
};

export default ProjectList;
