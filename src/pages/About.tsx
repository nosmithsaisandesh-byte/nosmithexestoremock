import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Briefcase,
  Calendar,
  Code2,
  Cpu,
  Film,
  Globe,
  Mail,
  MapPin,
  Share2,
  Shield,
  Terminal,
  Video,
} from 'lucide-react';
import { CreatorScrollSection } from '../components/CreatorScrollSection';
import { GlitchDisplayText } from '../components/GlitchDisplayText';

const CREATOR_LINKS = [
  {
    label: 'NOSMITH.EXE PORTFOLIO',
    sub: 'nosmith-exe.vercel.app',
    href: 'https://nosmith-exe.vercel.app/',
    icon: Globe,
  },
  {
    label: 'LOC-IN / GEOSCOUT APP',
    sub: 'loc-in-nosmith.vercel.app',
    href: 'https://loc-in-nosmith.vercel.app',
    icon: Code2,
  },
  {
    label: 'GEOSCOUT REPOSITORY',
    sub: 'github.com/nosmithsaisandesh-byte/geoscout',
    href: 'https://github.com/nosmithsaisandesh-byte/geoscout',
    icon: Terminal,
  },
  {
    label: 'GITHUB PROFILE',
    sub: 'github.com/nosmithsaisandesh-byte',
    href: 'https://github.com/nosmithsaisandesh-byte',
    icon: Terminal,
  },
  {
    label: 'YOUTUBE // @Nosmithexe',
    sub: 'Motion & Visual Edits Archive',
    href: 'https://www.youtube.com/@Nosmithexe',
    icon: Video,
  },
  {
    label: 'INSTAGRAM // @nosmith.exe',
    sub: 'Visuals, Edits & Streetwear',
    href: 'https://www.instagram.com/nosmith.exe/',
    icon: Share2,
  },
  {
    label: 'LINKEDIN',
    sub: 'in/nosmith-sai-sandesh',
    href: 'https://www.linkedin.com/in/nosmith-sai-sandesh-1930412b2/',
    icon: Briefcase,
  },
];

export const About: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#080808] pt-16 pb-20 text-[#F2F0ED]">
      {/* Scroll-Scrubbed Nocturnal Creator Cinema */}
      <CreatorScrollSection mode="creator" />

      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-16 space-y-20">
        {/* Creator Profile & Philosophy */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center border-b border-[#1d1d24] pb-16">
          <motion.div
            initial={{ opacity: 0, y: 20, filter: 'blur(6px)' }}
            whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-6 space-y-6"
          >
            <p className="font-mono text-[10px] tracking-[0.28em] text-[#8D2338]">
              ABOUT NOSMITH SAI SANDESH // NOSMITH.EXE
            </p>
            <GlitchDisplayText
              text="NOSMITH SAI SANDESH"
              as="h1"
              delayIndex={0}
              className="font-syne text-4xl sm:text-5xl lg:text-6xl uppercase tracking-tight leading-[0.95]"
            />
            <p className="font-serif-editorial text-xl text-[#D5C9BA]">
              CREATOR // NOSMITH SAI SANDESH · HYDERABAD
            </p>
            <div className="space-y-4 font-sans-body text-base leading-relaxed text-[#B8B8B8]">
              <p>
                Beyond independent underground streetwear, Nosmith builds high-integrity full-stack
                operational platforms and real-time field architectures.
              </p>
              <p>
                NOSMITH.EXE pairs brutalist 520GSM streetwear tailoring with synchronous digital
                systems like Loc-in / GeoScout, built in Hyderabad.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href="https://nosmith-exe.vercel.app/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 bg-[#8D2338] px-6 py-3.5 font-mono text-xs font-bold tracking-[0.2em] text-[#F2F0ED] hover:bg-[#390D19] transition-colors"
              >
                VISIT PORTFOLIO <ArrowUpRight className="h-4 w-4" />
              </a>
              <Link
                to="/shop"
                className="border border-[#2d2d37] bg-[#0c0c10] px-6 py-3.5 font-mono text-xs tracking-[0.2em] text-[#F2F0ED] hover:border-[#8D2338]"
              >
                EXPLORE DROP_001
              </Link>
              <Link
                to="/booking"
                className="inline-flex items-center gap-2 border border-[#2d2d37] bg-[#0c0c10] px-6 py-3.5 font-mono text-xs tracking-[0.2em] text-[#D5C9BA] hover:border-[#8D2338]"
              >
                <Calendar className="h-4 w-4 text-[#8D2338]" />
                BOOK SESSION
              </Link>
            </div>
          </motion.div>

          <div className="lg:col-span-6 overflow-hidden border border-[#23232b]">
            <img
              src="/assets/campaign/lookbook-duo-front.jpg"
              alt="NOSMITH.EXE Industrial Corridor Editorial"
              className="w-full object-cover"
            />
          </div>
        </section>

        {/* Loc-in / GeoScout Architecture & Creative Engineering */}
        <section className="space-y-8 border-b border-[#1d1d24] pb-16">
          <div>
            <p className="font-mono text-[10px] tracking-[0.28em] text-[#8D2338]">
              NOSMITH.EXE // SYSTEM ARCHITECT · LOC-IN / GEOSCOUT
            </p>
            <GlitchDisplayText
              text="WHAT NOSMITH BUILT"
              as="h2"
              delayIndex={1}
              className="mt-2 font-syne text-3xl sm:text-4xl uppercase"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="border border-[#212129] bg-[#0c0c10] p-6 space-y-3">
              <div className="flex items-center gap-2 font-mono text-xs text-[#8D2338]">
                <Cpu className="h-4 w-4" />
                <span>[01 // THE PROBLEM · LOC-IN / GEOSCOUT]</span>
              </div>
              <GlitchDisplayText
                text="01. THE PROBLEM"
                as="h3"
                delayIndex={2}
                className="font-garment text-xl uppercase"
              />
              <p className="font-sans-body text-xs leading-relaxed text-[#B8B8B8]">
                A financial loan consultancy relied on fragmented, paper-heavy field operations across
                decentralized representatives. Lead data was delayed, difficult to audit, and prone
                to costly submission redundancies.
              </p>
            </div>

            <div className="border border-[#212129] bg-[#0c0c10] p-6 space-y-3">
              <div className="flex items-center gap-2 font-mono text-xs text-[#D5C9BA]">
                <Shield className="h-4 w-4" />
                <span>[02 // PIPELINE · END-TO-END]</span>
              </div>
              <GlitchDisplayText
                text="02. END-TO-END WORKFLOW ARCHITECTURE"
                as="h3"
                delayIndex={3}
                className="font-garment text-xl uppercase"
              />
              <p className="font-sans-body text-xs leading-relaxed text-[#B8B8B8]">
                Designed and built an integrated digital pipeline: mobile field scouts capture
                applicant data with verified geo-coordinates, feeding directly into a role-gated
                distributor Requests workspace for instant verification and automated underwriting
                triage.
              </p>
            </div>

            <div className="border border-[#212129] bg-[#0c0c10] p-6 space-y-3">
              <div className="flex items-center gap-2 font-mono text-xs text-[#B8B8B8]">
                <Film className="h-4 w-4 text-[#8D2338]" />
                <span>[03 // DELIVERABLE · GEOSCOUT]</span>
              </div>
              <GlitchDisplayText
                text="03. WHAT NOSMITH BUILT"
                as="h3"
                delayIndex={4}
                className="font-garment text-xl uppercase"
              />
              <p className="font-sans-body text-xs leading-relaxed text-[#B8B8B8]">
                Full-stack responsive interface, real-time distributor verification queue, geo-tagged
                intake validation, and audit logging to replace manual paperwork runs with
                synchronous digital records.
              </p>
            </div>
          </div>

          {/* All Extracted Links from nosmith-exe.vercel.app */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
            {CREATOR_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-center justify-between border border-[#24242d] bg-[#0c0c10] p-4 hover:border-[#8D2338] transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon className="h-4 w-4 text-[#8D2338] shrink-0" />
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] font-bold tracking-[0.14em] text-[#F2F0ED] truncate group-hover:text-[#8D2338]">
                        {item.label}
                      </p>
                      <p className="font-mono text-[9px] text-[#77777D] truncate">{item.sub}</p>
                    </div>
                  </div>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#77777D] group-hover:text-[#8D2338] shrink-0" />
                </a>
              );
            })}
          </div>
        </section>

        {/* Contact / Privacy / Terms */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div id="contact" className="border border-[#1f1f27] bg-[#0c0c10] p-6 space-y-3">
            <div className="flex items-center gap-2 font-mono text-xs text-[#8D2338]">
              <MapPin className="h-4 w-4" />
              <span>CONTACT // STUDIO</span>
            </div>
            <p className="font-sans-body text-xs leading-relaxed text-[#B8B8B8]">
              Hyderabad &amp; Mumbai Studio Showcase. Portfolio &amp; inquiries via
              nosmith-exe.vercel.app · studio@nosmith.demo
            </p>
            <p className="inline-flex items-center gap-1.5 font-mono text-[10px] text-[#77777D]">
              <Mail className="h-3.5 w-3.5" /> SIMULATED STOREFRONT INBOX
            </p>
          </div>

          <div id="privacy" className="border border-[#1f1f27] bg-[#0c0c10] p-6 space-y-3">
            <div className="flex items-center gap-2 font-mono text-xs text-[#D5C9BA]">
              <Shield className="h-4 w-4" />
              <span>PRIVACY (DEMO)</span>
            </div>
            <p className="font-sans-body text-xs leading-relaxed text-[#B8B8B8]">
              This storefront is a fictional portfolio prototype. Cart items, mock orders, mock
              bookings, and inventory edits are persisted strictly inside your browser&apos;s
              LocalStorage and never leave your device.
            </p>
          </div>

          <div id="terms" className="border border-[#1f1f27] bg-[#0c0c10] p-6 space-y-3">
            <div className="flex items-center gap-2 font-mono text-xs text-[#B8B8B8]">
              <span>TERMS OF SIMULATION</span>
            </div>
            <p className="font-sans-body text-xs leading-relaxed text-[#B8B8B8]">
              All INR prices, GST calculations, invoices, SKUs, and studio appointments are mock
              demonstration records. No real financial transaction or physical shipment is created.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
};
