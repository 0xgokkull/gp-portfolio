import { Github, Linkedin, Twitter } from "lucide-react";

// Project images
import blockinsure from "../assets/blockinsure.png";
import devma from "../assets/devma.png";
import mahalakshmi from "../assets/mahalakshmi.png";
import billing from "../assets/billing.png";
import imdb from "../assets/imdb.png";
import shopx from "../assets/shopx.png";
import testimonial from "../assets/testimonial.png";
import trsa from "../assets/trsa.png";
import landingpage from "../assets/landingpage.png";
import web3 from "../assets/web3.png";
import qr from "../assets/qr.png";
import chained from "../assets/chained.png";
import smartwill from "../assets/smartwill.jpeg";
import eduxlite from "../assets/eduxlite.jpeg";
import arcadeblock from "../assets/arcadeblock.jpeg";
import tnkun from "../assets/tnkun.jpeg";
import ipfs from "../assets/pinata-ipfs.jpeg";
import firm from "../assets/firm.png";
import ava from "../assets/ava.png";
import ghostpic from "../assets/ghostpic.png";
import hubive from "../assets/hubive.png";
import vitalis from "../assets/vitalis.jpg";
import spike from "../assets/spike.jpg";
import replifi from "../assets/replifi.jpg";
import brandmymac from "../assets/brandmymac.jpg";
import bigshot from "../assets/bigshot.jpg";
import rhythm from "../assets/rhythm.jpg";
import agentpay from "../assets/agentpay.jpg";
import snipx402 from "../assets/snipx402.jpg";
import suinft from "../assets/suinft.jpg";
import hazri from "../assets/hazri.jpg";
import nila from "../assets/nila.jpg";
import mudiyum from "../assets/mudiyum.jpg";
import redislite from "../assets/redislite.png";
import chainspin from "../assets/chainspin.png";
import lifitrade from "../assets/lifitrade.png";
import jobfitai from "../assets/jobfitai.png";
import mvpgen from "../assets/mvpgen.png";

// Social Links - used in Hero section and Footer
export const socialLinks = [
    {
        icon: Github,
        href: "https://github.com/0xgokkull",
        tooltip: "GitHub Profile",
        hoverColor: "hover:text-white",
        bgHover: "hover:bg-gray-800",
    },
    {
        icon: Linkedin,
        href: "https://www.linkedin.com/in/gokkull-s",
        tooltip: "LinkedIn Profile",
        hoverColor: "hover:text-white",
        bgHover: "hover:bg-blue-900",
    },
    {
        icon: Twitter,
        href: "https://x.com/0xgokkull",
        tooltip: "Twitter Profile",
        hoverColor: "hover:text-white",
        bgHover: "hover:bg-blue-900",
    },
];

// Projects data
export const projects = [
    {
        name: "Mudiyum",
        description: "A new motivational wallpaper every morning, sized for your Mac, Windows PC, iPhone or Android. Visitors vote for the next quote.",
        link: "https://mudiyum.vercel.app/",
        image: mudiyum,
    },
    {
        name: "Nila",
        description: "A reverse-care companion in Tamil, Tanglish and English. Help a friend for five minutes and notice what you would tell yourself.",
        link: "https://nila-moon.vercel.app/",
        image: nila,
    },
    {
        name: "Hazri",
        description: "A voice-only wage passbook for daily-wage workers. Speak your day in Hindi, Marathi or Bhojpuri.",
        link: "https://hazri-passbook.vercel.app/",
        image: hazri,
    },
    {
        name: "Vitalis",
        description: "Turns Fitbit data into one 24-hour view of sleep, heart and movement, with an AI coach.",
        link: "https://vitalis-rhythm.vercel.app/",
        image: vitalis,
    },
    {
        name: "Spike",
        description: "An AI operations desk that triages PayPal refunds and disputes against store policy.",
        link: "https://spike-paypal.vercel.app/",
        image: spike,
    },
    {
        name: "RepliFi",
        description: "A smart contract time machine: IPFS snapshots anchored on Base with self-healing AI agents.",
        link: "https://repli-fi.vercel.app/",
        image: replifi,
    },
    {
        name: "Brand My Mac",
        description: "Sell sticker spots on my MacBook that travel to Devcon and hackathons.",
        link: "https://www.brandmydefmac.shop/",
        image: brandmymac,
    },
    {
        name: "Hubive",
        description: "Hubive Platform",
        link: "https://hubive.in",
        image: hubive,
    },
    {
        name: "Bigshot Agency (Client)",
        description: "Agency site for custom websites, mobile apps, AI automation and marketing.",
        link: "https://bigshotagency.vercel.app/",
        image: bigshot,
    },
    {
        name: "Rhythm",
        description: "DeFi automation on Flow EVM that splits vault funds across savings, bills and spending.",
        link: "https://rhythm-autopilot.vercel.app/",
        image: rhythm,
    },
    {
        name: "AgentPay",
        description: "Agent-native treasury on Polkadot with spending policies, yield routing and NFT receipts.",
        link: "https://a-gentpay.vercel.app/",
        image: agentpay,
    },
    {
        name: "GhostPic",
        description: "A decentralized civic platform for anonymous communication",
        link: "https://metis-ghostpic.vercel.app/",
        image: ghostpic,
    },
    {
        name: ".Ava",
        description: "A programming language built for avalanche chain",
        link: "https://dotava.vercel.app/",
        image: ava,
    },
    {
        name: "snipX402",
        description: "A pay-per-snippet code marketplace on Monad using x402 payments.",
        link: "https://monad-blitz-sooty.vercel.app/",
        image: snipx402,
    },
    {
        name: "Sui Loyalty Card",
        description: "Mint, transfer and burn loyalty card NFTs on the Sui blockchain.",
        link: "https://sui-nft-mauve.vercel.app/",
        image: suinft,
    },
    {
        name: "Redis-lite",
        description: "A Rust key-value database with RESP over TCP, concurrent clients, snapshots and backup/restore.",
        link: "https://github.com/0xgokkull/Redis-lite",
        image: redislite,
    },
    {
        name: "ChainSpin",
        description: "Deploys prototypes to Stellar, Monad and EVM chains in one transaction.",
        link: "https://github.com/0xgokkull/ChainSpin",
        image: chainspin,
    },
    {
        name: "LIFI Trade",
        description: "An AI agent that watches for trading opportunities and runs cross-chain strategies with LI.FI.",
        link: "https://github.com/0xgokkull/LIFI_trade",
        image: lifitrade,
    },
    {
        name: "JobFit AI",
        description: "Scores your resume, finds your skills, suggests fixes and recommends best-fit jobs.",
        link: "https://github.com/0xgokkull/JobFit-AI",
        image: jobfitai,
    },
    {
        name: "MVP Gen",
        description: "Turns an idea into an MVP plan and assigns weekly tasks across your developers.",
        link: "https://github.com/0xgokkull/MVP-gen",
        image: mvpgen,
    },
    {
        name: "FirM (Winner)",
        description: "A decentralized Fir management system with AI agent support",
        link: "https://devfolio.co/projects/aipowered-emergency-response-and-fir-management-3f74",
        image: firm,
    },
    {
        name: "IPFS npm package",
        description: "Published npm package for ipfs hash conversion using pinata",
        link: "https://www.npmjs.com/package/ipfs-pinata-toolkit",
        image: ipfs,
    },
    {
        name: "TNKun (Winner)",
        description: "A decentralized blockchain Auth with AI agent Support.",
        link: "https://github.com/0xgokkull/advaya",
        image: tnkun,
    },
    {
        name: "Arcadeblock (Top 25)",
        description: "A defi learning platform with AI agent Support.",
        link: "https://github.com/0xgokkull/hack-hazards",
        image: arcadeblock,
    },
    {
        name: "EduXlite (Top 75)",
        description: "A defi learning platform with AI agent Support.",
        link: "https://github.com/EmmanuellDev/eduXlite.git",
        image: eduxlite,
    },
    {
        name: "SmartWill",
        description: "A decentralized land registration platform with AI agent Support.",
        link: "https://devfolio.co/projects/smartwill-d041",
        image: smartwill,
    },
    {
        name: "ChainED",
        description: "A decentralized learning platform with AI assistant.",
        link: "https://chain-edu.vercel.app/",
        image: chained,
    },
    {
        name: "BlockInsure",
        description: "A decentralized platform to apply for the insurance.",
        link: "https://github.com/0xgokkull/Blockinsure-V1",
        image: blockinsure,
    },
    {
        name: "DevMa (Winner)",
        description: "A decentalized platform that combines Devfolio and Luma.",
        link: "https://github.com/0xgokkull/devma-v1",
        image: devma,
    },
    {
        name: "ShopX",
        description:
            "A decentralized platform for buying and selling ebooks through onchain.",
        link: "https://github.com/0xgokkull/shopx-app",
        image: shopx,
    },
    {
        name: "TRSA (Client)",
        description:
            "A social platform to organise events and view the skaters around the region.",
        link: "https://github.com/Sunil0881/TRSA.git",
        image: trsa,
    },
    {
        name: "Mahalakshmi (Client)",
        description: "A real-estate side build for my client.",
        link: "https://mahalakshmi.vercel.app/",
        image: mahalakshmi,
    },
    {
        name: "Testimonial",
        description: "A website to get testimonials from my clients.",
        link: "https://github.com/0xgokkull/testimonials-app",
        image: testimonial,
    },
    {
        name: "Imdb-next",
        description: "Cloned version of IMDB using nextjs.",
        link: "https://github.com/0xgokkull/imdb-next",
        image: imdb,
    },
    {
        name: "Wallet-connect",
        description: "A mini project to connect web3 wallet.",
        link: "https://github.com/0xgokkull/wallet-connect",
        image: web3,
    },
    {
        name: "Landing Page (Client)",
        description: "A landing page for musical band for my client.",
        link: "https://sruthisangamam.vercel.app/",
        image: landingpage,
    },
    {
        name: "Qr code",
        description: "Mini project that generates qr code for the given links.",
        link: "https://github.com/0xgokkull/Qr-code",
        image: qr,
    },
    {
        name: "Billing System (Client)",
        description: "A fully functioning billing system for my client.",
        link: "https://github.com/0xgokkull/billing-system-app",
        image: billing,
    },
];
