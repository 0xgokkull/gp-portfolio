import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence, useInView, useReducedMotion } from "framer-motion";

const CODE = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract Portfolio {
    mapping(address => uint256) public kudos;
    event Shipped(string project, uint256 at);

    function ship(string calldata project) external {
        kudos[msg.sender] += 1;
        emit Shipped(project, block.timestamp);
    }
}`;

// Timeline: typed steps cost one tick per char, instant steps one tick, pauses N ticks.
const STEPS = [
    { to: "code", text: CODE },
    { pause: 40 },
    { to: "term", text: "$ npx hardhat compile\n" },
    { pause: 30 },
    { to: "term", text: "✔ Compiled 1 Solidity file\n", instant: true },
    { pause: 25 },
    { to: "term", text: "$ npx hardhat run deploy.js --network sepolia\n" },
    { pause: 35 },
    { to: "term", text: "  Deploying Portfolio…\n", instant: true },
    { pause: 45 },
    { to: "term", text: "✔ Deployed to 0x7c6c…f3b2\n", instant: true },
    { pause: 30 },
    { to: "term", text: "✔ Block #6,214,093 confirmed\n", instant: true, block: true },
    { pause: 180 },
];
const cost = (s) => s.pause ?? (s.instant ? 1 : s.text.length);
const TOTAL = STEPS.reduce((a, s) => a + cost(s), 0);

export const frameAt = (n) => {
    const out = { code: "", term: "", block: false };
    let t = 0;
    for (const s of STEPS) {
        const p = Math.max(0, Math.min(n - t, cost(s)));
        if (s.to && p > 0) out[s.to] += s.instant ? s.text : s.text.slice(0, p);
        if (s.block && p > 0) out.block = true;
        t += cost(s);
    }
    return out;
};

const KEYWORDS = /^(pragma|solidity|contract|mapping|address|uint256|public|event|function|string|calldata|external|emit|return)$/;
const TOKEN = /(\/\/.*$)|("[^"]*"?)|(\b\d[\d.]*\b)|(\b[A-Za-z_]\w*\b)|(\s+)|(.)/g;

const Highlight = ({ line }) => {
    const parts = [];
    line.replace(TOKEN, (m, comment, str, num, word) => {
        let cls = "text-fg";
        if (comment) cls = "text-muted/70 italic";
        else if (str) cls = "text-hot";
        else if (num) cls = "text-hot";
        else if (word && KEYWORDS.test(word)) cls = "text-purple";
        else if (word && /^[A-Z]/.test(word)) cls = "text-[#8fa0ff]";
        else if (word && /^(msg|block)$/.test(word)) cls = "text-pink-300";
        parts.push(<span key={parts.length} className={cls}>{m}</span>);
        return m;
    });
    return parts;
};

const Caret = () => <span className="inline-block w-[0.55em] h-[1.1em] -mb-[0.2em] bg-hot animate-pulse" />;

const DevReel = () => {
    const ref = useRef(null);
    const inView = useInView(ref, { amount: 0.4 });
    const reduce = useReducedMotion();
    const [n, setN] = useState(0);

    useEffect(() => {
        if (!inView || reduce) return;
        const id = setInterval(() => setN((v) => (v + 1) % TOTAL), 24);
        return () => clearInterval(id);
    }, [inView, reduce]);

    const f = useMemo(() => frameAt(reduce ? TOTAL - 1 : n), [n, reduce]);
    const codeLines = f.code.split("\n");
    const typingTerm = f.code.length === CODE.length;

    return (
        <div ref={ref} className="grid gap-5 lg:grid-cols-[1fr_260px]">
            {/* Editor + terminal */}
            <div className="overflow-hidden rounded-2xl border border-line bg-[#07071a] shadow-[0_40px_80px_-30px_rgba(91,108,255,0.6)]">
                <div className="flex items-center gap-2 border-b border-line px-4 py-3">
                    <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
                    <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
                    <span className="h-3 w-3 rounded-full bg-[#28c840]" />
                    <span className="ml-4 rounded-md bg-panel px-3 py-1 text-xs text-fg">Portfolio.sol</span>
                    <span className="px-3 py-1 text-xs text-muted">deploy.js</span>
                </div>
                <pre className="h-[300px] overflow-hidden p-5 font-mono text-[12px] sm:text-[13.5px] leading-[1.7]" aria-label="Solidity contract being typed">
                    {codeLines.map((line, i) => (
                        <div key={i} className="flex">
                            <span className="w-8 shrink-0 select-none text-right pr-4 text-muted/40">{i + 1}</span>
                            <code className="whitespace-pre"><Highlight line={line} />{i === codeLines.length - 1 && !typingTerm && <Caret />}</code>
                        </div>
                    ))}
                </pre>
                <div className="border-t border-line bg-black/30">
                    <div className="px-5 pt-3 text-xs text-muted">Terminal</div>
                    <pre className="h-[150px] overflow-hidden px-5 py-3 font-mono text-[12px] sm:text-[13px] leading-[1.8]">
                        {f.term.split("\n").map((line, i, all) => (
                            <div key={i} className={line.startsWith("✔") ? "text-[#7ee7c7]" : line.startsWith("$") ? "text-fg" : "text-muted"}>
                                {line}{i === all.length - 1 && typingTerm && <Caret />}
                            </div>
                        ))}
                    </pre>
                </div>
            </div>

            {/* Mini chain: the deployed tx lands as a new block */}
            <div className="flex flex-row lg:flex-col justify-end gap-3 rounded-2xl border border-line bg-panel p-5 overflow-hidden">
                <div className="hidden lg:block mb-auto text-sm text-muted">Sepolia testnet</div>
                {[6214090, 6214091, 6214092].map((b) => (
                    <div key={b} className="flex-1 lg:flex-none rounded-xl border border-line bg-ink/60 px-4 py-3">
                        <div className="text-xs text-muted">Block</div>
                        <div className="font-mono text-sm text-fg">#{b.toLocaleString()}</div>
                    </div>
                ))}
                <AnimatePresence>
                    {f.block && (
                        <motion.div
                            key="new"
                            initial={{ opacity: 0, y: -60, scale: 0.8, rotate: -6 }}
                            animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            transition={{ type: "spring", stiffness: 300, damping: 18 }}
                            className="flex-1 lg:flex-none rounded-xl bg-brand px-4 py-3 text-white shadow-[0_0_40px_-5px_rgba(255,79,184,0.7)]"
                        >
                            <div className="text-xs font-semibold">Your contract</div>
                            <div className="font-mono text-sm font-bold">#6,214,093</div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};

export default DevReel;
