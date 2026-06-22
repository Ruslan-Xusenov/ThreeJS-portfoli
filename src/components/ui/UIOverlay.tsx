"use client";

import { useStore } from "@/store/useStore";
import './ui.css';
import HandTracker from "../cv/HandTracker";
import TerminalFallback from "../fallback/TerminalFallback";
import MobileGyro from "../fallback/MobileGyro";
import { Monitor, Server, Wrench, Send, Phone, GitBranch, Globe, ExternalLink, Code2, Database, Rocket } from "lucide-react";

function HeroSection() {
  return (
    <div className="section-content">
      <h1 className="hero-title">FULL-STACK<br/>DEVELOPER.</h1>
      <p className="hero-subtitle">Interactive 3D Portfolio. Navigate using Hand Gestures (Camera), Voice Commands, or Terminal.</p>
    </div>
  );
}

function AboutSection() {
  return (
    <div className="glass-panel" style={{ maxWidth: '850px' }}>
      <h2 className="section-title"><span>01.</span> ABOUT ME</h2>
      <p style={{ fontSize: '1.25rem', color: 'var(--text-secondary)', lineHeight: 1.8 }}>
        Men <strong style={{color: 'var(--neon-cyan)', textShadow: '0 0 10px rgba(0,229,255,0.4)'}}>Ruslan Xusenov</strong>, Full-Stack dasturchiman. 
        Zamonaviy veb-texnologiyalar yordamida tezkor, xavfsiz va chiroyli platformalar yaratishga qiziqaman. 
        Bunday interaktiv 3D tajribalar orqali o'z ko'nikmalarimni namoyish qilishni yoqtiraman. 
        <br/><br/>
        Maqsadim faqatgina kod yozish emas, balki foydalanuvchilar sevib ishlatadigan innovatsion raqamli maxsulotlar yaratish.
      </p>
    </div>
  );
}

function SkillsSection() {
  const frontend = ["JavaScript", "TypeScript", "React", "Next.js", "Three.js", "TailwindCSS"];
  const backend = ["Node.js", "Express", "Python", "PostgreSQL", "MongoDB"];
  const tools = ["Docker", "Git", "Figma", "Linux"];
  
  return (
    <div className="glass-panel" style={{ maxWidth: '950px' }}>
      <h2 className="section-title"><span>02.</span> TECH SKILLS</h2>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '2rem' }}>
        <div className="skill-category">
          <h3><Monitor size={20} /> Frontend</h3>
          <div className="skills-grid">
            {frontend.map(s => <div key={s} className="skill-tag">{s}</div>)}
          </div>
        </div>

        <div className="skill-category">
          <h3><Server size={20} /> Backend</h3>
          <div className="skills-grid">
            {backend.map(s => <div key={s} className="skill-tag">{s}</div>)}
          </div>
        </div>

        <div className="skill-category">
          <h3><Wrench size={20} /> Tools</h3>
          <div className="skills-grid">
            {tools.map(s => <div key={s} className="skill-tag">{s}</div>)}
          </div>
        </div>
      </div>
    </div>
  );
}

function ProjectsSection() {
  const projects = [
    { name: "edushare.uz", desc: "Zamonaviy ta'lim platformasi. Onlayn kurslar, video darslar va reyting tizimini o'z ichiga oladi.", icon: <Globe size={40} color="rgba(0, 229, 255, 0.6)" /> },
    { name: "kafe-omborxona", desc: "Kafening ichki omborxona va boshqaruv tizimi. Tovar aylanmasi va statistikani real vaqtda yuritadi.", icon: <Database size={40} color="rgba(123, 44, 191, 0.6)" /> },
    { name: "piyolamarket.uz", desc: "Premium atir do'koni uchun e-commerce platformasi. To'lov tizimlari bilan integratsiya qilingan.", icon: <Rocket size={40} color="rgba(255, 0, 127, 0.6)" /> },
    { name: "nextmarket.uz", desc: "Navoiy viloyatidagi oziq-ovqat va ro'zg'or buyumlari qulay xarid qilish uchun onlayn magazin.", icon: <Code2 size={40} color="rgba(0, 229, 255, 0.6)" /> }
  ];
  return (
    <div className="glass-panel" style={{ maxWidth: '1200px', width: '100%' }}>
      <h2 className="section-title"><span>03.</span> FEATURED PROJECTS</h2>
      <div className="projects-grid">
        {projects.map(p => (
          <a href={`https://${p.name}`} target="_blank" rel="noreferrer" key={p.name} className="project-card">
            <div className="project-media">
              {p.icon}
            </div>
            <div className="project-header">
              <div className="project-name">{p.name}</div>
              <ExternalLink size={20} color="var(--neon-cyan)" />
            </div>
            <div className="project-desc">{p.desc}</div>
            <div className="project-footer">
              VIEW PROJECT
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}

function ContactSection() {
  return (
    <div className="glass-panel" style={{ maxWidth: '1000px' }}>
      <h2 className="section-title"><span>04.</span> INITIATE CONTACT</h2>
      <div className="contact-links">
        <a href="https://t.me/Ruslan_Xusenov" target="_blank" rel="noreferrer" className="contact-btn">
          <span className="contact-label"><Send size={24} /> Telegram</span>
          <span className="value">@Ruslan_Xusenov</span>
        </a>
        <a href="tel:+998886288822" className="contact-btn">
          <span className="contact-label"><Phone size={24} /> Ovozli aloqa</span>
          <span className="value">+998 88 628 88 22</span>
        </a>
        <a href="https://github.com/Ruslan-Xusenov" target="_blank" rel="noreferrer" className="contact-btn">
          <span className="contact-label"><GitBranch size={24} /> GitHub Repos</span>
          <span className="value">github.com/Ruslan-Xusenov</span>
        </a>
      </div>
    </div>
  );
}

const SECTIONS = [
  <HeroSection key="0" />,
  <AboutSection key="1" />,
  <SkillsSection key="2" />,
  <ProjectsSection key="3" />,
  <ContactSection key="4" />
];

export default function UIOverlay() {
  const targetProgress = useStore((state) => state.targetProgress);
  const activeIndex = Math.round(targetProgress);

  return (
    <div className="ui-container">
      <header className="header">
        <div className="logo">&lt;RX /&gt;</div>
        <div className="status">SYSTEM ONLINE</div>
      </header>

      <div className="content">
        {SECTIONS.map((SectionComponent, idx) => {
          const isActive = idx === activeIndex;
          const offset = idx - targetProgress;
          return (
            <div 
              key={idx} 
              className="section-wrapper"
              style={{
                transform: `translateY(-50%) translateY(${offset * 200}px) scale(${1 - Math.abs(offset) * 0.1})`,
                opacity: 1 - Math.abs(offset) * 1.5,
                pointerEvents: isActive ? 'auto' : 'none',
                transition: 'opacity 0.3s ease-out, transform 0.3s ease-out',
                zIndex: isActive ? 10 : 1
              }}
            >
              {SectionComponent}
            </div>
          );
        })}
      </div>
      
      <HandTracker />
      <TerminalFallback />
      <MobileGyro />
    </div>
  );
}
