import React, { lazy, Suspense, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Download, FileText } from "lucide-react";
import { DiJavascript1, DiReact, DiMongodb, DiPython, DiGit } from "react-icons/di";
import { SiFirebase, SiNextdotjs, SiPostgresql, SiLinux, SiPostman, SiHeroku, SiCanva } from "react-icons/si";
import { FaRust } from "react-icons/fa";
import { TbBrandTypescript } from "react-icons/tb";
import { VscVscode } from "react-icons/vsc";
import { IoLogoFigma } from "react-icons/io5";
import ProjectList from "../components/ProjectList";
import DevReel from "../components/DevReel";
import { socialLinks, projects } from "../data";
import resumePDF from "../assets/resume.pdf";

const StackGlobe = lazy(() => import("../components/StackGlobe"));
const SilkBackground = lazy(() => import("../components/SilkBackground"));
// Skip the 3D scene where WebGL is unavailable (old devices, jsdom tests).
const hasWebGL = (() => {
  try { return !!document.createElement("canvas").getContext("webgl2"); } catch { return false; }
})();

const stack = [
  [DiReact, "React"], [SiNextdotjs, "Next.js"], [DiJavascript1, "JavaScript"], [TbBrandTypescript, "TypeScript"],
  [FaRust, "Rust"], [DiPython, "Python"], [DiMongodb, "MongoDB"], [SiPostgresql, "PostgreSQL"],
  [SiFirebase, "Firebase"], [DiGit, "Git"],
];
const tools = [
  [SiLinux, "Linux"], [SiPostman, "Postman"], [SiHeroku, "Heroku"], [VscVscode, "VS Code"], [IoLogoFigma, "Figma"], [SiCanva, "Canva"],
];
const outsideWork = ["Competing in hackathons", "Mentoring and teaching", "Exploring blockchain tech", "Playing sports"];
const wins = projects.filter((p) => /winner/i.test(p.name)).length;

const ease = [0.22, 1, 0.36, 1];
// Masked line rise for the name.
const Line = ({ children, delay }) => (
  <span className="block overflow-hidden pb-[0.08em]">
    <motion.span className="block" initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ duration: 1, delay, ease }}>
      {children}
    </motion.span>
  </span>
);
const fade = (delay) => ({ initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.8, delay, ease } });

const Chips = ({ items }) => (
  <ul className="flex flex-wrap gap-2">
    {items.map(([Icon, label]) => (
      <li key={label} className="inline-flex items-center gap-2 rounded-full border border-line bg-white/75 backdrop-blur px-3.5 py-1.5 text-sm text-fg transition-colors hover:border-accent hover:bg-accent/10">
        <Icon className="text-accent" size={16} aria-hidden /> {label}
      </li>
    ))}
  </ul>
);

const Social = () => (
  <div className="flex gap-2">
    {socialLinks.map(({ icon: Icon, href, tooltip }) => (
      <a key={href} href={href} target="_blank" rel="noopener noreferrer" aria-label={tooltip}
        className="grid place-items-center w-11 h-11 rounded-full border border-line bg-white/75 backdrop-blur text-muted transition-all hover:text-ink hover:bg-fg hover:-translate-y-0.5">
        <Icon size={18} />
      </a>
    ))}
  </div>
);

// Feed the cursor position to CSS so the dot-grid spotlight follows it.
const useCursorVars = () => useEffect(() => {
  const root = document.documentElement.style;
  const onMove = (e) => { root.setProperty("--mx", `${e.clientX}px`); root.setProperty("--my", `${e.clientY}px`); };
  window.addEventListener("pointermove", onMove, { passive: true });
  return () => window.removeEventListener("pointermove", onMove);
}, []);

const hostOf = (link) => { try { return new URL(link).hostname.replace(/^www\./, ""); } catch { return link; } };

// Newer Vercel projects from /api/projects, placed ahead of the curated list.
const useAllProjects = () => {
  const [all, setAll] = useState(projects);
  useEffect(() => {
    fetch("/api/projects")
      .then((r) => r.json())
      .then((extra) => {
        const known = new Set(projects.map((p) => hostOf(p.link)));
        const fresh = (Array.isArray(extra) ? extra : []).filter((p) => !known.has(hostOf(p.link)));
        if (fresh.length) setAll([...fresh, ...projects]);
      })
      .catch(() => {}); // no API (local dev) or it failed: keep the static list
  }, []);
  return all;
};

const Home = () => {
  useCursorVars();
  const allProjects = useAllProjects();
  return (
  <>
    {hasWebGL && (
      <div className="pointer-events-none fixed inset-0 -z-20" aria-hidden>
        <Suspense fallback={null}><SilkBackground /></Suspense>
      </div>
    )}
    <div className="spotlight-grid pointer-events-none fixed inset-0 -z-10" aria-hidden />
    <header className="relative z-20 mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-8 py-6">
      <a href="#top" className="font-display text-lg font-bold text-fg">GP</a>
      <nav className="flex gap-6 text-sm text-muted">
        {["work", "about", "resume"].map((id) => (
          <a key={id} href={`#${id}`} className="capitalize hover:text-fg transition-colors">{id}</a>
        ))}
      </nav>
    </header>

    <main id="top">
      {/* Hero */}
      <section className="relative mx-auto grid min-h-[calc(100svh-88px)] max-w-7xl items-center px-4 sm:px-8 pb-16 md:grid-cols-[1.1fr_1fr]">
        {hasWebGL && (
          <div className="absolute inset-0 opacity-40 md:opacity-100 md:left-[45%]" aria-hidden>
            <Suspense fallback={null}><StackGlobe items={[...stack, ...tools]} /></Suspense>
          </div>
        )}
        <div className="relative z-10">
          <h1 className="font-display font-extrabold leading-[0.9] tracking-tight text-fg text-[clamp(3.5rem,12vw,9.5rem)]">
            <Line delay={0.1}>Gokul</Line>
            <Line delay={0.22}><span className="bg-brand bg-clip-text text-transparent">Priyan</span></Line>
          </h1>
          <motion.p {...fade(0.6)} className="mt-8 max-w-md text-lg md:text-xl leading-relaxed text-muted">
            Blockchain and full-stack developer. I build decentralized apps, developer tools and interfaces that people actually use.
          </motion.p>
          <motion.div {...fade(0.8)} className="mt-10 flex flex-wrap items-center gap-4">
            <a href="#work" className="rounded-full px-7 py-3.5 font-semibold bg-fg text-white shadow-[0_12px_30px_-12px_rgba(10,26,63,0.55)] transition-all hover:-translate-y-0.5 hover:shadow-[0_14px_34px_-10px_rgba(212,160,23,0.75)] hover:ring-2 hover:ring-gold">
              See my work
            </a>
            <a href={resumePDF} download className="inline-flex items-center gap-2 rounded-full border border-line bg-white/75 backdrop-blur px-6 py-3.5 font-semibold text-fg transition-colors hover:border-fg">
              <Download size={18} /> Download resume
            </a>
            <Social />
          </motion.div>
          <motion.p {...fade(1)} className="mt-14 text-sm text-muted">
            {allProjects.length} projects shipped, {wins} hackathon wins.
          </motion.p>
        </div>
      </section>

      {/* How I ship */}
      <section className="mx-auto max-w-7xl px-4 sm:px-8 py-24">
        <h2 className="font-display text-4xl md:text-6xl font-bold text-fg mb-4">How a project ships</h2>
        <p className="max-w-xl text-lg text-muted mb-12">Write the contract, compile it, deploy it, watch it land on-chain. Most of my weeks look like this.</p>
        <DevReel />
      </section>

      {/* Work */}
      <section id="work" className="mx-auto max-w-7xl px-4 sm:px-8 py-24">
        <h2 className="font-display text-4xl md:text-6xl font-bold text-fg mb-12">Selected work</h2>
        <ProjectList projects={allProjects} />
      </section>

      {/* About */}
      <section id="about" className="mx-auto max-w-7xl px-4 sm:px-8 py-24 grid gap-16 md:grid-cols-2">
        <div>
          <h2 className="font-display text-4xl md:text-6xl font-bold text-fg mb-8">About</h2>
          <p className="max-w-[60ch] text-lg leading-relaxed text-muted">
            I'm Gokul Priyan S. I like shaping resilient, scalable products across web3 and full-stack, and making them feel simple to the people who use them.
          </p>
          <p className="mt-6 text-muted">Outside of work: {outsideWork.join(", ").toLowerCase()}.</p>
          <blockquote className="mt-10 font-display text-2xl text-fg">"Live and let live."</blockquote>
        </div>
        <div className="space-y-10 md:pt-24">
          <div>
            <h3 className="mb-4 font-semibold text-fg">Languages and frameworks</h3>
            <Chips items={stack} />
          </div>
          <div>
            <h3 className="mb-4 font-semibold text-fg">Tools</h3>
            <Chips items={tools} />
          </div>
        </div>
        <a href="https://github.com/0xgokkull" target="_blank" rel="noopener noreferrer" className="md:col-span-2 block rounded-2xl border border-line bg-panel p-4 transition-colors hover:border-accent">
          <img
            src="https://github-readme-activity-graph.vercel.app/graph?username=0xgokkull&bg_color=F4F6FB&color=4A5878&line=1E3A8A&point=D4A017&area=true&hide_border=true&hide_title=true"
            alt="GitHub contribution activity for 0xgokkull"
            loading="lazy"
            className="w-full"
          />
        </a>
      </section>

      {/* Resume / contact */}
      <section id="resume" className="mx-auto max-w-7xl px-4 sm:px-8 py-32">
        <h2 className="font-display font-extrabold leading-[0.95] text-fg text-[clamp(2.5rem,8vw,6.5rem)] max-w-5xl">
          Have something to build?
        </h2>
        <p className="mt-6 max-w-lg text-lg text-muted">My resume has the full picture. The fastest way to reach me is on LinkedIn or X.</p>
        <div className="mt-10 flex flex-wrap items-center gap-4">
          <a href={resumePDF} download className="inline-flex items-center gap-2 rounded-full px-7 py-3.5 font-semibold bg-fg text-white shadow-[0_12px_30px_-12px_rgba(10,26,63,0.55)] transition-all hover:-translate-y-0.5 hover:shadow-[0_14px_34px_-10px_rgba(212,160,23,0.75)] hover:ring-2 hover:ring-gold">
            <Download size={18} /> Download resume
          </a>
          <a href={resumePDF} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-line bg-white/75 backdrop-blur px-6 py-3.5 font-semibold text-fg transition-colors hover:border-fg">
            <FileText size={18} /> Open in browser
          </a>
          <Social />
        </div>
      </section>
    </main>

    <footer className="mx-auto max-w-7xl px-4 sm:px-8 py-8 border-t border-line text-sm text-muted">
      © {new Date().getFullYear()} Gokul Priyan S
    </footer>
  </>
  );
};

export default Home;
