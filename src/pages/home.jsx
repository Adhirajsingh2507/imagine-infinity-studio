// Imagine Infinity — home page (one continuous scroll: intro → split → Digital Marketing / Tech roads → forms).
// Ported from the approved design prototype. Every scene is driven by the scroll position (state.top) of the
// page's own scroller; styles are computed in renderVals() and applied as inline styles.
import React from "react";
import "./home.css";
import { logEnquiry } from "../lib/sheet.js";

const MODE = {
  laptop: { BIG: 120, EYE: 13, FH: 900, FPAD: 96, FSIDE: 96, FT: 72, HINT: "HOVER A SIDE · EXPLORE, SCROLL OR PRESS ENTER", LBL: 14, CHTOP: 32, CHFS: 11, LEAD: 24, NUM: 64, PAD: 32, PHBIG: 120, PH: 54, SUB: 21, TFH: 2600 },
  phone: { BIG: 56, EYE: 12, FH: 1180, FPAD: 88, FSIDE: 24, FT: 40, HINT: "TAP EXPLORE OR SCROLL", LBL: 13, CHTOP: 72, CHFS: 12, LEAD: 19, NUM: 44, PAD: 20, PHBIG: 52, PH: 34, SUB: 17, TFH: 3400 },
};
function modeConstants(phone, W, H) {
  return Object.assign({ W, H, SEQ: 5 * H, PHONE: phone, TITLE: "Imagine Infinity" }, phone ? MODE.phone : MODE.laptop);
}

// "a:b;c:d" → React style object (cached; the same strings repeat every frame).
const cssCache = new Map();
function css(str) {
  if (!str) return undefined;
  let o = cssCache.get(str);
  if (o) return o;
  o = {};
  let depth = 0, start = 0;
  const decls = [];
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (ch === "(") depth++;
    else if (ch === ")") depth--;
    else if (ch === ";" && depth === 0) { decls.push(str.slice(start, i)); start = i + 1; }
  }
  decls.push(str.slice(start));
  for (const d of decls) {
    const i = d.indexOf(":");
    if (i < 0) continue;
    const k = d.slice(0, i).trim(), val = d.slice(i + 1).trim();
    if (!k) continue;
    const key = k.startsWith("--") ? k : k.replace(/^-(webkit|moz|ms)-/, (m, p) => p.charAt(0).toUpperCase() + p.slice(1) + "-").replace(/-([a-z])/g, (m, c) => c.toUpperCase());
    o[key] = val;
  }
  if (cssCache.size > 20000) cssCache.clear();
  cssCache.set(str, o);
  return o;
}

class HomeLogic extends React.Component {
  constructor(p) {
    super(p);
    this.state = { top: 0 };
    this.raf = 0; this.pending = 0; this.o = null;
    this.measure0();
    this.setEl = (el) => {
      if (this.el && this.el !== el && this.onWheelNative) this.el.removeEventListener('wheel', this.onWheelNative);
      this.el = el;
      if (el && this.onWheelNative) el.addEventListener('wheel', this.onWheelNative, { passive: false });
      if (el) el.addEventListener('touchstart', () => { if (this.tgRaf) { this.stopTimed(); this.navTo = null; } }, { passive: true });
    };
    this.cur = 0; this.target = 0; this.glide = 0;
    this.reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.step = () => {
      const el = this.el; if (!el) { this.glide = 0; return; }
      const d = this.target - this.cur;
      this.cur = Math.abs(d) < 0.4 ? this.target : this.cur + d * 0.12;
      el.scrollTop = this.cur;
      this.glide = this.cur === this.target ? 0 : requestAnimationFrame(this.step);
    };
    this.state.cov = 0; this.covTimers = [];
    this.jumpToForm = () => {
      if (this.state.cov) return;
      const go0 = this.goToForm;
      if (this.reduce) { go0(); return; }
      this.covTimers.forEach(clearTimeout);
      this.setState({ cov: 1, covDark: !this.hdrDarkNow });
      this.covTimers = [
        setTimeout(() => { go0(); }, 600),
        setTimeout(() => { this.setState({ cov: 2 }); }, 660),
        setTimeout(() => { this.setState({ cov: 0 }); }, 1420)
      ];
    };
    this.goToForm = () => {
      // Straight to the form: no glide through the sections in between.
      const go = () => {
        const el = this.el; if (!el) return;
        if (this.glide) { cancelAnimationFrame(this.glide); this.glide = 0; }
        const y = this.state.pick === 'tech' ? this.techFormY() : this.dmFormY();
        el.scrollTop = y; this.cur = this.target = y;
        this.setState({ top: y });
      };
      go();
    };
    this.glideTo = (y) => {
      const el = this.el; if (!el) return;
      const max = el.scrollHeight - el.clientHeight;
      this.target = Math.max(0, Math.min(max, y));
      if (this.reduce) { el.scrollTop = this.target; this.cur = this.target; return; }
      if (!this.glide) { this.cur = el.scrollTop; this.glide = requestAnimationFrame(this.step); }
    };

    // Guided scroll: Enter / Space go to the next stop, Shift+Space to the previous one.
    this.STOPS = {
      intro: [1.6, 3.4, 5.6],
      dm: [10.6, 14.08, 17.0, 18.0, 20.3, 22.8, 24.3, 26.0, 27.0, 28.0, 29.0],
      tech: [10.7, 12.4, 13.9, 18.2, 20.3, 21.8, 23.0, 24.4, 25.5, 28.87, 32.27, 35.89, 37.55]
    };
    this.stopList = () => {
      const H = this.H, el = this.el;
      const max = el ? el.scrollHeight - el.clientHeight : 1e9;
      const road = this.STOPS[this.state.pick === 'tech' ? 'tech' : 'dm'];
      const list = this.STOPS.intro.concat(road).map((v) => Math.min(max, v * H));
      const fh = el && Array.prototype.filter.call(el.querySelectorAll('[data-stop="form"]'), (n) => n.offsetParent !== null)[0];
      const abs = (n) => { let v = 0; while (n) { v += n.offsetTop; n = n.offsetParent; } return v; };
      if (fh) { const y = abs(fh) - abs(el) - (this.phone ? 96 : 120); list[list.length - 1] = Math.max(list[list.length - 2] + H * 0.5, Math.min(max, y)); }
      return list.concat([max]);
    };
    this.tgRaf = 0;
    this.speedAt = (y) => ((this.state.pick || 'dm') === 'dm' && y >= 17.5 * this.H && y < this.dmFormY() - 0.5 * this.H ? 0.5 : 1);
    this.dmPi = (i) => (i === 0 ? 18 : i === 1 ? 19.1 : i === 2 ? 22 : i === 3 ? 24 : 22 + i) * this.H;
    this.dmFormY = () => this.dmPi(7);
    this.techFormY = () => 37.199999999999996 * this.H;
    this.stopTimed = () => { if (this.tgRaf) { cancelAnimationFrame(this.tgRaf); this.tgRaf = 0; } };
    this.glideTimed = (y, speed) => {
      const el = this.el; if (!el) return;
      const max = el.scrollHeight - el.clientHeight;
      const to = Math.max(0, Math.min(max, y));
      if (this.glide) { cancelAnimationFrame(this.glide); this.glide = 0; }
      this.stopTimed();
      const from = el.scrollTop;
      if (this.reduce || Math.abs(to - from) < 2) { el.scrollTop = to; this.cur = this.target = to; return; }
      const dist = Math.abs(to - from) / this.H;
      const dur = Math.max(900, Math.min(3200, 700 + 450 * dist)) / (speed || 1);
      const t0 = performance.now();
      this.navTo = to;
      const tick = (now) => {
        const t = Math.min(1, (now - t0) / dur);
        const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        el.scrollTop = from + (to - from) * e;
        this.cur = this.target = el.scrollTop;
        this.tgRaf = t < 1 ? requestAnimationFrame(tick) : 0;
        if (t >= 1) this.navTo = null;
      };
      this.tgRaf = requestAnimationFrame(tick);
    };
    this.goRoad = (side) => {
      this.setState({ pick: side, hover: side });
      this.navPick = side;
      const H = this.H;
      setTimeout(() => this.glideTimed((side === 'tech' ? this.STOPS.tech[0] : this.STOPS.dm[0]) * H, 0.5), 0);
    };
    this.exploreA = () => this.goRoad('dm');
    this.exploreB = () => this.goRoad('tech');
    this.onKey = (e) => {
      if (e.key !== 'Enter' && e.key !== ' ' && e.key !== 'Spacebar') return;
      if (e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
      const t = e.target, tag = t && t.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON' || tag === 'A' || (t && t.isContentEditable)) return;
      const el = this.el; if (!el) return;
      e.preventDefault();
      if (e.repeat) return;
      const H = this.H;
      const at = this.navTo != null ? this.navTo : el.scrollTop;
      const back = e.key !== 'Enter' && e.shiftKey;
      // At the split screen, Enter takes the highlighted side (Digital Marketing if none).
      if (!back && at >= 5.3 * H && at < 7.4 * H) { this.goRoad(this.state.hover || this.state.pick || 'dm'); return; }
      const list = this.stopList();
      let y;
      if (back) { const prev = list.filter((v) => v < at - 0.05 * H); y = prev.length ? prev[prev.length - 1] : 0; }
      else { const nx = list.filter((v) => v > at + 0.05 * H); if (!nx.length) return; y = nx[0]; }
      // VISIBILITY -> results -> ROI packs several changes into each press, so it glides slower.
      const vis = (this.state.pick || 'dm') === 'dm' && Math.min(at, y) > 10 * H && Math.max(at, y) < 17.1 * H;
      this.glideTimed(y, this.speedAt(at) < 1 || this.speedAt(y) < 1 ? 0.5 : vis ? 0.55 : 1);
    };
    this.onWheelNative = (e) => {
      if (e.ctrlKey || this.reduce) return;
      if (this.tgRaf) { this.stopTimed(); this.navTo = null; this.cur = this.target = this.el.scrollTop; }
      const t = e.target;
      if (t && t.tagName === 'TEXTAREA' && t.scrollHeight > t.clientHeight) return;
      e.preventDefault();
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? this.H : 1;
      const base = this.glide ? this.target : this.el.scrollTop;
      this.glideTo(base + e.deltaY * unit * this.speedAt(base));
    };
    this.setStage = (el) => { this.stage = el; };
    this.setO = (el) => { this.oEl = el; };
    this.noRef = () => {};
    // ---- Smart Tech form: question bank. kind: single | multi | text | long | files. req = required.
    const BUDGET_WEB = { id: 'budget', kind: 'single', req: 1, label: 'Budget *', help: 'Our websites start at ₹4,999. A rough range is fine.', opts: ['₹5K–₹10K', '₹10K–₹20K', '₹20K–₹30K', '₹30K+', 'Not sure yet'] };
    const BUDGET_AI = { id: 'budget', kind: 'single', req: 1, label: 'Budget *', opts: ['Under ₹10K', '₹10K–₹25K', '₹25K–₹50K', '₹50K+', 'Not sure yet'] };
    const TIMELINE = { id: 'timeline', kind: 'single', label: 'When do you need it?', opts: ['As soon as possible', 'Within a month', '1–3 months', 'Just exploring'] };
    const FILES = (label, help) => ({ id: 'files', kind: 'files', label, help: help || 'Up to 10 files, 10 MB each. JPG, PNG, WEBP or PDF.' });
    const WEB = [
      { id: 'kind', kind: 'single', req: 1, cards: 1, label: 'What kind of website? *', help: 'Pick the one closest to what you have in mind.', opts: [
        ['Simple business website', 'A few pages about you, your services and how to reach you.'],
        ['Website you can update yourself', 'Add offers, news, listings or blog posts without calling us.'],
        ['Product catalogue', 'Your products with photos and an enquiry button. No online payment.'],
        ['Online store', 'Customers browse, add to cart and pay online.'],
        ['Online store + customer management', 'A store plus a CRM to track customers, orders and leads.'],
        ['3D / cinematic website', 'Moving 3D scenes, video and sound for a wow first impression.'],
        ['Not sure, help me choose', "Tell us about your business and we'll suggest the right one."]] },
      { id: 'items', kind: 'single', label: 'Roughly how many products?', showIf: (a) => ['Product catalogue', 'Online store', 'Online store + customer management'].indexOf(a.kind) >= 0, opts: ['Up to 20', '20–100', '100–500', '500+'] },
      { id: 'pages', kind: 'multi', req: 1, label: 'Which pages do you need? *', help: 'A page is one screen of your website. Pick all that apply; you can change this later.', opts: ['Home', 'About us', 'Services', 'Products', 'Gallery', 'Reviews', 'Blog / News', 'Booking', 'FAQ', 'Contact'] },
      { id: 'features', kind: 'multi', label: 'Anything special it should do?', help: 'Pick any that would help your customers.', opts: ['WhatsApp chat button', 'Enquiry form', 'Online payments', 'Appointment booking', 'Google Maps location', 'Instagram / social links', 'More than one language', 'Customer login', 'Email newsletter'] },
      { id: 'goal', kind: 'multi', req: 1, label: 'What should visitors do on your website? *', help: 'This is the main job of your website.', opts: ['Call or WhatsApp me', 'Fill an enquiry form', 'Buy online', 'Book an appointment', 'Visit my shop', 'See my work'] },
      { id: 'about', kind: 'long', req: 1, min: 15, max: 500, label: 'What does your business do? *', help: "In a few lines, the way you'd explain it to a new customer.", ph: 'e.g. We make handmade jewellery for weddings in Kolkata.' },
      { id: 'customers', kind: 'long', max: 300, label: 'Who are your customers?', ph: 'e.g. Brides and families, ages 25–50, mostly in West Bengal.' },
      { id: 'style', kind: 'multi', label: 'How should it look and feel?', opts: ['Minimal & clean', 'Bold & colourful', 'Luxury & elegant', 'Fun & playful', 'Corporate & trustworthy', 'Futuristic / 3D'] },
      { id: 'colours', kind: 'text', max: 80, label: 'Brand colours, if you have them', ph: 'e.g. maroon and gold' },
      { id: 'refs', kind: 'long', max: 500, label: 'Websites you like', help: 'Paste up to 3 links and say what you like about each: the colours, the layout, the feel.', ph: 'e.g. apple.com: clean, lots of big photos' },
      { id: 'logo', kind: 'single', label: 'Do you have a logo?', opts: ['Yes, I have one', 'No, I need one'] },
      { id: 'photos', kind: 'single', label: 'Photos for the website?', opts: ['I have my own photos', 'I need a photo / video shoot', 'Use good stock photos'] },
      { id: 'text', kind: 'single', label: 'Who writes the words on the website?', opts: ["I'll send the text", 'Please write it for me'] },
      FILES('Your logo, photos and documents'),
      { id: 'domain', kind: 'single', label: 'Do you own a website address?', help: 'A website address (domain) looks like yourbusiness.com.', opts: ['Yes, I have one', 'No, help me get one', 'Not sure'] },
      { id: 'current', kind: 'text', url: 1, max: 200, label: 'Current website, if you have one', ph: 'yourbusiness.com' }
    ];
    const SEO = [
      { id: 'seoGoals', kind: 'multi', req: 1, label: 'What do you want from SEO? *', help: 'SEO means helping people find you when they search online.', opts: ['Show up higher on Google', 'Show up on Google Maps', 'Appear in AI answers (ChatGPT, Gemini)', 'Get more calls and enquiries', 'Fix a slow or broken website', 'Not sure'] },
      { id: 'area', kind: 'single', req: 1, label: 'Where are your customers? *', opts: ['My city / local area', 'All of India', 'Other countries too'] },
      { id: 'city', kind: 'text', max: 60, label: 'Your city or area', showIf: (a) => a.area === 'My city / local area', ph: 'e.g. Salt Lake, Kolkata' },
      { id: 'keywords', kind: 'long', req: 1, min: 5, max: 300, label: 'What should people find you for? *', help: 'Write what customers type into Google when looking for someone like you.', ph: 'e.g. bridal jewellery Kolkata, gold necklace designs' },
      { id: 'gbp', kind: 'single', label: 'Do you have a Google Business Profile?', help: 'The listing that shows your shop on Google Maps with reviews and timings.', opts: ['Yes', 'No', 'Not sure what this is'] },
      { id: 'rivals', kind: 'long', max: 300, label: 'Competitors you want to beat', help: 'Names or website links, if you know them.' }
    ];
    const SEO_ONLY = [{ id: 'site', kind: 'text', req: 1, url: 1, max: 200, label: 'Your website link *', ph: 'yourbusiness.com' }].concat(SEO).concat([
      { id: 'budget', kind: 'single', req: 1, label: 'Monthly budget *', help: 'SEO is ongoing work, so it is priced per month.', opts: ['Under ₹5K / month', '₹5K–₹15K / month', '₹15K+ / month', 'Not sure yet'] }, TIMELINE]);
    const AI = [
      { id: 'aiTasks', kind: 'multi', req: 1, label: 'What should your AI agent do? *', help: 'An AI agent is a smart assistant that chats and works for you, day and night.', opts: ['Answer customer questions', 'Reply on WhatsApp', 'Reply to Instagram messages', 'Capture and qualify leads', 'Book appointments', 'Help my team find information', 'Automate repetitive work', 'Something else'] },
      { id: 'aiWhere', kind: 'multi', req: 1, label: 'Where should it work? *', opts: ['My website', 'WhatsApp', 'Instagram', "Inside my team's tools"] },
      { id: 'tools', kind: 'text', max: 150, label: 'Tools you already use', ph: 'e.g. Google Sheets, Excel, Tally, Shopify, a CRM' },
      { id: 'volume', kind: 'single', label: 'Customer messages per day?', opts: ['Under 50', '50–500', '500+', 'Not sure'] },
      { id: 'task', kind: 'long', req: 1, min: 15, max: 500, label: 'Describe the job in your own words *', help: 'What happens today, and what should the AI take over?', ph: 'e.g. We get 100 WhatsApp messages a day asking for prices and stock.' },
      BUDGET_AI, TIMELINE];
    const VOICE = [
      { id: 'calls', kind: 'multi', req: 1, label: 'What should the voice agent handle? *', help: 'A voice agent is an AI that talks to your customers on the phone.', opts: ['Answer incoming calls', 'Call customers (reminders, follow-ups)', 'Book appointments by phone', 'Collect feedback', 'Qualify leads over the phone'] },
      { id: 'langs', kind: 'multi', req: 1, label: 'Which languages? *', opts: ['English', 'Hindi', 'Bengali', 'Other'] },
      { id: 'perDay', kind: 'single', label: 'Calls per day?', opts: ['Under 50', '50–200', '200+', 'Not sure'] },
      { id: 'number', kind: 'single', label: 'Do you have a business phone number?', opts: ['Yes', 'No', 'Not sure'] },
      { id: 'callDesc', kind: 'long', req: 1, min: 15, max: 500, label: 'Describe a typical call *', help: 'Who calls, what they ask, and what should happen at the end of the call.' },
      BUDGET_AI, TIMELINE];
    const CUSTOM = [
      { id: 'what', kind: 'long', req: 1, min: 20, max: 800, label: 'What should the software do? *', help: 'Describe the problem it solves and the main things people will do in it. Plain words are perfect.', ph: 'e.g. An app where my 20 delivery staff log orders and I see a daily report.' },
      { id: 'users', kind: 'single', req: 1, label: 'Who will use it? *', opts: ['My team', 'My customers', 'Both'] },
      { id: 'platform', kind: 'multi', label: 'Where should it run?', opts: ['In a web browser', 'Mobile app (Android / iPhone)', 'Computer app', 'Not sure'] },
      { id: 'connect', kind: 'text', max: 150, label: 'Anything it should connect to?', ph: 'e.g. payments, WhatsApp, Google Sheets, an existing system' },
      { id: 'replaces', kind: 'text', max: 150, label: 'What do you use for this today?', ph: 'e.g. paper registers, Excel, another app' },
      FILES('Screenshots, sketches or documents', 'Anything that shows what you have in mind. Up to 10 files, 10 MB each.'),
      { id: 'budget', kind: 'single', req: 1, label: 'Budget *', opts: ['Under ₹50K', '₹50K–₹2L', '₹2L+', 'Not sure yet'] }, TIMELINE];
    const WEB_SEO = WEB.concat(SEO.filter((q) => q.id !== 'rivals')).concat([BUDGET_WEB, TIMELINE]);
    this.TECH = [
      ['Website', 'A new website for your business.', WEB.concat([BUDGET_WEB, TIMELINE])],
      ['SEO', 'Get found on Google, Maps and AI.', SEO_ONLY],
      ['Website + SEO', 'A new website, built to be found.', WEB_SEO],
      ['AI agent', 'A smart assistant for chats and work.', AI],
      ['Voice agent', 'An AI that answers and makes calls.', VOICE],
      ['Custom software', 'An app or system made for you.', CUSTOM]
    ];
    this.GROUPS = [
      ['Your Brand', 'A website that makes your business look its best.', [['Website', 'Website', '']]],
      ['Websites That Rank', 'Show up on Google, Maps and AI answers.', [['SEO', 'SEO', 'For the website you already have'], ['Website + SEO', 'Website + SEO', 'A new website, built to rank']]],
      ['Futuristic AI', 'AI that chats and calls for your business.', [['AI agent', 'AI Agent', 'Chats, replies and books for you'], ['Voice agent', 'Voice Agent', 'Answers and makes phone calls']]],
      ['Built For You', 'Built for you, with you. Custom software.', [['Custom software', 'Custom software', '']]]
    ];
    this.state.tform = { group: '', type: '', a: {}, files: [], fileErr: '' };
    this.pickGroup = {}; this.GROUPS.forEach((g) => { this.pickGroup[g[0]] = () => { const f = this.state.tform; const keep = g[2].some((s) => s[0] === f.type); this.setState({ tform: Object.assign({}, f, { group: g[0], type: g[2].length === 1 ? g[2][0][0] : (keep ? f.type : '') }), showErrT: false, sentT: false }); }; });
    this.state.tc = { name: '', biz: '', phone: '', email: '' };
    this.state.showErrT = false; this.state.sentT = false;
    const putA = (id, v) => this.setState({ tform: Object.assign({}, this.state.tform, { a: Object.assign({}, this.state.tform.a, { [id]: v }) }), sentT: false });
    this.pickTechType = {}; this.TECH.forEach((t) => { this.pickTechType[t[0]] = () => this.setState({ tform: Object.assign({}, this.state.tform, { type: t[0] }), showErrT: false, sentT: false }); });
    this.optPick = (q, v) => {
      const k = q.id + '|' + v; this.optPickCache = this.optPickCache || {};
      if (!this.optPickCache[k]) this.optPickCache[k] = () => {
        const cur = this.state.tform.a[q.id];
        if (q.kind === 'single') putA(q.id, cur === v ? '' : v);
        else { const arr = Array.isArray(cur) ? cur : []; putA(q.id, arr.indexOf(v) >= 0 ? arr.filter((x) => x !== v) : arr.concat([v])); }
      };
      return this.optPickCache[k];
    };
    this.textOn = (id) => { this.textCache = this.textCache || {}; if (!this.textCache[id]) this.textCache[id] = (e) => putA(id, e.target.value); return this.textCache[id]; };
    this.onFiles = (e) => {
      const list = Array.prototype.slice.call(e.target.files || []);
      const ok = /^(image.(jpeg|png|webp)|application.pdf)$/;
      let files = this.state.tform.files.slice(), msgs = [];
      list.forEach((f) => {
        if (!ok.test(f.type)) msgs.push(f.name + ' is not a JPG, PNG, WEBP or PDF.');
        else if (f.size > 10 * 1024 * 1024) msgs.push(f.name + ' is bigger than 10 MB.');
        else if (files.length >= 10) msgs.push('Only 10 files can be added.');
        else if (!files.some((x) => x.name === f.name && x.size === f.size)) files.push({ name: f.name, size: f.size, type: f.type, file: f });
      });
      try { e.target.value = ''; } catch (err) {}
      this.setState({ tform: Object.assign({}, this.state.tform, { files: files, fileErr: msgs.slice(0, 3).join(' ') }) });
    };
    this.removeFile = (i) => { this.rmCache = this.rmCache || {}; if (!this.rmCache[i]) this.rmCache[i] = () => { const files = this.state.tform.files.slice(); files.splice(i, 1); this.setState({ tform: Object.assign({}, this.state.tform, { files: files, fileErr: '' }) }); }; return this.rmCache[i]; };
    const setC = (k) => (e) => { const v = e.target.value; this.setState({ tc: Object.assign({}, this.state.tc, { [k]: v }), sentT: false }); };
    this.onC = { name: setC('name'), biz: setC('biz'), phone: setC('phone'), email: setC('email') };
    this.onSendT = () => { if (this.tValid) { const t = this.techText(); logEnquiry('Home: Tech', t); this.openWhatsApp(t); this.setState({ sentT: true, showErrT: false }); } else this.setState({ showErrT: true }); };
    this.newTech = () => this.setState({ sentT: false, showErrT: false, tform: { group: '', type: '', a: {}, files: [], fileErr: '' }, tc: { name: '', biz: '', phone: '', email: '' } });
    this.state.form = { name: '', biz: '', phone: '', email: '', need: '', msg: '' };
    this.state.showErr = false; this.state.sent = false;
    const setF = (k) => (e) => { const v = e.target.value; this.setState({ form: Object.assign({}, this.state.form, { [k]: v }), sent: false }); };
    this.onF = { name: setF('name'), biz: setF('biz'), phone: setF('phone'), email: setF('email'), msg: setF('msg') };
    this.pickNeed = {};
    ['Digital Marketing', 'Tech', 'Both', 'Not sure yet'].forEach((n) => { this.pickNeed[n] = () => this.setState({ form: Object.assign({}, this.state.form, { need: n }), sent: false }); });
    this.onSend = () => { if (this.valid) { const t = this.dmText(); logEnquiry('Home: Digital Marketing', t); this.openWhatsApp(t); this.setState({ sent: true, showErr: false }); } else this.setState({ showErr: true }); };
    this.newEnquiry = () => this.setState({ sent: false, showErr: false, form: { name: '', biz: '', phone: '', email: '', need: '', msg: '' } });
    this.noSubmit = (e) => { e.preventDefault(); };
    this.toForm = () => this.glideTo(this.dmFormY());
    this.state.tick = 0;
    this.state.pick = 'dm';
    this.state.hover = null;
    this.hovA = () => { if (!this.tgRaf) this.setState({ hover: 'dm' }); };
    this.hovB = () => { if (!this.tgRaf) this.setState({ hover: 'tech' }); };
    this.explore = () => { if (this.el) this.el.scrollTo({ top: 8 * this.H, behavior: 'smooth' }); };
    this.onScroll = (e) => {
      this.pending = e.currentTarget.scrollTop;
      if (!this.glide) { this.cur = this.target = this.pending; }
      if (this.raf) return;
      this.raf = requestAnimationFrame(() => { this.raf = 0; this.measure(); this.setState({ top: this.pending }); });
    };
  }
  measure() {
    if (!this.oEl || !this.stage || this.state.top > 2) return;
    const a = this.oEl.getBoundingClientRect(), b = this.stage.getBoundingClientRect();
    const k = b.width / this.W || 1;
    this.o = { x: (a.left - b.left + a.width / 2) / k, dy: (a.top - b.top + a.height / 2) / k - this.H * 0.42, w: a.width / k, h: a.height / k };
  }
  measure0() {
    this.W = window.innerWidth; this.H = window.innerHeight; this.phone = this.W < 700;
    this.K = modeConstants(this.phone, this.W, this.H);
  }
  openWhatsApp(text) {
    const url = 'https://wa.me/918910224894?text=' + encodeURIComponent(text);
    const w = window.open(url, '_blank', 'noopener');
    if (!w) window.location.href = url;
  }
  dmText() {
    const f = this.state.form, L = ['Hi Imagine Infinity, I would like to start a Digital Marketing project.', '', 'Name: ' + f.name.trim()];
    if (f.biz.trim()) L.push('Business: ' + f.biz.trim());
    if (f.phone.trim()) L.push('WhatsApp: ' + f.phone.trim());
    if (f.email.trim()) L.push('Email: ' + f.email.trim());
    L.push('Need help with: ' + f.need, '', 'About the project:', f.msg.trim(), '', '(Sent from the Imagine Infinity website)');
    return L.join('\n');
  }
  techText() {
    const tf = this.state.tform, c = this.state.tc;
    const row = this.TECH.filter((t) => t[0] === tf.type)[0];
    const L = ['Hi Imagine Infinity, new Tech enquiry.', '', 'Service: ' + (tf.group ? tf.group + ' – ' : '') + tf.type, ''];
    (row ? row[2] : []).filter((q) => !q.showIf || q.showIf(tf.a)).forEach((q) => {
      if (q.kind === 'files') { if (tf.files.length) L.push(q.label.replace(/ \*$/, '') + ': ' + tf.files.length + ' file(s), I will attach them in this chat (' + tf.files.map((x) => x.name).join(', ') + ')'); return; }
      const val = tf.a[q.id];
      const s = Array.isArray(val) ? val.join(', ') : (val || '').toString().trim();
      if (s) L.push(q.label.replace(/ \*$/, '').replace(/\?$/, '') + ': ' + s);
    });
    L.push('', 'Name: ' + c.name.trim(), 'Business: ' + c.biz.trim(), 'WhatsApp: ' + c.phone.trim());
    if (c.email.trim()) L.push('Email: ' + c.email.trim());
    L.push('', '(Sent from the Imagine Infinity website)');
    return L.join('\n');
  }
  componentDidMount() {
    this.onResize = () => { this.measure0(); this.forceUpdate(); };
    window.addEventListener('resize', this.onResize);
    this.tickTimer = setInterval(() => { const t = this.state.top, H = this.H; if ((t > 7.6 * H && t < 12 * H) || (this.state.pick === 'tech' && t > 30.9 * H && t < 35.8 * H)) this.setState({ tick: (this.state.tick || 0) + 1 }); }, 80);
    window.addEventListener('keydown', this.onKey);
    setTimeout(() => { this.measure(); this.forceUpdate(); }, 60);
    setTimeout(() => { this.measure(); this.forceUpdate(); }, 900);
  }
  componentWillUnmount() { window.removeEventListener('resize', this.onResize); window.removeEventListener('keydown', this.onKey); this.stopTimed(); (this.covTimers || []).forEach(clearTimeout); if (this.glide) cancelAnimationFrame(this.glide); if (this.el) this.el.removeEventListener('wheel', this.onWheelNative); if (this.raf) cancelAnimationFrame(this.raf); }
  dmVals(P, din) {
    const W = this.W, H = this.H, ph = this.phone;
    // Orbit 0-0.4, before/after comparison 0.4-0.72, glitch to ROI 0.72-1
    const p = P < 0.4 ? P / 0.4 * 0.62 : P < 0.72 ? 0.62 : 0.62 + (P - 0.72) / 0.28 * 0.38;
    const pc = Math.max(0, Math.min(1, (P - 0.4) / 0.32));
    const cl = (v, a, b) => Math.max(a, Math.min(b, v));
    const lerp = (a, b, t) => a + (b - a) * t;
    const ease = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const seed = Math.floor(this.state.top / 6);
    const rnd = (i) => { const x = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453; return x - Math.floor(x); };
    // 1. Reels orbit around the word
    const q = p / 0.62;
    const tones = ['#3a3a3c,#1c1c1e', '#48484a,#2c2c2e', '#2c2c2e,#636366', '#1c1c1e,#48484a', '#636366,#2c2c2e'];
    const rw = ph ? 84 : 140, rh = rw * 16 / 9;
    const rx = W * (ph ? 0.4 : 0.41), ry = H * (ph ? 0.3 : 0.29);
    const spin = q * Math.PI * 2.5;
    const out = cl((q - 0.88) / 0.12, 0, 1);
    const grow = 1 + ease(out) * 0.9;
    const VT = [110000, 160000, 120000, 240000, 130000, 180000, 105000, 200000, 125000, 260000];
    const VR = [430, 910, 520, 1700, 640, 1150, 380, 1400, 560, 2300];
    const reels = [0,1,2,3,4,5,6,7,8,9].map((i) => {
      const th = i / 10 * Math.PI * 2 + spin;
      const depth = (Math.sin(th) + 1) / 2;
      const x = W / 2 + Math.cos(th) * rx * grow;
      const y = H / 2 + Math.sin(th) * ry * grow;
      const sc = lerp(0.6, 1.15, depth);
      const inA = cl((q - i * 0.045) / 0.06, 0, 1);
      const op = inA * (1 - out) * lerp(0.4, 1, depth);
      const rot = Math.cos(th) * -8;
      const vc = cl((q - i * 0.045) / 0.1, 0, 1);
      const vv = vc <= 0 ? 0 : VT[i] * (1 - Math.pow(1 - vc, 6)) + cl(q - i * 0.045, 0, 1) * VT[i] * 4 + (this.state.tick || 0) * VR[i] * vc;
      const views = vv < 1000 ? Math.floor(vv).toString() : vv < 1e6 ? (vv / 1000).toFixed(1) + 'K' : (vv / 1e6).toFixed(2) + 'M';
      return {
        views,
        num: String(i + 1).padStart(2, '0'),
        style: 'position:absolute;left:' + x.toFixed(1) + 'px;top:' + y.toFixed(1) + 'px;width:' + rw + 'px;height:' + rh.toFixed(0) + 'px;transform:translate(-50%,-50%) rotate(' + rot.toFixed(1) + 'deg) scale(' + (sc * lerp(0.7, 1, inA)).toFixed(3) + ');opacity:' + op.toFixed(2) + ';border-radius:' + (ph ? 12 : 18) + 'px;overflow:hidden;border:1px solid rgba(255,255,255,0.2);z-index:' + (depth > 0.55 ? 3 : 1) + ';display:' + (op > 0.01 ? 'block' : 'none'),
        bgStyle: 'position:absolute;inset:0;background-image:linear-gradient(120deg,' + tones[i % 5] + ',' + tones[(i + 2) % 5].split(',')[0] + ')',
        barStyle: 'animation-duration:' + (4 + i % 4) + 's'
      };
    });

    // 2. Glitch VISIBILITY -> ROI
    const g = cl((p - 0.62) / 0.13, 0, 1);
    const k = g > 0 && g < 1 ? Math.sin(Math.PI * g) : 0;
    const pool = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&/<>01';
    let word = 'VISIBILITY';
    if (g >= 1) word = 'ROI';
    else if (g > 0) {
      const len = Math.round(lerp(10, 3, cl((g - 0.3) / 0.5, 0, 1)));
      const target = g < 0.55 ? 'VISIBILITY' : 'ROI';
      word = '';
      for (let i = 0; i < len; i++) {
        const tc = target[i];
        word += (!tc || rnd(i) < k * 0.85) ? pool[Math.floor(rnd(i + 31) * pool.length)] : tc;
      }
    }
    const fs0 = ph ? 50 : 150, fs1 = ph ? 92 : 240;
    const fs = lerp(fs0, fs1, cl((g - 0.5) / 0.5, 0, 1));
    const mv = ease(cl((p - 0.76) / 0.08, 0, 1));
    const left = ph ? 50 : lerp(50, 26, mv);
    const wTop = ph ? lerp(50, 27, mv) : 50;
    const jx = k ? (rnd(7) - 0.5) * 14 * k : 0;
    const wordStyle = 'position:absolute;top:' + wTop + '%;left:' + left + '%;transform:translate(-50%,-50%) translateX(' + jx.toFixed(1) + 'px);z-index:2;white-space:nowrap;line-height:1';
    const base = 'font-size:' + fs.toFixed(1) + 'px;font-weight:' + (ph ? 300 : 600) + ';letter-spacing:-0.045em;line-height:1;margin:0;';
    const slice = (i) => { const a = rnd(i) * 70, b = rnd(i + 5) * (90 - a); return 'inset(' + a.toFixed(0) + '% 0 ' + b.toFixed(0) + '% 0)'; };
    const layerA = base + 'position:absolute;left:0;top:0;color:#ff2d55;mix-blend-mode:screen;opacity:' + (k ? 0.9 : 0) + ';transform:translateX(' + (-(6 + 18 * k * rnd(11))).toFixed(1) + 'px);clip-path:' + slice(13);
    const layerB = base + 'position:absolute;left:0;top:0;color:#00e5ff;mix-blend-mode:screen;opacity:' + (k ? 0.9 : 0) + ';transform:translateX(' + (6 + 18 * k * rnd(17)).toFixed(1) + 'px);clip-path:' + slice(19);
    const mainStyle = base + 'position:relative;color:#ffffff;text-shadow:0 0 30px rgba(0,0,0,0.8)';

    // 3. Thin line + numbers
    const ln = ease(cl((p - 0.8) / 0.06, 0, 1));
    const lineStyle = ph ? 'position:absolute;left:50%;top:39%;height:1px;width:' + (ln * 70).toFixed(1) + '%;transform:translateX(-50%);background:rgba(255,255,255,0.55);z-index:2' : 'position:absolute;left:52%;top:50%;width:1px;height:' + (ln * 58).toFixed(1) + '%;transform:translateY(-50%);background:rgba(255,255,255,0.55);z-index:2';
    const numsStyle = ph ? 'position:absolute;left:24px;right:24px;top:44%;display:flex;flex-direction:column;align-items:center;text-align:center;gap:28px;z-index:2' : 'position:absolute;left:57%;right:64px;top:50%;transform:translateY(-50%);display:flex;flex-direction:column;gap:40px;z-index:2';
    const data = [
      { to: 300, dec: 0, pre: '', suf: '%', label: 'Return on ad spend (placeholder)' },
      { to: 12, dec: 0, pre: '', suf: 'M+', label: 'Views generated (placeholder)' },
      { to: 4.5, dec: 1, pre: '', suf: 'x', label: 'More qualified leads (placeholder)' }
    ];
    const nums = data.map((d, j) => {
      const st = 0.85 + j * 0.035;
      const a = cl((p - st) / 0.03, 0, 1);
      const c = ease(cl((p - st) / 0.07, 0, 1));
      return {
        text: d.pre + (d.to * c).toFixed(d.dec) + d.suf,
        label: d.label,
        style: 'opacity:' + a.toFixed(2) + ';transform:translateY(' + ((1 - a) * 16).toFixed(1) + 'px)'
      };
    });

    // Before / after: VISIBILITY rises, two reels compared, then the funnel
    const eo = (t) => 1 - Math.pow(1 - t, 3);
    const seg = (a, b) => cl((pc - a) / (b - a), 0, 1);
    const up = ease(seg(0, 0.14)) * (1 - ease(seg(0.88, 1)));
    const wordTop = ph ? 0.155 : 0.12;
    const wordStyle2 = wordStyle.replace('translate(-50%,-50%)', 'translate(-50%,-50%) translateY(' + (-(0.5 - wordTop) * H * up).toFixed(1) + 'px) scale(' + (1 - (ph ? 0.45 : 0.55) * up).toFixed(3) + ')');
    const fmt = (v) => v < 1000 ? Math.floor(v).toString() : v < 1e6 ? (v / 1000).toFixed(1) + 'K' : (v / 1e6).toFixed(2) + 'M';
    const comma = (v) => Math.floor(v).toLocaleString('en-US');
    const OLDV = 12400, NEWV = 1400000, TOTAL = 3200000, LEADS = 4820, BUYS = 610;
    const mask = (t) => 'transform:translateY(' + ((1 - eo(t)) * 105).toFixed(1) + '%);';
    const dw = ph ? 104 : 170, dh = dw * 16 / 9;
    const cy = H * (ph ? 0.4 : 0.47);
    const dev = (t, light) => { const e = eo(t); return 'position:relative;width:' + dw + 'px;height:' + dh.toFixed(0) + 'px;box-sizing:border-box;border-radius:' + (ph ? 16 : 24) + 'px;border:' + (ph ? 3 : 4) + 'px solid ' + (light ? '#f5f5f7' : '#3a3a3c') + ';background:#0a0a0a;overflow:hidden;opacity:' + cl(t * 3, 0, 1).toFixed(2) + ';transform:rotate(' + lerp(-90, 0, e).toFixed(1) + 'deg) scale(' + lerp(0.6, 1, e).toFixed(3) + ')'; };
    const scr = (t, light) => 'position:absolute;inset:0;background-image:' + (light ? 'linear-gradient(160deg,#ffffff,#d1d1d6)' : 'linear-gradient(160deg,#3a3a3c,#1c1c1e)') + ';clip-path:inset(' + ((1 - eo(t)) * 100).toFixed(1) + '% 0 0 0)';
    const col = (x) => 'position:absolute;left:' + x.toFixed(1) + 'px;top:' + cy.toFixed(1) + 'px;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:' + (ph ? 8 : 14) + 'px';
    const lbl = (t) => mask(t) + 'font-size:' + (ph ? 9 : 11) + 'px;font-weight:600;letter-spacing:0.16em;color:#a1a1a6;white-space:nowrap';
    const vcnt = (t) => mask(t) + 'text-align:center';
    const numStyle = 'font-size:' + (ph ? 22 : 40) + 'px;font-weight:300;letter-spacing:-0.03em;line-height:1;color:#ffffff;font-variant-numeric:tabular-nums';
    const subStyle = 'margin-top:4px;font-size:' + (ph ? 10 : 13) + 'px;color:#a1a1a6';
    const tA = seg(0.12, 0.3), tB = seg(0.17, 0.35);
    const gT = seg(0.5, 0.62);
    const funnelD = [
      { label: 'Total views', to: TOTAL, f: fmt, a: 0.62 },
      { label: 'Leads generated', to: LEADS, f: comma, a: 0.67 },
      { label: 'Purchases', to: BUYS, f: comma, a: 0.72 }
    ];
    const funnel = funnelD.map((d, j) => {
      const t = seg(d.a, d.a + 0.1);
      return {
        cell: 'flex:1;display:flex;justify-content:center;' + (j ? 'border-left:1px solid rgba(255,255,255,' + (0.35 * t).toFixed(2) + ');' : ''),
        inner: mask(t) + 'text-align:center',
        num: 'font-size:' + (ph ? 22 : 44) + 'px;font-weight:300;letter-spacing:-0.03em;line-height:1;color:#ffffff;font-variant-numeric:tabular-nums',
        sub: 'margin-top:6px;font-size:' + (ph ? 10 : 13) + 'px;color:#a1a1a6',
        text: d.f(d.to * eo(seg(d.a, d.a + 0.14))),
        label: d.label
      };
    });
    const exitR = 1 - ease(seg(0.86, 0.98));
    const cmp = {
      wrap: 'position:absolute;inset:0;z-index:4;display:' + (pc > 0 && pc < 1 ? 'block' : 'none') + ';clip-path:circle(' + (exitR * 100).toFixed(1) + '% at 50% 50%)',
      colA: col(W * (ph ? 0.25 : 0.27)), colB: col(W * (ph ? 0.75 : 0.73)),
      lblA: lbl(seg(0.22, 0.32)), lblB: lbl(seg(0.27, 0.37)),
      devA: dev(tA, false), devB: dev(tB, true),
      scrA: scr(seg(0.25, 0.4), false), scrB: scr(seg(0.3, 0.45), true),
      vA: vcnt(seg(0.35, 0.42)), vB: vcnt(seg(0.4, 0.47)),
      vAText: fmt(OLDV * eo(seg(0.35, 0.5))), vBText: fmt(NEWV * eo(seg(0.4, 0.55))),
      numStyle, subStyle,
      gainWrap: 'position:absolute;left:50%;top:' + (ph ? H * 0.635 : cy).toFixed(1) + 'px;transform:translate(-50%,-50%);text-align:center',
      gain: mask(gT) + 'text-align:center',
      gainNum: 'font-size:' + (ph ? 40 : 72) + 'px;font-weight:600;letter-spacing:-0.045em;line-height:1;color:#ffffff;font-variant-numeric:tabular-nums',
      gainText: '+' + fmt((NEWV - OLDV) * eo(seg(0.5, 0.66))),
      funWrap: 'position:absolute;left:' + (ph ? 12 : 120) + 'px;right:' + (ph ? 12 : 120) + 'px;top:' + (H * (ph ? 0.79 : 0.84)).toFixed(1) + 'px;transform:translateY(-50%);display:flex',
      funnel
    };
    const chapter = P < 0.4 ? '01 — VISIBILITY' : P < 0.72 ? '02 — RESULTS' : '03 — ROI';
    const fadeIn = 'opacity:' + din.toFixed(2) + ';filter:blur(' + ((1 - din) * 12).toFixed(1) + 'px);';
    return { cmp, reels, word, wordStyle: wordStyle2 + ';' + fadeIn, layerA, layerB, mainStyle, lineStyle, numsStyle, nums, chapter };
  }
  renderVals() {
    const W = this.W, H = this.H, ph = this.phone;
    const cl = (v, a, b) => Math.max(a, Math.min(b, v));
    const lerp = (a, b, t) => a + (b - a) * t;
    const easeIn = (t) => t * t * t;
    const easeOut = (t) => 1 - Math.pow(1 - t, 3);
    const easeIO = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const p = cl(this.state.top / (4 * H), 0, 1);

    // 0. SCROLL: the other letters drift away, the word rises, the O stays
    const FS = ph ? 64 : 150;
    const rise = easeIO(cl(p / 0.1, 0, 1));
    const wy = lerp(H * 0.42, H * 0.2, rise);
    const oFade = cl((p - 0.36) / 0.12, 0, 1);
    const wordStyle = 'position:absolute;left:0;right:0;top:' + wy.toFixed(1) + 'px;transform:translateY(-50%);display:flex;justify-content:center;font-size:' + FS + 'px;font-weight:600;letter-spacing:-0.03em;line-height:1;color:#ffffff;z-index:4;white-space:nowrap';
    const fade = cl(p / 0.1, 0, 1);
    const swap = p > 0.04 ? 1 : 0;
    const letters = 'SCROLL'.split('').map((ch, i) => {
      const isO = i === 3;
      const dir = i < 3 ? -1 : 1;
      const far = Math.abs(i - 3) || 1;
      const op = isO ? 1 - swap : 1 - fade;
      const tx = isO ? 0 : dir * easeOut(fade) * far * (ph ? 14 : 30);
      return { ch, ref: isO ? this.setO : this.noRef, style: 'display:inline-block;opacity:' + op.toFixed(2) + ';transform:translateX(' + tx.toFixed(1) + 'px);filter:blur(' + (isO ? 0 : fade * 8).toFixed(1) + 'px)' };
    });

    // Where the drop will land: the dot of the i in the logo
    const lw = ph ? 300 : 620, lh = lw * 341 / 800;
    const settle = easeIO(cl((p - 0.74) / 0.16, 0, 1));
    const lcy = lerp(H * 0.6, H * 0.5, settle);
    const tx0 = W / 2 - lw / 2 + 0.61 * lw;
    const ty0 = H * 0.6 - lh / 2 + 0.161 * lh;
    const shift = lcy - H * 0.6;

    // 1. Water runs out of the O (the O itself stays solid) and gathers into a drop
    const mo = this.o || { x: W / 2, dy: 0, w: FS * 0.78, h: FS };
    const o = { x: mo.x, y: wy + mo.dy, w: mo.w, h: mo.h };
    const R0 = FS * 0.37;
    const bottom = o.y + 0.375 * FS;
    const mt = cl((p - 0.08) / 0.2, 0, 1), em = easeIO(mt);
    const goo = (ph ? 5 : 9) * cl(mt * 4, 0, 1);
    const dR = ph ? 9 : 15;
    const r = dR * easeOut(cl(mt * 1.3, 0, 1));
    const dt = cl((p - 0.28) / 0.04, 0, 1);
    const hang = bottom + r * 0.7 + em * (ph ? 10 : 18) + easeOut(dt) * (ph ? 8 : 14);
    const blur = 'filter:blur(' + goo.toFixed(1) + 'px);';
    const circ = (x, y, rr) => 'position:absolute;left:' + x.toFixed(1) + 'px;top:' + y.toFixed(1) + 'px;width:' + (2 * rr).toFixed(1) + 'px;height:' + (2 * rr).toFixed(1) + 'px;border-radius:50%;background:#ffffff;transform:translate(-50%,-50%);' + blur;
    const blobs = [];
    blobs.push({ style: circ(o.x, hang, dt >= 1 ? 0 : r) });
    for (let i = 1; i <= 4; i++) {
      const t = i / 5;
      blobs.push({ style: circ(o.x, lerp(bottom - 2, hang, t), r * lerp(0.55, 0.35, t) * (1 - dt) * cl(mt * 2, 0, 1)) });
    }
    [-1, 1].forEach((sd) => {
      const tt = cl((mt - 0.05) / 0.55, 0, 1);
      const th = sd * lerp(1.2, 0, easeIO(tt));
      const tr = dR * 0.42 * (tt > 0 && tt < 1 ? 1 : 0);
      blobs.push({ style: circ(o.x + Math.sin(th) * R0, bottom - (R0 - Math.cos(th) * R0), tr) });
    });
    const oStyle = 'position:absolute;left:' + (o.x - o.w / 2).toFixed(1) + 'px;top:' + (o.y - o.h / 2).toFixed(1) + 'px;width:' + o.w.toFixed(1) + 'px;height:' + o.h.toFixed(1) + 'px;text-align:center;font-size:' + FS + 'px;font-weight:600;line-height:1;letter-spacing:-0.03em;color:#ffffff;opacity:' + (1 - oFade).toFixed(2) + ';filter:blur(' + (oFade * 10).toFixed(1) + 'px)';
    const gooStyle = 'position:absolute;inset:0;background:#000000;filter:contrast(24);mix-blend-mode:screen;z-index:5;display:' + (swap > 0 && oFade < 1 ? 'block' : 'none');

    // 2. The drop falls and becomes the dot of the i
    const f = cl((p - 0.31) / 0.11, 0, 1), fall = easeIn(f);
    const landed = p >= 0.42;
    const sq = cl((p - 0.42) / 0.06, 0, 1);
    const bounce = landed ? Math.sin(sq * Math.PI) * (1 - sq) : 0;
    const morph = easeIO(cl((p - 0.44) / 0.14, 0, 1));
    const ds = ph ? 10 : 20;
    const size = lerp(2 * dR, ds, landed ? morph : 0);
    const dx = landed ? tx0 : lerp(o.x, tx0, fall);
    const dyy = (landed ? ty0 : lerp(hang, ty0, fall)) + (landed ? shift : 0);
    const stF = landed ? 1 : 1 + fall * 0.8;
    const sx = (1 / Math.sqrt(stF)) * (1 + bounce * 0.5), sy = stF * (1 - bounce * 0.4);
    const corner = (landed ? morph : 0) * 50;
    const dotStyle = 'position:absolute;left:' + dx.toFixed(1) + 'px;top:' + dyy.toFixed(1) + 'px;width:' + size.toFixed(1) + 'px;height:' + size.toFixed(1) + 'px;background:#ffffff;border-radius:50%;transform:translate(-50%,-50%) scale(' + sx.toFixed(3) + ',' + sy.toFixed(3) + ');box-shadow:0 0 ' + (landed ? (1 - morph) * 24 : 18).toFixed(0) + 'px rgba(255,255,255,0.6);z-index:6;display:' + (dt >= 1 ? 'block' : 'none');

    // 3. Splash and ripples from the dot; the logo is revealed around it
    const T0 = 0.42;
    const px = tx0, py = ty0 + shift;
    const s = cl((p - T0) / 0.1, 0, 1);
    const dots = [0,1,2,3,4,5,6,7].map((i) => {
      const a = i / 8 * Math.PI * 2 + 0.3;
      const rr = easeOut(s) * (ph ? 50 : 90);
      const up = Math.sin(s * Math.PI) * (ph ? 30 : 55);
      const x = px + Math.cos(a) * rr, y = py + Math.sin(a) * rr * 0.45 - up;
      return { style: 'position:absolute;left:' + x.toFixed(1) + 'px;top:' + y.toFixed(1) + 'px;width:' + (ph ? 3 : 5) + 'px;height:' + (ph ? 3 : 5) + 'px;border-radius:50%;background:#ffffff;transform:translate(-50%,-50%);z-index:4;opacity:' + (s > 0 && s < 1 ? (1 - s).toFixed(2) : 0) };
    });
    const maxR = Math.hypot(W, H) * 0.75;
    const rings = [0, 1, 2].map((i) => {
      const t = cl((p - T0 - i * 0.05) / 0.36, 0, 1);
      const rr = easeOut(t) * maxR;
      const op = t > 0 && t < 1 ? (1 - t) * 0.7 : 0;
      return { style: 'position:absolute;left:' + px.toFixed(1) + 'px;top:' + py.toFixed(1) + 'px;width:' + (2 * rr).toFixed(0) + 'px;height:' + (2 * rr).toFixed(0) + 'px;border-radius:50%;border:' + (i === 0 ? 1.5 : 1) + 'px solid rgba(255,255,255,' + op.toFixed(2) + ');transform:translate(-50%,-50%);z-index:3' };
    });
    const lt = cl((p - T0 - 0.02) / 0.3, 0, 1);
    const lr = easeOut(lt) * maxR * 1.4;
    const logoWrap = 'position:absolute;left:' + (W / 2 - lw / 2).toFixed(1) + 'px;top:' + (lcy - lh / 2).toFixed(1) + 'px;width:' + lw + 'px;transform-origin:61% 16.1%;transform:scale(' + lerp(1.08, 1, easeOut(lt)).toFixed(3) + ');z-index:2;filter:blur(' + ((1 - lt) * 10).toFixed(1) + 'px);clip-path:circle(' + lr.toFixed(0) + 'px at 61% 16.1%);opacity:' + (lt > 0 ? 1 : 0);
    const gl = cl((p - T0) / 0.2, 0, 1) * (1 - cl((p - 0.66) / 0.3, 0, 1) * 0.6);
    const gs = ph ? 360 : 760;
    const glowStyle = 'position:absolute;left:' + px.toFixed(1) + 'px;top:' + py.toFixed(1) + 'px;width:' + gs + 'px;height:' + gs + 'px;border-radius:50%;transform:translate(-50%,-50%);background:radial-gradient(circle, rgba(255,255,255,0.12), rgba(255,255,255,0) 65%);opacity:' + gl.toFixed(2) + ';z-index:1';

    // Arrow: under SCROLL at the start, then again under the logo
    const ao = Math.max(1 - cl(p / 0.06, 0, 1), cl((p - 0.84) / 0.1, 0, 1));
    const arrowStyle = 'position:absolute;left:50%;' + (p < 0.5 ? 'top:' + (H * 0.42 + FS * 0.55 + (ph ? 28 : 40)) + 'px' : 'bottom:' + (ph ? 40 : 48) + 'px') + ';transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:12px;z-index:5;opacity:' + ao.toFixed(2);

    // 4. Two pillars, then Digital Marketing takes over the screen
    const u = this.state.top - 5 * H;
    const q = cl(u / (3 * H), 0, 1);
    const sl = easeOut(cl((this.state.top - 4 * H) / (1.4 * H), 0, 1));
    const ex = easeIO(cl((q - 0.5) / 0.3, 0, 1));
    // Hover (or tap) picks a side: it grows, the other gives it room. Locked once the takeover starts.
    if (q < 0.5 && this.state.hover && this.state.pick !== this.state.hover) setTimeout(() => this.setState({ pick: this.state.hover }), 0);
    const pick = this.state.pick || 'dm';
    const hov = q < 0.5 ? this.state.hover : null;
    const baseA = hov === 'dm' ? 56 : hov === 'tech' ? 44 : 50;
    const aSize = pick === 'dm' ? lerp(baseA, 100, ex) : lerp(baseA, 0, ex);
    const bSize = 100 - aSize;
    const half = 'position:absolute;display:flex;align-items:center;justify-content:center;box-sizing:border-box;overflow:hidden;transition:width 0.6s cubic-bezier(.2,.8,.2,1),height 0.6s cubic-bezier(.2,.8,.2,1);padding:' + (ph ? 24 : 32) + 'px;';
    const pA = half + 'background:#000000;z-index:' + (pick === 'dm' ? 1 : 0) + ';' + (ph
      ? 'left:0;right:0;top:0;height:' + aSize.toFixed(2) + '%;transform:translateY(' + ((1 - sl) * -100).toFixed(1) + '%)'
      : 'top:0;bottom:0;left:0;width:' + aSize.toFixed(2) + '%;transform:translateX(' + ((1 - sl) * -100).toFixed(1) + '%)');
    const pB = half + 'background:#ffffff;z-index:' + (pick === 'tech' ? 1 : 0) + ';' + (ph
      ? 'left:0;right:0;bottom:0;height:' + bSize.toFixed(2) + '%;transform:translateY(' + ((1 - sl) * 100).toFixed(1) + '%)'
      : 'top:0;bottom:0;right:0;width:' + bSize.toFixed(2) + '%;transform:translateX(' + ((1 - sl) * 100).toFixed(1) + '%)');
    const tStyle = (d) => { const a = cl((q - d) / 0.15, 0, 1); return 'position:relative;z-index:3;pointer-events:none;display:flex;flex-direction:column;align-items:center;text-align:center;gap:' + (ph ? 10 : 16) + 'px;opacity:' + a.toFixed(2) + ';transform:translateY(' + ((1 - easeOut(a)) * 30).toFixed(1) + 'px)'; };
    const tB = tStyle(0.1);
    // Digital Marketing heading: grows to centre stage, then blurs away into VISIBILITY
    const hz = easeIO(cl((q - 0.5) / 0.3, 0, 1));
    const hout = cl((q - 0.78) / 0.12, 0, 1);
    const tA0 = tStyle(0.03);
    const tA = tA0;
    const headFor = (side, color) => {
      const mine = pick === side;
      const z = mine ? hz : 0, o = mine ? (side === 'dm' ? hout : 0) : 0;
      const pop = hov === side ? 1.08 : 1;
      // Size changes only through scale, so line breaks, spacing and direction never change
      const sc = lerp(1, this.K.PHBIG / this.K.PH, z) * lerp(1, 1.15, o) * pop;
      return 'margin:0;font-size:this.K.PHpx;font-weight:600;letter-spacing:-0.04em;line-height:0.95;white-space:nowrap;text-align:center;color:' + color + ';opacity:' + (1 - o).toFixed(2) + ';filter:blur(' + (o * 12).toFixed(1) + 'px);transform:scale(' + sc.toFixed(3) + ');transform-origin:50% 50%;transition:transform 0.6s cubic-bezier(.2,.8,.2,1)';
    };
    const dmHead = headFor('dm', '#ffffff');
    const techHead = headFor('tech', '#000000');
    const techNext = 'margin-top:8px;opacity:' + (pick === 'tech' ? cl((q - 0.8) / 0.12, 0, 1) : 0).toFixed(2);
    const hintStyle = 'position:absolute;left:0;right:0;bottom:' + (ph ? 18 : 28) + 'px;z-index:3;text-align:center;font-size:11px;font-weight:600;letter-spacing:0.16em;color:#86868b;mix-blend-mode:difference;pointer-events:none;opacity:' + (cl((q - 0.3) / 0.1, 0, 1) * (1 - cl((q - 0.5) / 0.08, 0, 1))).toFixed(2);
    const restOp = 1 - cl((q - 0.5) / 0.12, 0, 1);
    const expOp = cl((q - 0.08) / 0.15, 0, 1) * (1 - cl((q - 0.42) / 0.1, 0, 1));
    const expBase = 'position:relative;z-index:5;margin-top:' + (ph ? 6 : 14) + 'px;display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 ' + (ph ? 20 : 24) + 'px;border-radius:22px;font-family:inherit;font-size:' + (ph ? 14 : 15) + 'px;font-weight:600;cursor:pointer;opacity:' + expOp.toFixed(3) + ';visibility:' + (expOp > 0.02 ? 'visible' : 'hidden') + ';pointer-events:' + (expOp > 0.5 ? 'auto' : 'none') + ';transition:transform .4s cubic-bezier(.34,1.56,.64,1),background-color .3s,color .3s;';
    const expA = expBase + (hov === 'dm' ? 'background:#ffffff;color:#000000;' : 'background:transparent;color:#ffffff;') + 'border:1px solid #ffffff';
    const expB = expBase + (hov === 'tech' ? 'background:#000000;color:#ffffff;' : 'background:transparent;color:#000000;') + 'border:1px solid #000000';
    const split = 'position:absolute;z-index:2;background:rgba(128,128,128,0.5);transition:left 0.6s cubic-bezier(.2,.8,.2,1),top 0.6s cubic-bezier(.2,.8,.2,1);opacity:' + restOp.toFixed(2) + ';' + (ph ? 'left:50%;top:' + aSize.toFixed(2) + '%;height:1px;transform:translate(-50%,-50%);width:' + (easeOut(cl((q - 0.05) / 0.3, 0, 1)) * 100).toFixed(1) + '%' : 'left:' + aSize.toFixed(2) + '%;top:50%;width:1px;transform:translate(-50%,-50%);height:' + (easeOut(cl((q - 0.05) / 0.3, 0, 1)) * 100).toFixed(1) + '%');
    const pDM = cl((u - 3 * H) / (9 * H), 0, 1);
    const din = cl((q - 0.84) / 0.14, 0, 1);
    const dm = this.dmVals(pDM, din);
    const outDM = cl((this.state.top - 17 * H) / H, 0, 1), oD = outDM * outDM * (3 - 2 * outDM);
    const dmLayer = 'position:absolute;inset:0;z-index:3;opacity:' + (1 - 0.65 * oD).toFixed(3) + ';transform:scale(' + (1 - 0.06 * oD).toFixed(4) + ');display:' + (din > 0 && pick === 'dm' && outDM < 1 ? 'block' : 'none');
    const explore = this.explore;
    const smallOp = restOp;

    const iOut = cl((this.state.top - 3.7 * H) / (1.1 * H), 0, 1), iO = iOut * iOut * (3 - 2 * iOut);
    const introStage = 'position:sticky;top:0;height:' + H + 'px;overflow:hidden;background:#000000;opacity:' + (1 - 0.7 * iO).toFixed(3) + ';transform:scale(' + (1 - 0.06 * iO).toFixed(4) + ')';
    // 5. Digital Marketing, the rest: services, closing, enquiry form
    const T = 18 * H;
    const top = this.state.top;
    // Flow: each section is pinned once it reaches the top; the next one slides over it with a curved
    // leading edge that flattens as it arrives, while the pinned one quietly recedes underneath.
    const RMAX = ph ? 140 : 300;
    const sm = (x) => x * x * (3 - 2 * x);
    const GAP = 1.0 * H, Pi = (i) => this.dmPi(i), Ei = (i) => (i === 0 ? H : GAP);
    const arrive = (i) => cl((Pi(i) - top) / Ei(i), 0, 1);            // 1 = just entering at the bottom, 0 = at the top
    const under = (i) => cl((top - (Pi(i + 1) - Ei(i + 1))) / Ei(i + 1), 0, 1);           // 0..1 while the next section covers this one
    // Entrances. The curved slide-over stays for "We build brands" and "A plan for every post"; the rest are
    // built from the reference scans: falling strips (Orano), stroke draw-on, fade + slide, scratchy grain
    // (Species in Pieces) and staggered linear fades. Content inside each section plays in on time (1s headline
    // fade+slide, 0.6s staggered list fades, 2.4s box draw-on) once the section has arrived.
    // Every section travels with the scroll (1:1, like the curved slide-over); what makes each one different is the
    // shape of its leading edge, which flattens as it arrives. No frozen wipes, no blur, nothing waiting on a timer.
    const K = ['curve', 'curve', 'swipe', 'swipe', 'parallax', 'grain', 'wave', 'teeth'];
    const BGS = ['#ffffff', '#000000', '#ffffff', '#000000', '#000000', '#000000', '#ffffff', '#000000'];
    const AMAX = ph ? 120 : 240;
    const edge = (i) => {
      const k = K[i], a = sm(arrive(i));
      if (a <= 0.001) return '';
      const A = (a * AMAX / H * 100);                       // edge depth in % of the section height
      const pts = [];
      if (k === 'strips') {                                  // Orano-style strips: a ragged row of columns
        const f = [0.55, 0.15, 0.9, 0.35, 0.7, 0.05, 0.8, 0.3, 1, 0.45, 0.2];
        f.forEach((v, j) => { const y = (A * v).toFixed(3); pts.push((j / 11 * 100).toFixed(3) + '% ' + y + '%', ((j + 1) / 11 * 100).toFixed(3) + '% ' + y + '%'); });
      } else if (k === 'slant') {                            // one clean diagonal, like the motion curve
        pts.push('0% ' + A.toFixed(3) + '%', '100% 0%');
      } else if (k === 'wave') {                             // a soft wave that settles flat
        for (let j = 0; j <= 24; j++) { const x = j / 24; pts.push((x * 100).toFixed(2) + '% ' + (A * (0.5 + 0.5 * Math.sin(x * Math.PI * 4 + a * 3))).toFixed(3) + '%'); }
      } else if (k === 'teeth') {                            // shard teeth (Species in Pieces)
        for (let j = 0; j <= 16; j++) pts.push((j / 16 * 100).toFixed(2) + '% ' + (j % 2 ? A : A * 0.15).toFixed(3) + '%');
      } else return '';
      return 'clip-path:polygon(' + pts.join(', ') + ', 100% 100%, 0% 100%);';
    };
    const enter = (i) => {
      const k = K[i], d = top - Pi(i);
      let css = 'position:relative;overflow:hidden;';
      if (d >= 0 && k !== 'teeth') css += 'transform:translate3d(0,' + Math.min(d, (i === 0 ? 2.1 * H : Pi(i + 1) - Pi(i)) + 2).toFixed(1) + 'px,0);';
      if (k === 'curve') { const r = (sm(arrive(i)) * RMAX).toFixed(1); css += 'border-top-left-radius:50% ' + r + 'px;border-top-right-radius:50% ' + r + 'px;'; }
      css += edge(i);
      if (k !== 'teeth' && d > (i === 0 ? 2.1 * H : Pi(i + 1) - Pi(i)) + H * 0.05) css += 'visibility:hidden;';
      if (i < 7) css += 'margin-bottom:' + (Pi(i + 1) - Pi(i) - H).toFixed(1) + 'px;';
      if ((i === 1 || i === 2) && d >= 0) { const u = sm(under(i)); css = css.replace('transform:translate3d(0,', 'transform:translate3d(' + (-u * W).toFixed(1) + 'px,') + 'opacity:' + (1 - u).toFixed(3) + ';'; }
      if ((i === 2 || i === 3) && d < 0) { const a = sm(arrive(i)); css += 'transform:translate3d(' + (a * W).toFixed(1) + 'px,' + Math.max(d, -H).toFixed(1) + 'px,0);opacity:' + (1 - a).toFixed(3) + ';'; }
      if (d < 0 && Ei(i) > H) css += 'transform:translate3d(0,' + Math.max(d * (1 - H / Ei(i)), H - Ei(i)).toFixed(1) + 'px,0);';
      return css;
    };
    const bgOf = (i) => BGS[i];
    const fxOf = (i) => {
      const k = K[i], a = arrive(i), entering = a > 0 && a < 1;
      const o = { fxWrap: 'display:none', strips: [], bands: [], shards: [], hasDraw: false, drawColor: '#000000', drawOff: '1', grainStyle: 'display:none' };
      if (k === 'grain' && entering) {
        // Scratchy grain rides on the leading part of the section and clears as it arrives.
        o.fxWrap = 'position:absolute;left:0;right:0;top:0;height:' + (H * 0.6) + 'px;z-index:0;pointer-events:none;-webkit-mask-image:linear-gradient(#000,transparent);mask-image:linear-gradient(#000,transparent)';
        o.grainStyle = 'position:absolute;inset:0;opacity:' + (sm(a) * 0.9).toFixed(3);
      }
      return o;
    };
    // Content rides in with its section: it starts a little lower and settles as the section arrives (parallax),
    // and the timed details (list fades, frame draw-on, springy chips) start as soon as the section is half in.
    const onOf = (i) => (top > (i === 1 ? Pi(0) + 1.35 * H : Pi(i) - 0.6 * H) && (i === 7 || top < (i === 0 ? Pi(0) + 2.1 * H : Pi(i + 1) - 0.05 * H))) ? 'ii-on' : '';
    const lift = (i) => { const a = arrive(i), dd = K[i] === 'parallax' ? 0.32 : 0.14; return 'transform:translate3d(0,' + (a * dd * H).toFixed(1) + 'px,0);'; };
    const recede = (i) => {
      const u = sm(under(i)), nk = K[i + 1];
      if (nk === 'strips') return 'opacity:' + (1 - 0.55 * u).toFixed(3) + ';transform:translate3d(0,' + (-0.08 * H * u).toFixed(1) + 'px,0);';
      if (nk === 'slant') return 'opacity:' + (1 - 0.6 * u).toFixed(3) + ';transform:translate3d(' + (-30 * u).toFixed(1) + 'px,' + (-0.05 * H * u).toFixed(1) + 'px,0) rotate(' + (-1.2 * u).toFixed(2) + 'deg);';
      if (nk === 'parallax') return 'opacity:' + (1 - 0.8 * u).toFixed(3) + ';transform:translate3d(0,' + (-0.16 * H * u).toFixed(1) + 'px,0);';
      if (nk === 'grain') return 'opacity:' + (1 - 0.6 * u).toFixed(3) + ';transform:scale(' + (1 - 0.05 * u).toFixed(4) + ');';
      if (nk === 'wave') return 'opacity:' + (1 - 0.6 * u).toFixed(3) + ';transform:translate3d(0,' + (-0.06 * H * u).toFixed(1) + 'px,0) scale(' + (1 - 0.03 * u).toFixed(4) + ');';
      if (nk === 'teeth') return 'opacity:' + (1 - 0.6 * u).toFixed(3) + ';transform:scale(' + (1 - 0.06 * u).toFixed(4) + ');';
      return 'opacity:' + (1 - 0.6 * u).toFixed(3) + ';transform:scale(' + (1 - 0.06 * u).toFixed(4) + ');';
    };
    const rv = (i) => recede(i);
    const vp = (i) => cl((top - (Pi(i) - H)) / (1.5 * H), 0, 1);
    const SV = [
      { kind: 'cal', eyebrow: '01 · SOCIAL MEDIA MANAGEMENT', title: 'A plan for every post.', line: 'Social media management, strategic content and consistent posting.', items: ['Social media strategy and management', 'Monthly content calendars', 'Posts made for Instagram, Facebook and LinkedIn', 'Replies, comments and community care'] },
      { kind: 'film', eyebrow: '02 · PHOTO, VIDEO & REELS', title: 'Stop the scroll.', line: 'Product photography, brand films and reels people stop for.', items: ['Reels and short-form video', 'Product and brand photography', 'Brand films and ad commercials', 'Shoots on location or in the studio'] },
      { kind: 'curve', eyebrow: '03 · BRANDING & DESIGN', title: 'Made to move.', line: 'Logo design, brand identity and motion graphics that make you recognisable.', items: ['Logo and brand identity', 'Social media and ad creatives', 'Motion graphics and animation', 'Campaign visuals and storytelling'] },
      { kind: 'bars', eyebrow: '04 · ATTENTION, INTO LEADS', title: 'Ads & lead generation.', line: 'Meta and Google ads management that brings real enquiries.', items: ['Ads management on Meta and Google', 'Lead generation campaigns', 'Influencer and creator collaborations', 'Targeting, testing and monthly reports'] },
      { kind: 'radar', eyebrow: '05 · BE THE ANSWER', title: 'SEO & AEO.', line: 'Get found on Google, Google Maps and in AI answers.', items: ['Website audit and technical fixes', 'Keyword and competitor research', 'Google Business Profile and local SEO', 'Structured data that AI search can read'], note: 'Visibility and recommendations depend on competition, relevance, platform behaviour and other factors; no ranking is guaranteed.' }
    ];
    const svc = SV.map((d, k) => {
      const i = k + 1;
      const dark = i % 2 === 1 || i === 4;
      const fg = dark ? '#ffffff' : '#000000', bg = dark ? '#000000' : '#ffffff';
      const fgFaint = dark ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.18)';
      const v = vp(i);
      const r = rv(i);
      const o = {
        sec: enter(i) + 'z-index:' + (i + 2) + ';height:' + H + 'px;background:' + bgOf(i) + ';color:' + fg + ';display:flex;align-items:center;justify-content:center;box-sizing:border-box;padding:' + (ph ? '56px 24px' : '0 96px'),
        grid: (arrive(i) > 0 ? lift(i) : recede(i)) + 'position:relative;z-index:1;width:100%;max-width:1088px;display:flex;' + (ph ? 'flex-direction:column;gap:28px' : 'flex-direction:row;align-items:center;gap:72px'),
        text: 'flex:1;min-width:0',
        eyeStyle: 'margin:0 0 14px;font-size:' + (ph ? 11 : 13) + 'px;font-weight:600;letter-spacing:0.16em;color:' + fg,
        titleStyle: 'transition-delay:0.1s;margin:0;font-size:' + (ph ? 34 : 56) + 'px;font-weight:600;letter-spacing:-0.04em;line-height:0.95;' + (d.kind === 'radar' ? '' : 'color:' + fg),
        lineStyle: 'transition-delay:0.2s;margin:14px 0 0;font-size:' + (ph ? 17 : 21) + 'px;line-height:1.35;color:' + fg,
        listStyle: 'list-style:none;margin:' + (ph ? 20 : 28) + 'px 0 0;padding:0',
        items: d.items.map((t, n) => ({ t, style: 'transition-delay:' + (0.35 + n * 0.12).toFixed(2) + 's;padding:' + (ph ? 9 : 11) + 'px 0;border-top:1px solid ' + fgFaint + ';font-size:' + (ph ? 13 : 15) + 'px;line-height:1.35;color:' + fg })),
        hasNote: !!d.note, note: d.note || '',
        noteStyle: 'margin:14px 0 0;font-size:12px;line-height:1.45;color:' + fg,
        box: 'transition-delay:0.2s;flex:none;width:' + (ph ? '100%' : '440px') + ';height:' + (ph ? 260 : 440) + 'px;border-radius:' + (ph ? 22 : 32) + 'px;display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden;box-sizing:border-box',
        isCal: d.kind === 'cal', isFilm: d.kind === 'film', isCurve: d.kind === 'curve', isBars: d.kind === 'bars', isRadar: d.kind === 'radar',
        on: onOf(i), titleClass: 'ii-h' + (d.kind === 'radar' ? ' ii-tex-l' : ''),
        boxRx: (ph ? 22 / 342 * 100 : 32 / 440 * 100).toFixed(2), boxRy: (ph ? 22 / 260 * 100 : 32 / 440 * 100).toFixed(2),
        fg, fgFaint, eyebrow: d.eyebrow, title: d.title, line: d.line
      };
      o.hasFrame = k > 2;
      Object.assign(o, (() => { const f = fxOf(i); return { fxWrap: f.fxWrap, strips: f.strips, bands: f.bands, shards: f.shards, hasDraw: f.hasDraw, drawColor: f.drawColor, drawOff: f.drawOff, grainStyle: f.grainStyle }; })());
      if (d.kind === 'cal') {
        const lit = Math.floor(v * 30);
        o.calGrid = 'display:grid;grid-template-columns:repeat(7, minmax(0, 1fr));gap:' + (ph ? 6 : 10) + 'px;width:' + (ph ? 238 : 330) + 'px';
        o.cells = Array.from({ length: 28 }, (_, j) => 'aspect-ratio:1;border-radius:' + (ph ? 6 : 9) + 'px;border:1px solid ' + fgFaint + ';background:' + ([2, 4, 6, 9, 11, 13, 15, 16, 18, 20, 22, 23, 25, 27].indexOf(j) >= 0 && j < lit ? fg : 'transparent'));
      }
      if (k <= 2) {
        const asp = k === 2 ? 736 / 1041 : 0.8;
        const bh = ph ? Math.min((W - 48) / asp, H * 0.52) : Math.min(540, H * 0.56), bw = bh * asp;
        o.grid = 'position:relative;z-index:1;width:100%;max-width:1088px;display:flex;flex-direction:column;align-items:center;text-align:center;gap:' + (ph ? 28 : 40) + 'px';
        o.text = 'width:100%';
        o.eyeStyle = 'display:none';
        o.titleStyle = 'transition-delay:0.1s;margin:0;font-size:' + (ph ? 40 : 80) + 'px;font-weight:600;letter-spacing:-0.045em;line-height:1;color:' + fg;
        o.lineStyle = 'transition-delay:0.2s;margin:' + (ph ? 12 : 16) + 'px auto 0;max-width:' + (ph ? 320 : 780) + 'px;font-size:' + (ph ? 18 : 26) + 'px;line-height:1.3;color:' + fg;
        o.listStyle = 'display:none'; o.items = []; o.hasNote = false; o.isCal = false; o.isFilm = false; o.isCurve = false;
        if (k === 1) {
          // layered poster: photo eases out of a slow zoom, the headline drifts up faster, the bottom line rises in
          const e = sm(cl((top - (Pi(i) - H)) / (2 * H), 0, 1));
          const tw = bw * 0.74, th = tw * 718 / 1875, gw = bw * 0.565, gh = gw * 74 / 1586;
          o.isPoster = true;
          o.pPhoto = 'position:absolute;inset:0;background:url(/assets/poster-photo.webp) 50% 50% / cover no-repeat;transform:scale(' + (1.12 - 0.12 * e).toFixed(4) + ')';
          o.pType = 'position:absolute;left:50%;top:' + (bh * 0.059).toFixed(1) + 'px;width:' + tw.toFixed(1) + 'px;height:' + th.toFixed(1) + 'px;background:url(/assets/poster-type-top.webp) 50% 50% / 100% 100% no-repeat;transform:translate3d(-50%,' + ((0.5 - e) * 0.16 * bh).toFixed(1) + 'px,0)';
          o.pTag = 'position:absolute;left:50%;top:' + (bh * 0.875).toFixed(1) + 'px;width:' + gw.toFixed(1) + 'px;height:' + gh.toFixed(1) + 'px;background:url(/assets/poster-type-tag.webp) 50% 50% / 100% 100% no-repeat;transform:translate3d(-50%,' + ((0.5 - e) * 0.3 * bh).toFixed(1) + 'px,0);opacity:' + cl((e - 0.2) / 0.35, 0, 1).toFixed(3);
        }

        if (k === 1) {
          o.isPoster = false; o.isComp = true; o.box = 'display:none'; o.text = 'display:flex;flex-direction:column;align-items:center;width:100%';
          const eu = cl((top - (Pi(i) - H)) / (2 * H), 0, 1), u1 = sm(cl((eu - 0.3) / 0.3, 0, 1)), u2 = sm(cl((eu - 0.42) / 0.3, 0, 1));
          o.titleStyle = 'display:inline-block;transition-delay:0.1s;margin:0;padding-bottom:' + (ph ? 8 : 12) + 'px;font-size:' + (ph ? 40 : 80) + 'px;font-weight:600;letter-spacing:-0.045em;line-height:1;color:' + fg + ';background:linear-gradient(' + fg + ',' + fg + ') 0 100% / ' + (u1 * 100).toFixed(1) + '% ' + (ph ? 4 : 6) + 'px no-repeat';
          o.lineStyle = 'display:inline-block;transition-delay:0.2s;margin:' + (ph ? 12 : 16) + 'px auto 0;padding-bottom:8px;max-width:' + (ph ? 320 : 780) + 'px;font-size:' + (ph ? 18 : 26) + 'px;line-height:1.3;color:' + fg + ';background:repeating-linear-gradient(90deg,' + fg + ' 0 6px,transparent 6px 11px) 50% 100% / ' + (u2 * 100).toFixed(1) + '% 1px no-repeat';
          o.grid = 'position:absolute;left:0;right:0;top:' + (ph ? 72 : 84) + 'px;z-index:3;display:flex;flex-direction:column;align-items:center;text-align:center;padding:0 24px;box-sizing:border-box';
          const e = cl((top - (Pi(i) - H)) / (2 * H), 0, 1);
          const st = (a, b) => sm(cl((e - a) / (b - a), 0, 1));
          const a1 = st(0, 0.5), a2 = st(0.12, 0.55), a3 = st(0.25, 0.6), a4 = st(0.35, 0.7), a5 = st(0.45, 0.8);
          const pw = ph ? W * 1.08 : Math.min(W * 0.82, 1050) * 0.75, phh = pw * 1402 / 1122;
          const hy = ph ? H + 10 - phh * 0.645 : H * 0.5, pTop = hy - 0.355 * phh, pLeft = (W - pw) / 2;
          const tw = ph ? W * 0.86 : Math.min(W * 0.74, 940) * 0.88, th = tw * 200 / 1763, bTop = hy - th * 0.68;
          const dw = tw * 1223 / 1763, dh = dw * 52 / 1223, dTop = bTop - dh - th * (ph ? 0.28 : 0.3);
          const img = (u) => 'background:url(' + u + ') 50% 50% / 100% 100% no-repeat;';
          const box = (x, y, w, h) => 'position:absolute;left:' + x.toFixed(1) + 'px;top:' + y.toFixed(1) + 'px;width:' + w.toFixed(1) + 'px;height:' + h.toFixed(1) + 'px;';
          o.cWrap = 'position:absolute;inset:0;overflow:hidden;z-index:0;pointer-events:none';
          o.cDje = box((W - dw) / 2, dTop, dw, dh) + img('/assets/pt-dje.webp') + 'opacity:' + a3.toFixed(3) + ';transform:translate3d(0,' + ((1 - a3) * 14).toFixed(1) + 'px,0)';
          o.cBtb = box((W - tw) / 2, bTop, tw, th) + img('/assets/pt-btb.webp') + 'opacity:' + Math.min(1, a2 * 1.4).toFixed(3) + ';transform:translate3d(0,' + ((1 - a2) * th * 0.95).toFixed(1) + 'px,0)';
          o.cPhoto = box(pLeft, pTop, pw, phh) + img('/assets/poster-cut.webp') + '-webkit-mask-image:linear-gradient(90deg, transparent 0%, #000 14%, #000 86%, transparent 100%);mask-image:linear-gradient(90deg, transparent 0%, #000 14%, #000 86%, transparent 100%);transform:translate3d(0,' + ((1 - a1) * 0.08 * H).toFixed(1) + 'px,0) scale(' + (1.06 - 0.06 * a1).toFixed(4) + ');transform-origin:50% 40%';
          if (ph) {
            const nw = tw * 0.45, nh = nw * 87 / 731, gw = W - 40, gh = gw * 39 / 1376;
            o.cTn = box((W - nw) / 2, H - 96, nw, nh) + img('/assets/pt-tn-w.webp') + 'opacity:' + a4.toFixed(3) + ';transform:translate3d(0,' + ((1 - a4) * 20).toFixed(1) + 'px,0)';
            o.cTag = box((W - gw) / 2, H - 58, gw, gh) + img('/assets/pt-tag-w.webp') + 'opacity:' + a5.toFixed(3) + ';transform:translate3d(0,' + ((1 - a5) * 16).toFixed(1) + 'px,0)';
          } else {
            const colX = W / 2 + pw * 0.135 + 24, nw = Math.min(300, W / 2 + tw / 2 - colX), nh = nw * 87 / 731, gw = Math.min(420, W - 48 - colX), gh = gw * 39 / 1376;
            o.cTn = box(colX, bTop + th + 16, nw, nh) + img('/assets/pt-tn.webp') + 'opacity:' + a4.toFixed(3) + ';transform:translate3d(' + ((1 - a4) * 40).toFixed(1) + 'px,0,0)';
            o.cTag = box(colX, bTop + th + 16 + nh + 18, gw, gh) + img('/assets/pt-tag.webp') + 'opacity:' + a5.toFixed(3) + ';transform:translate3d(' + ((1 - a5) * 40).toFixed(1) + 'px,0,0)';
          }
        }
        o.box = 'transition-delay:0.3s;flex:none;width:' + bw.toFixed(0) + 'px;height:' + bh.toFixed(0) + 'px;position:relative;overflow:hidden;border-radius:' + (ph ? 18 : 28) + 'px;background:' + (k === 1 ? '#f2f2f2' : '#0b0b0c') + ' url(' + (k === 2 ? '/assets/move-poster.webp' : k === 0 ? '/assets/brand-photo-full.webp' : 'about:blank') + ') 50% 50% / cover no-repeat';
        if (o.isComp) o.box = 'display:none';

        if (k === 2) {
          const bh2 = ph ? Math.min((W - 40) / 0.72, H * 0.6) : Math.min(560, H - 300), bw2 = bh2 * 0.72;
          o.grid = 'position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;text-align:center;gap:' + (ph ? 14 : 18) + 'px';
          o.text = 'display:contents';
          o.titleStyle = 'order:1;transition-delay:0.1s;margin:0;font-size:' + (ph ? 40 : 80) + 'px;font-weight:600;letter-spacing:-0.045em;line-height:1;color:' + fg;
          o.lineStyle = 'order:3;transition-delay:0.2s;margin:' + (ph ? 2 : 4) + 'px auto 0;max-width:' + (ph ? Math.max(bw2, 300) : 680).toFixed(0) + 'px;font-size:' + (ph ? 14 : 16) + 'px;line-height:1.4;color:' + fg + ';opacity:0.8';
          o.box = 'order:2;transition-delay:0.3s;flex:none;width:' + bw2.toFixed(0) + 'px;height:' + bh2.toFixed(0) + 'px;position:relative;overflow:hidden;border-radius:' + (ph ? 18 : 24) + 'px;background:#ffffff';
          const e = cl((top - (Pi(i) - H)) / (2 * H), 0, 1);
          const st = (a, b) => sm(cl((e - a) / (b - a), 0, 1));
          const a1 = st(0, 0.5), a2 = st(0.12, 0.55), a3 = st(0.3, 0.72);
          const bwW = bw2 * 0.98, bwH = bwW * 414 / 1103;
          const wh = bh2 * 0.75, ww = wh * 764 / 1133;
          o.isPoster = true;
          o.pPhoto = 'position:absolute;left:' + (bw2 * 0.02).toFixed(1) + 'px;top:' + (bh2 * 0.077).toFixed(1) + 'px;width:' + bwW.toFixed(1) + 'px;height:' + bwH.toFixed(1) + 'px;background:url(/assets/mtm-branding.webp) 50% 50% / 100% 100% no-repeat;opacity:' + Math.min(1, a2 * 1.4).toFixed(3) + ';transform:translate3d(0,' + ((1 - a2) * bwH * 0.55).toFixed(1) + 'px,0)';
          o.pType = 'position:absolute;left:' + ((bw2 - ww) / 2 - bw2 * 0.02).toFixed(1) + 'px;top:' + (bh2 * 0.235).toFixed(1) + 'px;width:' + ww.toFixed(1) + 'px;height:' + wh.toFixed(1) + 'px;background:url(/assets/mtm-cut.webp) 50% 50% / 100% 100% no-repeat;opacity:' + Math.min(1, a1 * 1.5).toFixed(3) + ';transform:translate3d(0,' + ((1 - a1) * 0.1 * bh2).toFixed(1) + 'px,0)';
          const lw = (bw2 * 0.305 * a3), vh = (bh2 * 0.185 * a3);
          o.pTag = 'position:absolute;inset:0;background-image:linear-gradient(#000,#000),linear-gradient(#000,#000);background-repeat:no-repeat;background-size:' + lw.toFixed(1) + 'px 2px,2px ' + vh.toFixed(1) + 'px;background-position:' + (bw2 * 0.695).toFixed(1) + 'px ' + (bh2 * 0.038).toFixed(1) + 'px,' + (bw2 * 0.947).toFixed(1) + 'px ' + (bh2 * 0.715).toFixed(1) + 'px';
        }
      }

        if (k === 3) {
          o.isHands = true; o.grid = 'display:none'; o.hxOn = onOf(i);
          const s = ph ? 1.05 : W / 736, ox = W / 2 - 380 * s, tp = H * 0.5 - 390 * s, sh = Math.round(8 * s);
          const px = (v) => v.toFixed(1) + 'px';
          o.hxStage = 'position:absolute;inset:0;overflow:hidden;background:#000000;z-index:1';
          o.hxL = 'position:absolute;left:' + px(ox) + ';top:' + px(tp) + ';width:' + px(380 * s) + ';height:' + px(736 * s) + ';--sh:' + sh + 'px';
          o.hxR = 'position:absolute;left:' + px(ox + 380 * s) + ';top:' + px(tp) + ';width:' + px(356 * s) + ';height:' + px(736 * s) + ';--sh:-' + sh + 'px';
          o.hxC = 'left:' + px(W / 2) + ';top:' + px(tp + 385 * s);
          const wx = ox + 273 * s, wy = tp + 286 * s, ww = 225 * s, wh = 165 * s, bw = Math.max(3, 3 * s);
          o.hxW = 'left:' + px(wx) + ';top:' + px(wy) + ';width:' + px(ww) + ';height:' + px(wh) + ';border-width:' + px(bw);
          o.hxBar = 'height:' + px(16 * s) + ';border-bottom-width:' + px(bw) + ';padding:0 ' + px(5 * s) + ';font-size:' + px(Math.max(9, 7 * s));
          const fs = ph ? 24 : 46, cxh = wx + ww / 2, hdTop = wy - (ph ? 46 : 86), tw = fs * 14.35;
          o.hxHd = 'position:absolute;left:' + px(cxh) + ';top:' + px(hdTop) + ';transform:translateX(-50%);display:flex;align-items:center;gap:' + (ph ? 6 : 10) + 'px;white-space:nowrap';
          o.hxH2 = 'font-size:' + fs + 'px';
          o.hxBlk = 'width:' + px(fs * 0.3) + ';height:' + px(fs * 0.83);
          o.hxCur = 'left:' + px(cxh + tw / 2 - tw * 0.121) + ';top:' + px(hdTop + fs * 0.43) + ';width:' + px(fs * 0.48) + ';height:' + px(fs * 0.7);
          o.hxClk = 'left:' + px(cxh + tw / 2 - tw * 0.121) + ';top:' + px(hdTop + fs * 0.43);
          o.hxSub = 'top:' + px(H * (ph ? 0.78 : 0.84)) + ';padding:0 ' + (ph ? 20 : 40) + 'px;font-size:' + (ph ? 19 : 30) + 'px;line-height:1.25';
          o.hxSubCur = 'width:' + px(ph ? 9 : 13) + ';height:' + px(ph ? 16 : 24) + ';vertical-align:' + (ph ? '-2px' : '-3px');
        }

        if (k === 4) {
          const sh = ph ? 360 : Math.max(300, Math.min(H * 0.9, (W - 64 - 320 - 260 - 56) * 970 / 854)), sc = sh / 970;
          o.isPuppet = true; o.isRadar = false; o.hasFrame = false;
          o.box = 'transition-delay:0.3s;flex:none;position:relative;overflow:hidden;width:' + (854 * sc).toFixed(0) + 'px;height:' + sh.toFixed(0) + 'px;background:transparent;-webkit-mask-image:radial-gradient(ellipse 72% 70% at 50% 42%,#000 62%,transparent 100%);mask-image:radial-gradient(ellipse 72% 70% at 50% 42%,#000 62%,transparent 100%)';
          o.pupStage = 'position:absolute;left:0;top:0;width:854px;height:970px;transform-origin:0 0;transform:scale(' + sc.toFixed(4) + ')';
          // only the title (left), the animation (middle) and the line (right); phones stack them
          o.text = 'display:contents'; o.eyeStyle = 'display:none'; o.listStyle = 'display:none'; o.items = []; o.hasNote = false;
          o.grid = 'position:relative;z-index:1;width:100%;display:flex;flex-direction:' + (ph ? 'column' : 'row') + ';align-items:center;justify-content:center;gap:' + (ph ? 16 : 28) + 'px;padding:0 ' + (ph ? 20 : 32) + 'px;box-sizing:border-box';
          o.titleStyle = 'order:1;flex:' + (ph ? 'none' : '0 0 auto') + ';margin:0;text-align:' + (ph ? 'center' : 'right') + ';white-space:nowrap;font-size:' + (ph ? 40 : 64) + 'px;font-weight:600;letter-spacing:-0.045em;line-height:1;transition-delay:0.1s';
          o.box += ';order:2';
          o.lineStyle = 'order:3;flex:' + (ph ? 'none' : '0 0 260px') + ';margin:0;max-width:' + (ph ? 320 : 300) + 'px;text-align:' + (ph ? 'center' : 'left') + ';font-size:' + (ph ? 18 : 24) + 'px;line-height:1.35;color:#ffffff;transition-delay:0.2s';
        }
      if (d.kind === 'film' && k !== 1) {
        const fw = ph ? 132 : 210, fh = fw * 16 / 9;
        o.frame = 'position:relative;width:' + fw + 'px;height:' + Math.min(fh, ph ? 230 : 380).toFixed(0) + 'px';
        const arm = ph ? 18 : 28, w2 = '2px solid ' + fg;
        const cr = (pos) => 'position:absolute;width:' + arm + 'px;height:' + arm + 'px;' + pos;
        o.cTL = cr('left:0;top:0;border-left:' + w2 + ';border-top:' + w2); o.cTR = cr('right:0;top:0;border-right:' + w2 + ';border-top:' + w2);
        o.cBL = cr('left:0;bottom:0;border-left:' + w2 + ';border-bottom:' + w2); o.cBR = cr('right:0;bottom:0;border-right:' + w2 + ';border-bottom:' + w2);
        o.recDot = 'width:8px;height:8px;border-radius:4px;background:' + fg;
        o.recText = 'font-size:10px;font-weight:600;letter-spacing:0.14em;color:' + fg;
        const fr = Math.floor(v * 24 * 30);
        const pad = (n) => String(n).padStart(2, '0');
        o.tc = '00:' + pad(Math.floor(fr / 24)) + ':' + pad(fr % 24);
        o.timecode = 'position:absolute;left:0;right:0;bottom:14px;text-align:center;font-size:12px;font-weight:600;letter-spacing:0.08em;font-variant-numeric:tabular-nums;color:' + fg;
      }
      if (d.kind === 'curve') {
        const t = easeIO(v);
        o.dash = (480 * (1 - t)).toFixed(1);
        const u = 1 - t;
        o.bx = (u * u * u * 30 + 3 * u * u * t * 140 + 3 * u * t * t * 150 + t * t * t * 370).toFixed(1);
        o.by = (u * u * u * 330 + 3 * u * u * t * 330 + 3 * u * t * t * 70 + t * t * t * 70).toFixed(1);
      }
      if (d.kind === 'bars') {
        o.barRow = 'display:flex;align-items:flex-end;gap:' + (ph ? 10 : 16) + 'px;height:' + (ph ? 170 : 280) + 'px';
        o.bars = [0.22, 0.3, 0.38, 0.5, 0.62, 0.78, 1].map((hh, j) => { const g = easeOut(cl((v - j * 0.06) / 0.4, 0, 1)); return 'width:' + (ph ? 18 : 28) + 'px;height:' + (hh * g * 100).toFixed(1) + '%;border-radius:' + (ph ? 5 : 8) + 'px ' + (ph ? 5 : 8) + 'px 0 0;background:' + (j === 6 ? fg : fgFaint); });
      }
      if (d.kind === 'radar') {
        o.rings = [0.3, 0.6, 0.9].map((s) => 'position:absolute;left:50%;top:50%;width:' + (s * 100) + '%;aspect-ratio:1;border-radius:50%;border:1px solid ' + fgFaint + ';transform:translate(-50%,-50%) scale(' + (0.6 + 0.4 * easeOut(v)).toFixed(3) + ')');
        o.pings = [[0.22, 0.3], [0.74, 0.24], [0.8, 0.66], [0.3, 0.78], [0.52, 0.12], [0.12, 0.56]].map((pp, j) => { const a = cl((v - 0.15 - j * 0.1) / 0.15, 0, 1); return 'position:absolute;left:' + (pp[0] * 100) + '%;top:' + (pp[1] * 100) + '%;width:10px;height:10px;border-radius:5px;background:' + fg + ';transform:translate(-50%,-50%) scale(' + a.toFixed(2) + ')'; });
        o.core = 'position:absolute;left:50%;top:50%;width:22px;height:22px;border-radius:11px;background:' + fg + ';transform:translate(-50%,-50%)';
      }
      return o;
    });
    const rvA = (i) => arrive(i) > 0 ? lift(i) : rv(i);
    const rv0 = rvA(0), rvClose = rvA(6) + 'position:relative;z-index:1;', rvForm = rvA(7) + 'position:relative;z-index:1;width:100%;max-width:720px';
    const c6 = fxOf(6), c7 = fxOf(7), on0 = onOf(0), on6 = onOf(6), on7 = onOf(7);
    const centered = 'display:flex;align-items:center;justify-content:center;text-align:center;padding:0 24px;box-sizing:border-box;height:' + H + 'px;';
    
    // We build brands: zoom in, then the page parts down the middle like lift doors onto A plan for every post.
    const tb = (top - Pi(0)) / H;
    const sgb = (a, b) => cl((tb - a) / (b - a), 0, 1), smb = (x) => x * x * (3 - 2 * x);
    const zoomT = smb(sgb(0.4, 1.1)), openT = smb(sgb(1.1, 2.0));
    const brZoom = 'position:absolute;inset:0;overflow:hidden;transform:scale(' + (1 + (ph ? 0.12 : 0.22) * zoomT).toFixed(4) + ')';
    const door = (side) => 'position:absolute;top:0;bottom:0;' + side + ':0;width:50.1%;overflow:hidden;background:#ffffff;box-shadow:inset ' + (side === 'left' ? '-1px' : '1px') + ' 0 0 rgba(0,0,0,' + (0.25 * zoomT * (1 - openT)).toFixed(3) + ');transform:translate3d(' + ((side === 'left' ? -1 : 1) * openT * 101).toFixed(2) + '%,0,0);visibility:' + (openT >= 1 ? 'hidden' : 'visible');
    const brDoorL = door('left'), brDoorR = door('right');
    const doorIn = (x) => 'position:absolute;top:0;bottom:0;left:' + x.toFixed(1) + 'px;width:' + W + 'px;display:flex;align-items:center;justify-content:center;text-align:center;padding:0 24px;box-sizing:border-box';
    const brDoorInL = doorIn(0), brDoorInR = doorIn(-W * 0.499);
    const brLift = arrive(0) > 0 ? lift(0) : '';
    const secBrands = enter(0) + centered + 'background:transparent;color:#000000;margin-top:-' + H + 'px;z-index:12';
    const secClose = enter(6) + centered + 'z-index:8;background:' + bgOf(6) + ';color:#000000';
    const secForm = enter(7) + 'z-index:9;background:' + bgOf(7) + ';min-height:' + this.K.FH + 'px;color:#ffffff;display:flex;align-items:center;justify-content:center;padding:' + this.K.FPAD + 'px ' + this.K.FSIDE + 'px;box-sizing:border-box';
    const formTop = T + 7 * H;
    const toForm = this.toForm;


    // ---- Tech road scenes (white-led; Futuristic AI is the one black scene)
    const tr = (() => {
      const y = this.state.top, R = {};
      const e3 = (x) => 1 - Math.pow(1 - x, 3), s2 = (x) => x * x * (3 - 2 * x);
      const seg = (p, a, b) => cl((p - a) / (b - a), 0, 1);
      const S = { A: 9 * H, B: 20 * H, C: 24 * H, D: 27 * H, E: 30.4 * H, F: 33.8 * H }, L = { A: 12, B: 5, C: 4, D: 4.4, E: 4.4, F: 4.4 };
      const AN = { D: 2.2, E: 2.2, F: 2.2 };
      const prog = (k) => cl((y - S[k]) / ((AN[k] || (L[k] - 1)) * H), 0, 1);
      const arrive = (k) => cl((S[k] - y) / H, 0, 1);          // 1 below the screen, 0 when it reaches the top
      const order = ['A', 'B', 'C', 'D', 'E', 'F'];
      const nextUnder = (k) => { const i = order.indexOf(k); const nk = order[i + 1]; const pinEnd = S[k] + (L[k] - 1) * H; return nk ? s2(cl((y - (pinEnd - H)) / H, 0, 1)) : s2(cl((y - (pinEnd - H)) / H, 0, 1)); };
      const sec = (k, bg, z, edge) => 'position:relative;z-index:' + z + ';height:' + (L[k] * H) + 'px;margin-top:-' + H + 'px;background:' + bg + ';' + (edge || '');
      const stage = (k, bg, extra) => { const u = nextUnder(k); return 'position:sticky;top:0;height:' + H + 'px;overflow:hidden;background:' + bg + ';' + (extra || '') + 'transform:scale(' + (1 - 0.05 * u).toFixed(4) + ');opacity:' + (1 - 0.6 * u).toFixed(3) + ';'; };
      const eyebrow = (c) => 'margin:0 0 14px;font-size:' + (ph ? 11 : 13) + 'px;font-weight:600;letter-spacing:0.16em;color:' + c;
      const h2 = (c, big) => 'margin:0;font-size:' + (ph ? (big ? 44 : 34) : (big ? 96 : 64)) + 'px;font-weight:600;letter-spacing:-0.045em;line-height:0.95;color:' + c;
      const lead = (c) => 'margin:16px 0 0;font-size:' + (ph ? 17 : 21) + 'px;line-height:1.4;color:' + c;
      const rise = (t, d) => 'opacity:' + t.toFixed(3) + ';transform:translate3d(0,' + ((1 - t) * (d || 28)).toFixed(1) + 'px,0);';

      // A. Your Brand: a real-looking site builds in and holds; a paper page slides over with the market price;
      //    then ₹4,999 punches through the paper: it bulges, cracks spread, and the flaps burst open, slowly.
      const pA = prog('A');
      const grow = e3(seg(pA, 0, 0.08));
      const siteIn = seg(pA, 0.02, 0.14);
      const browse = s2(seg(pA, 0.14, 0.3));
      const slide = s2(seg(pA, 0.32, 0.4));
      const mk = e3(seg(pA, 0.38, 0.44));
      const crack = s2(seg(pA, 0.5, 0.56));
      const tear = seg(pA, 0.56, 0.76);
      const burst = tear;
      const fTop = ph ? 56 : 84;
      const fw = ph ? W : W - 96, fh = ph ? H - fTop : H - fTop - 32;
      const sc0 = ph ? 0.82 : 0.62;
      const sc = sc0 + (1 - sc0) * grow;
      R.secA = sec('A', '#000000', 2);
      R.stageA = stage('A', '#000000');
      R.frame = 'position:absolute;left:50%;top:' + (fTop + fh / 2).toFixed(0) + 'px;width:' + fw.toFixed(0) + 'px;height:' + fh.toFixed(0) + 'px;transform:translate(-50%,-50%) scale(' + sc.toFixed(4) + ');border-radius:' + (ph ? 16 * (1 - grow) + 2 : 16 - 4 * grow).toFixed(1) + 'px;background:#000000;border:1px solid rgba(255,255,255,0.18);overflow:hidden;display:flex;flex-direction:column;z-index:2;visibility:' + (slide >= 1 ? 'hidden' : 'visible');
      R.bar = 'display:flex;align-items:center;gap:6px;height:30px;padding:0 12px;border-bottom:1px solid rgba(255,255,255,0.12);flex:none;background:#0d0d0d';
      R.dot = 'width:9px;height:9px;border-radius:5px;background:rgba(255,255,255,0.25)';
      R.url = 'margin-left:10px;font-size:11px;color:#ffffff;opacity:0.6';
      R.live = 'margin-left:auto;font-size:10px;font-weight:600;letter-spacing:0.12em;color:#ffffff;opacity:' + seg(pA, 0.1, 0.14).toFixed(2);
      R.viewport = 'position:relative;flex:1;overflow:hidden';
      const siteH = ph ? 1180 : 1080;
      R.site = 'position:absolute;left:0;right:0;top:0;height:' + siteH + 'px;transform:translate3d(0,' + (-(siteH - fh + 30) * browse).toFixed(1) + 'px,0);color:#ffffff';
      const inT = (a, b) => e3(cl((siteIn - a) / (b - a), 0, 1));
      R.nav = 'display:flex;align-items:center;gap:20px;height:56px;padding:0 ' + (ph ? 16 : 32) + 'px;border-bottom:1px solid rgba(255,255,255,0.12);' + rise(inT(0, 0.3), 10);
      R.logo = 'font-size:' + (ph ? 12 : 14) + 'px;font-weight:700;letter-spacing:0.22em';
      R.navLinks = 'flex:1;text-align:center;font-size:13px;' + (ph ? 'display:none' : '');
      R.cart = 'margin-left:auto;font-size:13px;font-weight:600';
      R.hero = 'display:flex;' + (ph ? 'flex-direction:column;gap:18px;padding:22px 16px 26px' : 'gap:32px;align-items:center;padding:42px 32px 46px') + ';height:' + (ph ? 470 : 400) + 'px;box-sizing:border-box';
      R.heroL = 'flex:1;display:flex;flex-direction:column;gap:14px;min-width:0';
      R.kicker = 'font-size:11px;font-weight:600;letter-spacing:0.2em;' + rise(inT(0.1, 0.4), 12);
      R.siteH1 = 'display:flex;flex-wrap:wrap;column-gap:0.25em;font-size:' + (ph ? 40 : 66) + 'px;font-weight:600;letter-spacing:-0.045em;line-height:0.98';
      R.words = ['Made', 'to', 'be', 'remembered.'].map((w, i) => ({ t: w, style: 'display:inline-block;' + rise(inT(0.15 + i * 0.08, 0.45 + i * 0.08), 30) }));
      R.siteSub = 'font-size:' + (ph ? 14 : 16) + 'px;line-height:1.5;max-width:420px;opacity:' + (0.75 * inT(0.45, 0.7)).toFixed(3);
      R.btnA = 'display:inline-flex;align-items:center;height:40px;padding:0 18px;border-radius:20px;background:#ffffff;color:#000000;font-size:13px;font-weight:600;' + rise(inT(0.55, 0.8), 10);
      R.btnB = 'display:inline-flex;align-items:center;height:40px;padding:0 18px;border-radius:20px;border:1px solid #ffffff;font-size:13px;font-weight:600;' + rise(inT(0.6, 0.85), 10);
      const artT = inT(0.2, 0.75);
      R.heroArt = 'position:relative;flex:' + (ph ? 'none;height:190px' : '1;height:100%') + ';border-radius:22px;overflow:hidden;background:radial-gradient(120% 90% at 70% 20%, #2a2a2a 0%, #141414 50%, #070707 100%);opacity:' + artT.toFixed(3) + ';transform:scale(' + (0.94 + 0.06 * artT).toFixed(4) + ')';
      const bob = Math.sin(y / 180) * 6;
      R.orb = 'position:absolute;left:50%;top:44%;width:' + (ph ? 110 : 170) + 'px;height:' + (ph ? 110 : 170) + 'px;border-radius:50%;transform:translate(-50%,-50%) translateY(' + bob.toFixed(1) + 'px);background:radial-gradient(circle at 34% 30%, #ffffff 0%, #bdbdbd 38%, #4a4a4a 78%, #1a1a1a 100%)';
      R.ring = 'position:absolute;left:50%;top:44%;width:' + (ph ? 170 : 260) + 'px;height:' + (ph ? 46 : 70) + 'px;border-radius:50%;border:' + (ph ? 5 : 7) + 'px solid #d6d6d6;transform:translate(-50%,-50%) translateY(' + (bob * 0.6).toFixed(1) + 'px) rotate(-12deg);box-sizing:border-box';
      R.plinth = 'position:absolute;left:50%;bottom:12%;width:' + (ph ? 150 : 220) + 'px;height:' + (ph ? 18 : 26) + 'px;border-radius:50%;transform:translateX(-50%);background:radial-gradient(closest-side, rgba(255,255,255,0.18), rgba(255,255,255,0))';
      R.marquee = 'height:44px;display:flex;align-items:center;overflow:hidden;background:#ffffff;color:#000000;font-size:12px;font-weight:600;letter-spacing:0.16em;white-space:nowrap';
      R.marqueeTrack = 'display:inline-block;transform:translate3d(' + (-((y / 3) % 640)).toFixed(1) + 'px,0,0)';
      R.shopHead = 'display:flex;justify-content:space-between;align-items:baseline;padding:30px ' + (ph ? 16 : 32) + 'px 14px';
      R.shopTitle = 'font-size:' + (ph ? 22 : 28) + 'px;font-weight:600;letter-spacing:-0.03em';
      R.shopLink = 'font-size:13px;font-weight:600';
      R.grid = 'display:grid;grid-template-columns:repeat(' + (ph ? 2 : 4) + ', minmax(0, 1fr));gap:14px;padding:0 ' + (ph ? 16 : 32) + 'px';
      const SH = ['border-radius:50%;width:56%;aspect-ratio:1;background:radial-gradient(circle at 35% 30%, #fff, #9a9a9a 60%, #2b2b2b)', 'width:46%;aspect-ratio:1;border-radius:50%;border:9px solid #e2e2e2;box-sizing:border-box', 'width:34%;aspect-ratio:0.55;border-radius:40% 40% 12px 12px;background:linear-gradient(90deg, #2a2a2a, #8d8d8d 45%, #2a2a2a)', 'width:52%;aspect-ratio:1;transform:rotate(45deg);border-radius:14px;background:linear-gradient(135deg, #ffffff, #7a7a7a)'];
      const PR = [['Moon Pendant', '₹2,450'], ['Halo Ring', '₹1,890'], ['Ember Vase', '₹3,200'], ['Prism Studs', '₹1,250']];
      R.prods = PR.map((p, i) => { const tt = inT(0.4 + i * 0.1, 0.75 + i * 0.06); return { name: p[0], price: p[1], card: 'display:flex;flex-direction:column;gap:6px;' + rise(tt, 24), art: 'height:' + (ph ? 130 : 170) + 'px;border-radius:16px;background:#151515;display:flex;align-items:center;justify-content:center', shape: SH[i], nameS: 'font-size:14px;font-weight:600', priceS: 'font-size:13px;opacity:0.7' }; });
      R.statement = 'margin:34px ' + (ph ? 16 : 32) + 'px 0;padding:' + (ph ? '26px 20px' : '40px 44px') + ';border-radius:22px;background:#ffffff;color:#000000;display:flex;flex-direction:column;gap:14px';
      R.stmtText = 'font-size:' + (ph ? 20 : 30) + 'px;font-weight:600;letter-spacing:-0.03em;line-height:1.2';
      R.stars = 'font-size:13px;opacity:0.8';

      // The paper page slides up over the site and holds the market price.
      R.paperWrap = 'position:absolute;inset:0;z-index:3;transform:translate3d(0,' + ((1 - slide) * 102).toFixed(2) + '%,0);visibility:' + (slide <= 0 || tear >= 1 ? 'hidden' : 'visible');
      R.paperFace = 'position:absolute;inset:0;background:#000000;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 24px';
      R.marketLbl = 'margin:0 0 10px;font-size:' + (ph ? 11 : 14) + 'px;font-weight:600;letter-spacing:0.18em;color:#ffffff;' + rise(mk, 20);
      R.marketPrice = 'margin:0;font-size:' + (ph ? 72 : 160) + 'px;font-weight:600;letter-spacing:-0.05em;line-height:1;color:#ffffff;' + rise(mk, 30);
      R.marketSub = 'margin:12px 0 0;font-size:' + (ph ? 16 : 22) + 'px;color:#ffffff;' + rise(mk, 20);
      // Tear: a jagged rip opens down the middle, then the two halves pull apart and fall away, slowly.
      const pts = [];
      for (let j = 0; j <= 18; j++) { const yy = j / 18 * 100; const jag = (j % 2 ? 1 : -1) * (ph ? 2.2 : 1.4) * (0.6 + 0.4 * Math.abs(Math.sin(j * 1.7))); pts.push([50 + jag + Math.sin(j * 0.9) * 1.2, yy]); }
      const tearT = s2(tear);
      R.halves = [0, 1].map((side) => {
        const dir = side ? 1 : -1;
        const edge = side ? pts.map((p) => p[0].toFixed(2) + '% ' + p[1].toFixed(2) + '%').concat(['100% 100%', '100% 0%']) : ['0% 0%'].concat(pts.map((p) => p[0].toFixed(2) + '% ' + p[1].toFixed(2) + '%')).concat(['0% 100%']);
        const dx = dir * (crack * 12 + tearT * W * 0.75), dy = tearT * H * (0.08 + side * 0.05), rot = dir * (crack * 0.8 + tearT * 9);
        return 'position:absolute;inset:0;clip-path:polygon(' + edge.join(', ') + ');transform:translate3d(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px,0) rotate(' + rot.toFixed(2) + 'deg);transform-origin:' + (side ? '100% 100%' : '0% 100%') + ';opacity:' + (1 - seg(tear, 0.7, 1)).toFixed(3);
      });
      // ₹4,999 punches through the hole and comes forward, then holds.
      const punch = seg(pA, 0.6, 0.74), pe = e3(punch);
      const popE = punch <= 0 ? 0.25 : 0.25 + 0.75 * pe + 0.08 * Math.sin(Math.PI * punch) * (1 - punch);
      R.heroCopy = 'position:absolute;left:0;right:0;top:50%;z-index:1;transform:translateY(-50%) scale(' + popE.toFixed(4) + ');text-align:center;padding:0 24px;pointer-events:none;opacity:' + cl(punch * 4, 0, 1).toFixed(3);
      R.eyebrowA = eyebrow('#ffffff');
      R.priceH = 'margin:0;font-size:' + (ph ? 96 : 220) + 'px;font-weight:600;letter-spacing:-0.055em;line-height:0.95';
      R.leadA = lead('#ffffff');
      R.vsA = 'margin:18px 0 0;font-size:' + (ph ? 14 : 17) + 'px;color:#ffffff;opacity:' + (0.7 * seg(pA, 0.76, 0.82)).toFixed(3);
      R.aDark = true;

      // B. Pick your level: 8 packages on a sideways track, climbing like a ladder.
      const pB = prog('B'), aB = arrive('B');
      const PK = [
        ['01', 'Launchpad', 'Clean, responsive website: core pages, contact details, mobile-friendly.', 'Like: WBTSS (Sahosava)', '₹4,999', 'START HERE'],
        ['02', 'Orbit', 'Custom design with richer styling, animations and interactive sections.', 'Like: adhirajsingh.in', '₹10,000', ''],
        ['03', 'Event Horizon', 'Cinematic 3D website: real-time 3D scenes, animated video and sound.', 'Like: our black hole site', '₹15,000', ''],
        ['04', 'Constellation', 'Catalogue website: products by category, detail pages, enquiry button.', 'No cart or online payment', '₹15,000', ''],
        ['05', 'Supernova', 'Everything in Event Horizon plus 3D objects and playable 2D games.', '', '₹20,000', ''],
        ['06', 'Starport', 'Online store: product catalogue, orders and an admin panel.', '', '₹20,000', ''],
        ['07', 'Galaxy', 'Online store plus a branded storefront and a CRM for customers and leads.', 'Like: Sajawat Jewellery', '₹25,000', 'POPULAR'],
        ['08', 'Infinity', 'Fully custom build, scoped and quoted for you.', 'Quoted per project', '₹30,000+', '']
      ];
      const cw = ph ? Math.min(280, W - 80) : 340, ch = ph ? 360 : 420, gap = ph ? 14 : 24;
      const trackW = PK.length * cw + (PK.length - 1) * gap;
      const startX = ph ? 24 : W * 0.38, endX = W - (ph ? 24 : 64) - trackW;
      const tx = startX + (endX - startX) * s2(seg(pB, 0.06, 0.75));
      R.secB = sec('B', '#ffffff', 3, 'border-top-left-radius:' + (48 * aB).toFixed(1) + 'px;border-top-right-radius:' + (48 * aB).toFixed(1) + 'px;clip-path:inset(0 ' + (5 * aB).toFixed(2) + '% 0 ' + (5 * aB).toFixed(2) + '% round ' + (48 * aB).toFixed(1) + 'px ' + (48 * aB).toFixed(1) + 'px 0 0);');
      R.stageB = stage('B', '#ffffff');
      const headOut = s2(seg(pB, 0.02, 0.3));
      R.headB = 'position:absolute;left:' + (ph ? 24 : 64) + 'px;top:' + (ph ? 70 : 96) + 'px;' + (ph ? 'right:24px;' : 'width:' + (W * 0.3).toFixed(0) + 'px;') + 'opacity:' + (ph ? (1 - headOut).toFixed(3) : (1 - 0.0 * headOut).toFixed(3)) + ';z-index:1';
      R.eyebrowB = eyebrow('#000000'); R.h2B = h2('#000000'); R.subB = lead('#000000');
      R.track = 'position:absolute;top:' + (ph ? H * 0.5 - ch / 2 + 40 : H * 0.5 - ch / 2 + 30).toFixed(0) + 'px;left:0;height:' + ch + 'px;width:' + trackW + 'px;transform:translate3d(' + tx.toFixed(1) + 'px,0,0);display:flex;gap:' + gap + 'px;align-items:flex-end';
      R.pk = PK.map((p, i) => {
        const dark = i === 7;
        const fg = dark ? '#ffffff' : '#000000';
        const climb = (ph ? 6 : 12) * i;
        const inT = e3(seg(pB, 0.0 + i * 0.03, 0.18 + i * 0.03));
        return {
          n: p[0], name: p[1], desc: p[2], ref: p[3], price: p[4], tag: p[5],
          style: 'flex:none;width:' + cw + 'px;height:' + (ch - 7 * (ph ? 6 : 12) + climb) + 'px;box-sizing:border-box;padding:' + (ph ? 20 : 26) + 'px;border-radius:24px;display:flex;flex-direction:column;gap:10px;background:' + (dark ? '#000000' : '#ffffff') + ';border:1px solid ' + (dark ? '#000000' : 'rgba(0,0,0,0.22)') + ';' + rise(inT, 60),
          numStyle: 'font-size:11px;font-weight:600;letter-spacing:0.16em;color:' + fg,
          tagStyle: 'font-size:10px;font-weight:600;letter-spacing:0.14em;color:' + fg,
          nameStyle: 'margin:6px 0 0;font-size:' + (ph ? 26 : 32) + 'px;font-weight:600;letter-spacing:-0.03em;line-height:1;color:' + fg,
          descStyle: 'margin:0;font-size:' + (ph ? 14 : 15) + 'px;line-height:1.45;color:' + fg,
          refStyle: 'margin:0;font-size:12px;color:' + fg + ';opacity:0.7',
          priceStyle: 'margin:0;font-size:' + (ph ? 30 : 38) + 'px;font-weight:600;letter-spacing:-0.03em;color:' + fg
        };
      });
      R.progB = 'position:absolute;left:' + (ph ? 24 : 64) + 'px;right:' + (ph ? 24 : 64) + 'px;bottom:' + (ph ? 28 : 40) + 'px;height:2px;background:rgba(0,0,0,0.12)';
      R.progFill = 'height:100%;background:#000000;transform-origin:0 50%;transform:scaleX(' + s2(seg(pB, 0.06, 0.75)).toFixed(4) + ')';

      // C. How we work: a rail draws down and lights each step.
      const pC = prog('C'), aC = arrive('C');
      const STEPS = [['Tell us', 'Fill the form or message us on WhatsApp.'], ['Design', 'We design it. You approve every screen.'], ['Build', 'We build, test and polish it on every device.'], ['Launch', 'Your brand goes live. We stay on call.']];
      const railT = s2(seg(pC, 0.04, 0.48));
      R.secC = sec('C', '#000000', 4, 'border-top:' + (aC > 0 && aC < 1 ? '2px solid rgba(255,255,255,' + (1 - aC).toFixed(2) + ')' : '0') + ';');
      R.stageC = stage('C', '#000000', 'display:flex;align-items:center;justify-content:center;');
      R.wrapC = 'width:100%;max-width:1088px;box-sizing:border-box;padding:0 ' + (ph ? 24 : 64) + 'px;display:flex;' + (ph ? 'flex-direction:column;gap:36px' : 'gap:96px;align-items:center') + ';' + rise(1 - aC, 60);
      R.headC = ph ? '' : 'flex:1';
      R.eyebrowC = eyebrow('#ffffff'); R.h2C = h2('#ffffff');
      R.stepsC = 'position:relative;flex:1;display:flex;flex-direction:column;gap:' + (ph ? 26 : 40) + 'px;padding-left:4px';
      R.railC = 'position:absolute;left:' + (ph ? 21 : 25) + 'px;top:24px;bottom:24px;width:2px;background:rgba(255,255,255,0.12)';
      R.railFill = 'width:100%;height:100%;background:#ffffff;transform-origin:50% 0;transform:scaleY(' + railT.toFixed(4) + ')';
      R.steps = STEPS.map((s, i) => { const on = railT >= i / 3 - 0.001; const t = e3(seg(pC, 0.04 + i * 0.11, 0.15 + i * 0.11)); const d = ph ? 40 : 48; return { n: String(i + 1), t: s[0], d: s[1], row: 'position:relative;display:flex;gap:' + (ph ? 16 : 22) + 'px;align-items:center;' + rise(Math.max(t, 0.25), 16), dot: 'flex:none;width:' + d + 'px;height:' + d + 'px;border-radius:' + d / 2 + 'px;display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:600;border:2px solid #ffffff;transition:background .5s cubic-bezier(.16,1,.3,1),color .5s cubic-bezier(.16,1,.3,1),transform .4s cubic-bezier(.34,1.56,.64,1);background:' + (on ? '#ffffff' : '#000000') + ';color:' + (on ? '#000000' : '#ffffff') + ';transform:scale(' + (on ? 1 : 0.9) + ')', text: 'display:flex;flex-direction:column;gap:4px', tStyle: 'margin:0;font-size:' + (ph ? 20 : 26) + 'px;font-weight:600;letter-spacing:-0.02em;color:#ffffff', dStyle: 'margin:0;font-size:' + (ph ? 14 : 16) + 'px;line-height:1.45;color:#ffffff;opacity:0.75' }; });

      // D. Websites That Rank: your result climbs the search results to #1.
      const pD = prog('D'), aD = arrive('D');
      const climbT = s2(seg(pD, 0.1, 0.75));
      const yourPos = 5 - climbT * 5;                       // 5 (sixth) -> 0 (first)
      R.secD = sec('D', '#ffffff', 5);
      R.stageD = stage('D', '#ffffff', 'display:flex;align-items:center;justify-content:center;');
      R.wrapD = 'width:100%;max-width:1088px;box-sizing:border-box;padding:0 ' + (ph ? 24 : 64) + 'px;display:flex;' + (ph ? 'flex-direction:column;gap:28px' : 'gap:80px;align-items:center') + ';transform:translate3d(0,' + (aD * 0.3 * H).toFixed(1) + 'px,0)';
      R.copyD = 'flex:1;min-width:0;' + rise(e3(seg(pD, 0.0, 0.2)) * (1 - aD * 0.5), 30);
      R.eyebrowD = eyebrow('#000000'); R.h2D = h2('#000000');
      R.pillsD = 'display:flex;flex-wrap:wrap;gap:10px;margin-top:22px';
      R.pillD = 'display:inline-flex;align-items:center;min-height:40px;padding:0 18px;border-radius:20px;border:1px solid #000000;font-size:15px;font-weight:600;color:#000000';
      R.noteD = 'margin:16px 0 0;font-size:12px;line-height:1.45;color:#000000;opacity:0.7;max-width:420px';
      R.serp = 'flex:1;min-width:0;width:100%;max-width:520px;display:flex;flex-direction:column;gap:14px';
      R.searchBox = 'display:flex;align-items:center;gap:10px;min-height:48px;padding:0 18px;border:1px solid rgba(0,0,0,0.3);border-radius:24px;font-size:15px;color:#000000';
      R.query = 'best ' + (ph ? 'service' : 'service near me');
      const rowH = ph ? 54 : 64;
      R.serpList = 'position:relative;height:' + (6 * rowH) + 'px';
      const others = ['Big Directory Listing', 'Competitor One', 'Competitor Two', 'Old Forum Post', 'Competitor Three'];
      R.results = [];
      for (let i = 0; i < 5; i++) { const pos = i < Math.ceil(yourPos) ? i : i + 1; const yy = (i >= yourPos ? i + 1 - Math.max(0, Math.min(1, yourPos - i)) * 0 : i); const shift = i >= Math.floor(yourPos) ? Math.min(1, i + 1 - yourPos) : 0; const top2 = (i + shift) * rowH; R.results.push({ rank: '#' + (Math.round(i + shift) + 1), title: others[i], style: 'position:absolute;left:0;right:0;top:' + top2.toFixed(1) + 'px;height:' + (rowH - 10) + 'px;display:flex;gap:14px;align-items:center;padding:0 16px;border-radius:14px;border:1px solid rgba(0,0,0,0.12);background:#ffffff', rankStyle: 'flex:none;width:34px;font-size:13px;font-weight:600;color:#000000;opacity:0.5', titleStyle: 'font-size:15px;color:#000000;opacity:0.55;white-space:nowrap;overflow:hidden;text-overflow:ellipsis', line: 'display:block;width:70%;height:7px;border-radius:4px;background:rgba(0,0,0,0.1)' }); }
      R.results.push({ rank: '#' + (Math.round(yourPos) + 1), title: 'Your Brand · yourbrand.com', style: 'position:absolute;left:0;right:0;top:' + (yourPos * rowH).toFixed(1) + 'px;height:' + (rowH - 10) + 'px;display:flex;gap:14px;align-items:center;padding:0 16px;border-radius:14px;background:#000000;z-index:2;transform:scale(' + (1 + 0.04 * Math.sin(Math.PI * climbT)).toFixed(4) + ')', rankStyle: 'flex:none;width:34px;font-size:13px;font-weight:600;color:#ffffff', titleStyle: 'font-size:15px;font-weight:600;color:#ffffff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis', line: 'display:block;width:60%;height:7px;border-radius:4px;background:rgba(255,255,255,0.35)' });

      // E. Futuristic AI (black): a chat types itself out; a voice call's waveform answers.
      const pE = prog('E'), aE = arrive('E');
      const pix = []; for (let j = 0; j <= 16; j++) { const hgt = aE * (0.5 + 0.5 * Math.abs(Math.sin(j * 2.3))) * (ph ? 120 : 200); pix.push((j / 16 * 100).toFixed(2) + '% ' + hgt.toFixed(1) + 'px', ((j + 1) / 16 * 100).toFixed(2) + '% ' + hgt.toFixed(1) + 'px'); }
      R.secE = sec('E', '#000000', 6, aE > 0.001 ? 'clip-path:polygon(' + pix.join(', ') + ', 100% 100%, 0% 100%);' : '');
      R.stageE = stage('E', '#000000', 'display:flex;align-items:center;justify-content:center;');
      R.wrapE = 'width:100%;max-width:1088px;box-sizing:border-box;padding:0 ' + (ph ? 20 : 64) + 'px;display:flex;flex-direction:column;gap:' + (ph ? 22 : 40) + 'px';
      R.copyE = rise(e3(seg(pE, 0, 0.18)), 30);
      R.eyebrowE = eyebrow('#ffffff'); R.h2E = h2('#ffffff', true).replace('color:#ffffff', ''); R.leadE = lead('#ffffff');
      R.panelsE = 'display:grid;grid-template-columns:repeat(' + (ph ? 1 : 2) + ', minmax(0, 1fr));gap:' + (ph ? 12 : 24) + 'px';
      const panel = 'box-sizing:border-box;border:1px solid rgba(255,255,255,0.25);border-radius:22px;padding:' + (ph ? 14 : 22) + 'px;display:flex;flex-direction:column;gap:10px;';
      R.chat = panel + 'min-height:' + (ph ? 190 : 260) + 'px;';
      R.voice = panel + 'min-height:' + (ph ? 130 : 260) + 'px;justify-content:space-between;';
      R.panelLbl = 'margin:0;font-size:10px;font-weight:600;letter-spacing:0.16em;color:#ffffff;opacity:0.7';
      const MSG = [['in', 'Hi, is this available in gold?'], ['out', 'Yes! 22K gold, ₹48,000. Want me to book you a visit?'], ['in', 'Saturday 5 pm?'], ['out', 'Booked for Saturday, 5 pm. See you then.']];
      R.msgs = MSG.map((m, i) => { const t = e3(seg(pE, 0.15 + i * 0.13, 0.25 + i * 0.13)); const typed = m[0] === 'out' ? m[1].slice(0, Math.round(m[1].length * seg(pE, 0.15 + i * 0.13, 0.3 + i * 0.13))) : m[1]; return { text: typed || '…', style: 'max-width:82%;padding:' + (ph ? '8px 12px' : '10px 14px') + ';border-radius:16px;font-size:' + (ph ? 13 : 14) + 'px;line-height:1.4;' + (m[0] === 'out' ? 'align-self:flex-end;background:#ffffff;color:#000000;border-bottom-right-radius:4px;' : 'align-self:flex-start;background:rgba(255,255,255,0.12);color:#ffffff;border-bottom-left-radius:4px;') + rise(t, 14) + (t < 0.02 ? 'display:none;' : '') }; });
      const talk = seg(pE, 0.2, 0.9), tick = (this.state.tick || 0) + y / 40;
      R.wave = 'display:flex;align-items:center;gap:' + (ph ? 3 : 5) + 'px;height:' + (ph ? 56 : 110) + 'px';
      R.bars = Array.from({ length: 24 }, (_, j) => { const a = talk > 0 && talk < 1 ? (0.25 + 0.75 * Math.abs(Math.sin(tick * 0.9 + j * 0.7) * Math.cos(tick * 0.37 + j * 0.31))) : 0.12; return 'flex:1;border-radius:3px;background:#ffffff;height:' + (a * 100).toFixed(1) + '%;opacity:' + (0.35 + 0.65 * a).toFixed(2); });
      R.callLine = 'margin:0;font-size:' + (ph ? 13 : 15) + 'px;color:#ffffff';
      R.callText = pE < 0.2 ? 'Ringing…' : pE < 0.55 ? 'Answered by your AI voice agent' : pE < 0.85 ? '“Booking a table for four at 8 pm…”' : 'Booked. Confirmation sent on WhatsApp.';

      // F. Built For You: software modules fly in and snap into a dashboard on a blueprint grid.
      const pF = prog('F'), aF = arrive('F');
      R.secF = sec('F', '#ffffff', 7, aF > 0.001 ? 'clip-path:polygon(0% 0%, 100% ' + (aF * 22).toFixed(2) + '%, 100% 100%, 0% 100%);' : '');
      R.stageF = stage('F', '#ffffff', 'display:flex;align-items:center;justify-content:center;background-image:linear-gradient(rgba(0,0,0,0.06) 1px, transparent 1px),linear-gradient(90deg, rgba(0,0,0,0.06) 1px, transparent 1px);background-size:32px 32px;');
      R.wrapF = 'width:100%;max-width:1088px;box-sizing:border-box;padding:0 ' + (ph ? 24 : 64) + 'px;display:flex;' + (ph ? 'flex-direction:column;gap:28px' : 'gap:72px;align-items:center');
      R.copyF = 'flex:1;min-width:0;' + rise(e3(seg(pF, 0, 0.2)), 30);
      R.eyebrowF = eyebrow('#000000'); R.h2F = h2('#000000', true); R.leadF = lead('#000000');
      const bw = ph ? W - 48 : 480, bh = ph ? 260 : 380;
      R.board = 'position:relative;flex:none;width:' + bw + 'px;height:' + bh + 'px';
      const MODS = [['Orders', 0, 0, 0.6, 0.3], ['Customers', 0.62, 0, 0.38, 0.3], ['Reports', 0, 0.33, 0.38, 0.67], ['Payments', 0.4, 0.33, 0.6, 0.32], ['WhatsApp', 0.4, 0.68, 0.29, 0.32], ['Staff', 0.71, 0.68, 0.29, 0.32]];
      const FROM = [[-0.6, -0.5], [0.8, -0.6], [-0.7, 0.6], [0.9, 0.1], [0.1, 0.9], [0.9, 0.8]];
      R.mods = MODS.map((m, i) => { const t = seg(pF, 0.1 + i * 0.1, 0.32 + i * 0.1); const k = t <= 0 ? 0 : 1 + 0.12 * Math.sin(t * Math.PI) * (1 - t); const e = 1 - Math.pow(1 - t, 3); const dx = FROM[i][0] * bw * (1 - e), dy = FROM[i][1] * bh * (1 - e); const snap = t >= 1; return { label: m[0], style: 'position:absolute;left:' + (m[1] * bw).toFixed(1) + 'px;top:' + (m[2] * bh).toFixed(1) + 'px;width:' + (m[3] * bw - 8).toFixed(1) + 'px;height:' + (m[4] * bh - 8).toFixed(1) + 'px;box-sizing:border-box;padding:12px 14px;border-radius:14px;display:flex;flex-direction:column;gap:8px;background:' + (snap ? '#000000' : '#ffffff') + ';border:1.5px ' + (snap ? 'solid #000000' : 'dashed rgba(0,0,0,0.6)') + ';transform:translate3d(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px,0) rotate(' + ((1 - e) * (i % 2 ? 8 : -8)).toFixed(2) + 'deg) scale(' + (t > 0 ? k : 0.6).toFixed(3) + ');opacity:' + Math.min(1, t * 3).toFixed(3) + ';transition:background .4s cubic-bezier(.16,1,.3,1),border-color .4s', lblStyle: 'font-size:' + (ph ? 12 : 14) + 'px;font-weight:600;color:' + (snap ? '#ffffff' : '#000000'), lineStyle: 'display:block;width:70%;height:6px;border-radius:3px;background:' + (snap ? 'rgba(255,255,255,0.35)' : 'rgba(0,0,0,0.12)'), lineStyle2: 'display:block;width:45%;height:6px;border-radius:3px;background:' + (snap ? 'rgba(255,255,255,0.25)' : 'rgba(0,0,0,0.08)') }; });
      this.trDark = (y >= S.A - 0.5 * H && y < S.B - 0.5 * H && R.aDark) || (y >= S.C - 0.5 * H && y < S.D - 0.5 * H) || (y >= S.E - 0.5 * H && y < S.F - 0.5 * H) || (y >= 37.199999999999996 * H - 0.5 * H);
      return R;
    })();
    // Tech road: its own enquiry form (white), after the Tech scenes.
    const TT = 37.199999999999996 * H;
    // Smart Tech form
    const tfm = this.state.tform, tAns = tfm.a, tc = this.state.tc, tsh = this.state.showErrT;
    const typeRow = this.TECH.filter((t) => t[0] === tfm.type)[0];
    const qsAll = typeRow ? typeRow[2].filter((q) => !q.showIf || q.showIf(tAns)) : [];
    const urlOk = (v) => /^(https?:\/\/)?[^\s.\/]+(\.[^\s.\/]+)+(\/\S*)?$/i.test(v);
    const qBad = (q) => {
      const v = tAns[q.id];
      if (q.kind === 'files') return false;
      if (q.kind === 'multi') return !!q.req && !(Array.isArray(v) && v.length);
      const s = (v || '').trim();
      if (q.req && !s) return true;
      if (s && q.min && s.length < q.min) return true;
      if (s && q.url && !urlOk(s)) return true;
      return false;
    };
    const qErr = (q) => { const s = (tAns[q.id] || '').toString().trim(); if (q.url && s) return "That link doesn't look right."; if (q.min && s) return 'A little more detail, please (at least ' + q.min + ' characters).'; return q.kind === 'multi' ? 'Pick at least one.' : q.kind === 'single' ? 'Pick one.' : 'Please fill this in.'; };
    const fieldT = (bad, long) => 'width:100%;box-sizing:border-box;min-height:48px;padding:12px 0;border:0;border-bottom:' + (bad ? 2 : 1) + 'px solid ' + (bad ? '#ffffff' : 'rgba(255,255,255,0.4)') + ';background:transparent;color:#ffffff;font-family:inherit;font-size:16px;line-height:1.45;outline-offset:4px;border-radius:0;' + (long ? 'resize:vertical;min-height:96px;' : '');
    const chipT = (on) => 'min-height:44px;padding:0 18px;border-radius:22px;font-family:inherit;font-size:15px;cursor:pointer;text-align:left;' + (on ? 'background:#ffffff;color:#000000;border:1px solid #ffffff;font-weight:600' : 'background:transparent;color:#ffffff;border:1px solid rgba(255,255,255,0.4);font-weight:400');
    const cardT = (on) => 'display:flex;flex-direction:column;gap:6px;align-items:flex-start;text-align:left;padding:16px 18px;min-height:84px;border-radius:16px;font-family:inherit;cursor:pointer;' + (on ? 'background:#ffffff;color:#000000;border:1px solid #ffffff' : 'background:transparent;color:#ffffff;border:1px solid rgba(255,255,255,0.3)');
    const cardTitle = 'font-size:16px;font-weight:600;line-height:1.25';
    const cardHint = (on) => 'font-size:13px;line-height:1.4;font-weight:400;opacity:' + (on ? 0.85 : 0.7);
    const tTypeCards = this.GROUPS.map((g, ix) => { const on = tfm.group === g[0]; return { label: g[0], hint: g[1], on: on ? 'true' : 'false', pick: this.pickGroup[g[0]], style: 'transition-delay:' + (0.4 + ix * 0.06).toFixed(2) + 's;' + cardT(on), tStyle: cardTitle, hStyle: cardHint(on) }; });
    const grp = this.GROUPS.filter((g) => g[0] === tfm.group)[0];
    const tHasSplit = !!grp && grp[2].length === 2;
    const splitBar = 'display:grid;grid-template-columns:repeat(2, minmax(0, 1fr));border:1px solid #ffffff;border-radius:18px;overflow:hidden;margin-top:4px';
    const tSplit = tHasSplit ? grp[2].map((s, ix) => { const on = tfm.type === s[0]; return { label: s[1], hint: s[2], on: on ? 'true' : 'false', pick: this.pickTechType[s[0]], style: 'display:flex;flex-direction:column;gap:6px;align-items:flex-start;text-align:left;min-height:88px;padding:16px 20px;border:0;' + (ix ? 'border-left:1px solid #ffffff;' : '') + 'font-family:inherit;cursor:pointer;transition:background .35s cubic-bezier(.16,1,.3,1),color .35s cubic-bezier(.16,1,.3,1);' + (on ? 'background:#ffffff;color:#000000' : 'background:transparent;color:#ffffff'), hStyle: 'font-size:13px;line-height:1.4;opacity:' + (on ? 0.85 : 0.7) }; }) : [];
    const tQs = qsAll.map((q) => {
      const v = tAns[q.id];
      const bad = tsh && qBad(q);
      const o = { label: q.label, help: q.help || '', hasHelp: !!q.help, isChoice: q.kind === 'single' || q.kind === 'multi', isText: q.kind === 'text', isLong: q.kind === 'long', isFiles: q.kind === 'files', bad: bad, err: bad ? qErr(q) : '', domId: 'ii-q-' + q.id };
      if (o.isChoice) {
        o.wrap = q.cards ? 'display:grid;grid-template-columns:repeat(' + (ph ? 1 : 2) + ', minmax(0, 1fr));gap:10px' : 'display:flex;flex-wrap:wrap;gap:10px';
        o.opts = q.opts.map((op) => { const label = Array.isArray(op) ? op[0] : op, hint = Array.isArray(op) ? op[1] : ''; const on = q.kind === 'single' ? v === label : Array.isArray(v) && v.indexOf(label) >= 0; return { label, hint, hasHint: !!hint, on: on ? 'true' : 'false', pick: this.optPick(q, label), style: hint ? cardT(on) : chipT(on), tStyle: hint ? cardTitle : '', hStyle: cardHint(on) }; });
      }
      if (o.isText || o.isLong) { o.val = v || ''; o.ph = q.ph || ''; o.max = q.max || 200; o.inputType = q.url ? 'url' : 'text'; o.onChange = this.textOn(q.id); o.inStyle = fieldT(bad, o.isLong); o.count = (v || '').length + '/' + (q.max || 200); }
      if (o.isFiles) {
        const fs = tfm.files;
        o.files = fs.map((f, i) => ({ name: f.name, size: f.size >= 1048576 ? (f.size / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(f.size / 1024)) + ' KB', aria: 'Remove ' + f.name, remove: this.removeFile(i) }));
        o.hasFiles = fs.length > 0; o.fileCount = fs.length ? fs.length + ' of 10 added' : 'Tap to choose files'; o.onFiles = this.onFiles; o.fileErr = tfm.fileErr; o.hasFileErr = !!tfm.fileErr;
        o.dropStyle = 'display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;min-height:120px;padding:18px;border:1.5px dashed rgba(255,255,255,0.45);border-radius:16px;cursor:pointer;font-size:15px;font-weight:600;color:#ffffff;text-align:center';
      }
      return o;
    });
    const cpd = tc.phone.replace(/\D/g, '');
    const cE = { name: tsh && tc.name.trim().length < 2, biz: tsh && tc.biz.trim().length < 2, phone: tsh && !(cpd.length >= 10 && cpd.length <= 15), email: tsh && !!tc.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(tc.email.trim()) };
    const contactValid = tc.name.trim().length >= 2 && tc.biz.trim().length >= 2 && cpd.length >= 10 && cpd.length <= 15 && (!tc.email.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(tc.email.trim()));
    const tValid = !!typeRow && qsAll.every((q) => !qBad(q)) && contactValid;
    this.tValid = tValid;
    const tCIn = { name: fieldT(cE.name), biz: fieldT(cE.biz), phone: fieldT(cE.phone), email: fieldT(cE.email) };
    const stepLbl = 'margin:0;padding:0;font-size:' + (ph ? 13 : 14) + 'px;font-weight:600;letter-spacing:0.14em;text-transform:uppercase;color:#ffffff';
    const cardGrid = 'display:grid;grid-template-columns:repeat(2, minmax(0, 1fr));gap:10px';
    const tFirst = tc.name.trim().split(/\s+/)[0] || 'you';
    const tArr = cl((TT - top) / H, 0, 1);
    const tD = top - TT, tEntering = tD < 0 && tD > -H;
    const tLine = cl((1 - tArr) / 0.35, 0, 1), tOpenRaw = cl((1 - tArr - 0.35) / 0.65, 0, 1), tOpen = tOpenRaw * tOpenRaw * (3 - 2 * tOpenRaw);
    const tHalf = H / 2, slotTop = (tHalf - 1) * (1 - tOpen);
    const secTech = 'position:relative;z-index:8;margin-top:-' + H + 'px;min-height:' + this.K.TFH + 'px;background:#000000;color:#ffffff;display:flex;align-items:center;justify-content:center;padding:' + this.K.FPAD + 'px ' + this.K.FSIDE + 'px;box-sizing:border-box;' + (tEntering ? 'transform:translate3d(0,' + tD.toFixed(1) + 'px,0);clip-path:inset(' + slotTop.toFixed(1) + 'px 0 calc(100% - ' + (H - slotTop).toFixed(1) + 'px) 0);' : '');
    const tLineStyle = 'position:absolute;left:0;right:0;top:' + (half - 0.5).toFixed(1) + 'px;height:1px;background:#ffffff;transform-origin:0 50%;transform:scaleX(' + (tLine * tLine * (3 - 2 * tLine)).toFixed(4) + ');opacity:' + (tEntering ? (1 - tOpen).toFixed(3) : 0) + ';z-index:3;pointer-events:none';
    const rvTech = 'transform:translate3d(0,' + ((1 - tOpen) * 40 * (tEntering ? 1 : 0)).toFixed(1) + 'px,0);position:relative;z-index:1;width:100%;max-width:760px';
    const onT = top > TT - 0.6 * H ? 'ii-on' : '';
    // Enquiry form: validate, then log the lead (on the live site it goes to the Google Sheet, which sends it to the team's WhatsApp)
    const fm = this.state.form;
    const emailOk = !fm.email || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(fm.email.trim());
    const pd = fm.phone.replace(/\D/g, '');
    const phoneOk = !pd || (pd.length >= 10 && pd.length <= 15);
    const contactOk = (pd && phoneOk) || (fm.email.trim() && emailOk);
    const nameOk = fm.name.trim().length >= 2, needOk = !!fm.need, msgOk = fm.msg.trim().length >= 10;
    const valid = nameOk && needOk && msgOk && emailOk && phoneOk && !!contactOk;
    this.valid = valid;
    const sh = this.state.showErr;
    const field = (bad) => 'width:100%;box-sizing:border-box;min-height:48px;padding:12px 0;border:0;border-bottom:1px solid ' + (bad ? '#ffffff' : 'rgba(255,255,255,0.4)') + ';border-bottom-width:' + (bad ? 2 : 1) + 'px;background:transparent;color:#ffffff;font-family:inherit;font-size:16px;outline-offset:4px;border-radius:0';
    const NEEDS = ['Digital Marketing', 'Tech', 'Both', 'Not sure yet'];
    const needs = NEEDS.map((n, ix) => ({ label: n, on: fm.need === n ? 'true' : 'false', pick: this.pickNeed[n], style: 'transition-delay:' + (0.5 + ix * 0.08).toFixed(2) + 's;min-height:44px;padding:0 18px;border-radius:22px;font-family:inherit;font-size:15px;cursor:pointer;' + (fm.need === n ? 'background:#ffffff;color:#000000;border:1px solid #ffffff;font-weight:600' : 'background:transparent;color:#ffffff;border:1px solid rgba(255,255,255,0.5);font-weight:400') }));
    const sendNote = sh && !valid ? 'A few details are missing above.' : 'Goes straight to our team. We only use these details to reply to you.';
    const sent = this.state.sent;
    const firstName = fm.name.trim().split(/\s+/)[0] || 'you';
    const replyLine = 'WhatsApp has opened with your enquiry written out. Press send there and our team will reply soon.';
    const hdrDark = (() => {
      const y = this.state.top, Tt = 18 * H;
      if (this.state.pick === 'tech' && y > 7.2 * H) return y < this.techFormY() + this.K.TFH - 40 ? !!this.trDark : false;
      if (y < Tt - 0.5 * H) return true;
      const BG = [0, 1, 0, 1, 1, 1, 0, 1];
      const tbr = (y - this.dmPi(0)) / H;
      if (tbr >= -0.5 && tbr < 1.45) return false;
      let idx = 0; for (let j = 1; j < 8; j++) if (y >= this.dmPi(j) - 0.5 * H) idx = j;
      if (idx === 7 && y > this.dmFormY() + this.K.FH - 40) return false;
      return BG[idx] === 1;
    })();
    this.hdrDarkNow = hdrDark;
    const hc = hdrDark ? '#ffffff' : '#000000', ease9 = '.9s cubic-bezier(.16,1,.3,1)';
    const hdrOp = cl((this.state.top - 4.3 * H) / (0.4 * H), 0, 1);
    const hdrBg = ph ? (hdrDark ? 'rgba(0,0,0,' : 'rgba(255,255,255,') + (0.94 * cl((this.state.top - 6.6 * H) / (0.3 * H), 0, 1)).toFixed(3) + ')' : 'transparent';
    const hdr = 'position:absolute;left:0;right:0;top:0;display:flex;justify-content:' + (ph ? 'flex-start;height:56px;box-sizing:border-box' : 'center') + ';align-items:center;padding:' + (ph ? '0 16px' : '22px 40px') + ';background:' + hdrBg + ';transition:background-color ' + ease9 + ';pointer-events:none;opacity:' + hdrOp.toFixed(3) + ';visibility:' + (hdrOp > 0 ? 'visible' : 'hidden');
    const hdrText = 'font-size:12px;font-weight:600;letter-spacing:' + (ph ? '0.16em' : '0.2em') + ';color:' + hc + ';transition:color ' + ease9;
    // Contact only appears once a road has been chosen (the takeover after the split screen has started).
    const roadOn = cl((this.state.top - 6.6 * H) / (0.3 * H), 0, 1);
    const hdrBtn = 'opacity:' + roadOn.toFixed(3) + ';visibility:' + (roadOn > 0 ? 'visible' : 'hidden') + ';position:absolute;right:' + (ph ? 12 : 32) + 'px;top:' + (ph ? 8 : 14) + 'px;pointer-events:' + (roadOn > 0.5 ? 'auto' : 'none') + ';min-height:' + (ph ? 40 : 44) + 'px;padding:0 ' + (ph ? 16 : 18) + 'px;border-radius:22px;background:transparent;border:1px solid ' + hc + ';color:' + hc + ';font-family:inherit;font-size:13px;cursor:pointer;transition:color ' + ease9 + ',border-color ' + ease9 + ',transform .4s cubic-bezier(.34,1.56,.64,1)';
    const hdrContact = this.jumpToForm;
    const covX = W - (ph ? 12 : 32) - 44, covY = ph ? 28 : 36, covR = Math.hypot(W, H) * 1.05;
    const cv = this.state.cov || 0;
    const cover = 'position:absolute;left:0;top:0;width:100%;height:' + H + 'px;pointer-events:none;background:' + (this.state.covDark === false ? '#ffffff' : '#000000') + ';'
      + (cv === 0 ? 'visibility:hidden;clip-path:circle(0px at ' + covX + 'px ' + covY + 'px);transform:none;transition:none'
        : cv === 1 ? 'visibility:visible;clip-path:circle(' + covR.toFixed(0) + 'px at ' + covX + 'px ' + covY + 'px);transform:none;transition:clip-path .6s cubic-bezier(.7,0,.25,1)'
        : 'visibility:visible;clip-path:circle(' + covR.toFixed(0) + 'px at ' + covX + 'px ' + covY + 'px);transform:translateY(-101%);transition:transform .7s cubic-bezier(.7,0,.25,1)');
    const roT = (this.state.pick || 'dm') === 'dm' ? cl((this.state.top - 17 * H) / H, 0, 1) : 0;
    const s2Stage = 'position:sticky;top:0;height:' + H + 'px;overflow:hidden;background:#000000;transform:translate3d(0,' + (-0.33 * roT * H).toFixed(1) + 'px,0);opacity:' + (1 - 0.65 * roT).toFixed(3);
    const s2Style = 'height:' + ((this.state.pick === 'tech' ? 5 : 14) * H) + 'px;background:#000000;position:relative;z-index:1';
    return { introStage, s2Style, s2Stage, cover, hdr, hdrText, hdrBtn, hdrContact, tr, secTech, tLineStyle, rvTech, onTc: onT, tTypeCards, tHasSplit, tSplit, splitBar, tSplitLabel: grp ? grp[0] + ': choose one' : '', tTypeErr: grp && !typeRow ? 'Choose one of the two.' : 'Choose what you need.', tQs, tHasType: !!typeRow, tE: { type: tsh && !typeRow }, tC: tc, onC: this.onC, tCIn, tCE: cE, stepLbl, cardGrid, onSendT: this.onSendT, newTech: this.newTech, tSent: this.state.sentT, tNotSent: !this.state.sentT, tFirst, tReply: 'WhatsApp has opened with your enquiry written out. Press send there' + (tfm.files.length ? ', attach your files in the same chat,' : '') + ' and our team will reply soon.', tSendNote: tsh && !tValid ? 'A few details are missing above.' : (tfm.files.length ? 'Your files are sent with the form. ' : '') + 'Goes straight to our tech team. We only use these details to reply to you.', c6, c7, on0, on6, on7, secBrands, brZoom, brDoorL, brDoorR, brDoorInL, brDoorInR, brLift, secClose, secForm, fPhone: fm.phone, onPhone: this.onF.phone, inPhone: field(sh && !phoneOk), ePhone: sh && !phoneOk, eContact: sh && !contactOk && phoneOk && emailOk, onSend: this.onSend, newEnquiry: this.newEnquiry, sent, notSent: !sent, firstName, replyLine, isDM: (this.state.pick || 'dm') === 'dm', isTech: this.state.pick === 'tech', rv0, svc, rvClose, rvForm, toForm, fName: fm.name, fBiz: fm.biz, fEmail: fm.email, fMsg: fm.msg, onName: this.onF.name, onBiz: this.onF.biz, onEmail: this.onF.email, onMsg: this.onF.msg, inName: field(sh && !nameOk), inBase: field(false), inEmail: field(!emailOk && fm.email.length > 0 && sh), inMsg: field(sh && !msgOk) + ';resize:vertical;min-height:110px;line-height:1.45', eName: sh && !nameOk, eEmail: sh && !emailOk, eNeed: sh && !needOk, eMsg: sh && !msgOk, needs, msgCount: fm.msg.length, noSubmit: this.noSubmit, sendNote, row2: 'display:flex;gap:22px;' + (ph ? 'flex-direction:column' : 'flex-direction:row'), footGrid: 'display:flex;gap:32px;justify-content:space-between;' + (ph ? 'flex-direction:column' : 'flex-direction:row'), setEl: this.setEl, setStage: this.setStage, onScroll: this.onScroll, wordStyle, letters, gooStyle, oStyle, blobs, dotStyle, dots, rings, logoWrap, glowStyle, arrowStyle, showLabel: p >= 0.5, pA, pB, tA, tB, split, dmHead, dm, dmLayer, explore, techHead, techNext, hintStyle, expA, expB, exploreA: this.exploreA, exploreB: this.exploreB, hovA: this.hovA, hovB: this.hovB, smallStyle: 'opacity:' + smallOp.toFixed(2) };
  }
  render() {
    const v = this.renderVals();
    const K = this.K;
    return (

<div className="sc" ref={v.setEl} onScroll={v.onScroll} style={css(`width: ${K.W}px; height: ${K.H}px; overflow-y: auto; overflow-x: hidden; background: #000000; font-family: 'Inter Tight', system-ui, sans-serif; position: relative`)}>
<div style={css("position: sticky; top: 0; height: 0; z-index: 50")}>
<div style={css(v.cover)} aria-hidden="true"></div>
<div style={css(v.hdr)}>
<span style={css(v.hdrText)}>IMAGINE INFINITY</span>
<button className="ii-chip" type="button" onClick={v.hdrContact} style={css(v.hdrBtn)}>Contact</button>
</div>
</div>

<section style={css(`height: ${K.SEQ}px; background: #000000; position: relative; z-index: 0`)}>
<div ref={v.setStage} style={css(v.introStage)}>

<div style={css(v.glowStyle)}></div>

{(v.rings || []).map((r, $index) => (<React.Fragment key={$index}>
<div style={css(r.style)}></div>
</React.Fragment>))}

<div style={css(v.logoWrap)}>
<img src="/assets/logo-nodot.webp" alt="Imagine Infinity Studio" style={css("display: block; width: 100%; height: auto")} />
</div>

<div style={css(v.dotStyle)}></div>

{(v.dots || []).map((d, $index) => (<React.Fragment key={$index}>
<div style={css(d.style)}></div>
</React.Fragment>))}

<div style={css(v.wordStyle)}>
{(v.letters || []).map((l, $index) => (<React.Fragment key={$index}>
<span ref={l.ref} style={css(l.style)}>{l.ch}</span>
</React.Fragment>))}
</div>

<div style={css(v.gooStyle)}>
<span style={css(v.oStyle)}>O</span>
{(v.blobs || []).map((b, $index) => (<React.Fragment key={$index}>
<div style={css(b.style)}></div>
</React.Fragment>))}
</div>

<div style={css(v.arrowStyle)}>
{(v.showLabel) ? (<><div style={css("font-size: 11px; font-weight: 600; letter-spacing: 0.2em; color: #a1a1a6")}>KEEP SCROLLING</div></>) : null}
<div className="ii-bob" style={css("width: 44px; height: 44px; border-radius: 22px; border: 1px solid rgba(255,255,255,0.35); display: flex; align-items: center; justify-content: center")}>
<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 5v14M5 12l7 7 7-7" /></svg>
</div>
</div>

</div>
</section>

<section style={css(v.s2Style)}>
<div style={css(v.s2Stage)}>

<div style={css(v.pA)}>
<button type="button" aria-label="Choose Digital Marketing" onMouseEnter={v.hovA} onFocus={v.hovA} onClick={v.hovA} style={css("position: absolute; inset: 0; z-index: 2; background: transparent; border: 0; padding: 0; cursor: pointer")}></button>
<div style={css(v.tA)}>
<div style={css(v.smallStyle)}><p style={css(`margin: 0; font-size: ${K.EYE}px; font-weight: 600; letter-spacing: 0.16em; color: #ffffff`)}>01</p></div>
<h2 style={css(v.dmHead)}>Digital Marketing</h2>
<div style={css(v.smallStyle)}><p style={css(`margin: 0; font-size: ${K.SUB}px; font-weight: 400; color: #ffffff; white-space: nowrap`)}>We build brands.</p></div>
<button type="button" className="ii-chip" onClick={v.exploreA} onMouseEnter={v.hovA} onFocus={v.hovA} style={css(v.expA)}>Explore <span aria-hidden="true">→</span></button>
</div>
</div>

<div style={css(v.pB)}>
<button type="button" aria-label="Choose Tech" onMouseEnter={v.hovB} onFocus={v.hovB} onClick={v.hovB} style={css("position: absolute; inset: 0; z-index: 2; background: transparent; border: 0; padding: 0; cursor: pointer")}></button>
<div style={css(v.tB)}>
<p style={css(`margin: 0; font-size: ${K.EYE}px; font-weight: 600; letter-spacing: 0.16em; color: #000000`)}>02</p>
<h2 style={css(v.techHead)}>Tech</h2>
<p style={css(`margin: 0; font-size: ${K.SUB}px; font-weight: 400; color: #000000; white-space: nowrap`)}>Web design and development.</p>
<button type="button" className="ii-chip" onClick={v.exploreB} onMouseEnter={v.hovB} onFocus={v.hovB} style={css(v.expB)}>Explore <span aria-hidden="true">→</span></button>
<div style={css(v.techNext)}><p style={css(`margin: 0; font-size: ${K.SUB}px; color: #000000`)}>Scroll on to tell us what you want to build.</p></div>
</div>
</div>

<div style={css(v.split)}></div>
<div style={css(v.hintStyle)}>{K.HINT}</div>

<div style={css(v.dmLayer)}>
<div style={css(`position: absolute; left: ${K.PAD}px; top: ${K.CHTOP}px; z-index: 4; font-size: ${K.CHFS}px; font-weight: 600; letter-spacing: 0.16em; color: #a1a1a6`)}>{v.dm.chapter}</div>

{(v.dm.reels || []).map((r, $index) => (<React.Fragment key={$index}>
<div style={css(r.style)}>
<div className="reel-shine" style={css(r.bgStyle)}></div>
<div style={css("position: absolute; left: 10px; top: 10px; font-size: 10px; font-weight: 600; letter-spacing: 0.12em; color: #ffffff")}>REEL {r.num}</div>
<svg style={css("position: absolute; left: 50%; top: 50%; transform: translate(-50%,-50%)")} width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="1.5" aria-hidden="true"><circle cx="12" cy="12" r="10.5" /><path d="M10 8.5l5.5 3.5-5.5 3.5z" fill="#ffffff" /></svg>
<div style={css("position: absolute; left: 10px; right: 10px; bottom: 20px; display: flex; align-items: center; gap: 5px; color: #ffffff")}><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M1.5 12S5.5 4.5 12 4.5 22.5 12 22.5 12 18.5 19.5 12 19.5 1.5 12 1.5 12z" /><circle cx="12" cy="12" r="3" /></svg><span style={css("font-size: 13px; font-weight: 600; letter-spacing: -0.01em; font-variant-numeric: tabular-nums")}>{r.views}</span></div>
<div style={css("position: absolute; left: 10px; right: 10px; bottom: 10px; height: 2px; background: rgba(255,255,255,0.3)")}><div className="reel-bar" style={css(r.barStyle)}></div></div>
</div>
</React.Fragment>))}

<div style={css(v.dm.wordStyle)}>
<div style={css("position: relative")}>
<span style={css(v.dm.layerA)} aria-hidden="true">{v.dm.word}</span>
<span style={css(v.dm.layerB)} aria-hidden="true">{v.dm.word}</span>
<h2 style={css(v.dm.mainStyle)}>{v.dm.word}</h2>
</div>
</div>

<div style={css(v.dm.lineStyle)}></div>

<div style={css(v.dm.numsStyle)}>
{(v.dm.nums || []).map((n, $index) => (<React.Fragment key={$index}>
<div style={css(n.style)}>
<div style={css(`font-size: ${K.NUM}px; font-weight: 300; letter-spacing: -0.03em; line-height: 1; color: #ffffff`)}>{n.text}</div>
<div style={css(`margin-top: 6px; font-size: ${K.LBL}px; font-weight: 400; color: #a1a1a6`)}>{n.label}</div>
</div>
</React.Fragment>))}
</div>


<div style={css(v.dm.cmp.wrap)}>
<div style={css(v.dm.cmp.colA)}>
<div style={css("overflow: hidden")}><div style={css(v.dm.cmp.lblA)}>BEFORE · OLD REEL</div></div>
<div style={css(v.dm.cmp.devA)}>
<div style={css(v.dm.cmp.scrA)}>
<div style={css("position: absolute; left: 8px; top: 8px; font-size: 9px; font-weight: 600; letter-spacing: 0.12em; color: #ffffff")}>OLD</div>
<svg style={css("position: absolute; left: 50%; top: 50%; transform: translate(-50%,-50%)")} width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="1.5" aria-hidden="true"><circle cx="12" cy="12" r="10.5" /><path d="M10 8.5l5.5 3.5-5.5 3.5z" fill="#ffffff" /></svg>
</div>
</div>
<div style={css("overflow: hidden")}><div style={css(v.dm.cmp.vA)}><div style={css(v.dm.cmp.numStyle)}>{v.dm.cmp.vAText}</div><div style={css(v.dm.cmp.subStyle)}>views</div></div></div>
</div>

<div style={css(v.dm.cmp.colB)}>
<div style={css("overflow: hidden")}><div style={css(v.dm.cmp.lblB)}>AFTER · NEW REEL</div></div>
<div style={css(v.dm.cmp.devB)}>
<div style={css(v.dm.cmp.scrB)}>
<div style={css("position: absolute; left: 8px; top: 8px; font-size: 9px; font-weight: 600; letter-spacing: 0.12em; color: #000000")}>NEW</div>
<svg style={css("position: absolute; left: 50%; top: 50%; transform: translate(-50%,-50%)")} width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#000000" strokeWidth="1.5" aria-hidden="true"><circle cx="12" cy="12" r="10.5" /><path d="M10 8.5l5.5 3.5-5.5 3.5z" fill="#000000" /></svg>
</div>
</div>
<div style={css("overflow: hidden")}><div style={css(v.dm.cmp.vB)}><div style={css(v.dm.cmp.numStyle)}>{v.dm.cmp.vBText}</div><div style={css(v.dm.cmp.subStyle)}>views</div></div></div>
</div>

<div style={css(v.dm.cmp.gainWrap)}>
<div style={css("overflow: hidden")}><div style={css(v.dm.cmp.gain)}><div style={css(v.dm.cmp.gainNum)}>{v.dm.cmp.gainText}</div><div style={css(v.dm.cmp.subStyle)}>views gained</div></div></div>
</div>

<div style={css(v.dm.cmp.funWrap)}>
{(v.dm.cmp.funnel || []).map((fu, $index) => (<React.Fragment key={$index}>
<div style={css(fu.cell)}>
<div style={css("overflow: hidden")}><div style={css(fu.inner)}><div style={css(fu.num)}>{fu.text}</div><div style={css(fu.sub)}>{fu.label}</div></div></div>
</div>
</React.Fragment>))}
</div>
</div>
<div style={css(`position: absolute; left: 0; right: 0; bottom: ${K.PAD}px; text-align: center; z-index: 4; font-size: 11px; color: #86868b; padding: 0 16px`)}>Placeholder reels and figures. Real ones go here.</div>
</div>
</div>
</section>
{(v.isDM) ? (<>

<section style={css(v.secBrands)}>
<div style={css(v.brZoom)}>
<div style={css(v.brDoorL)}><div className={v.on0} style={css(v.brDoorInL)}><div style={css(v.brLift)}>
<p className="ii-h" style={css(`margin: 0 0 16px; font-size: ${K.EYE}px; font-weight: 600; letter-spacing: 0.16em; color: #000000`)}>DIGITAL MARKETING</p>
<h2 className="ii-h" style={css(`margin: 0; font-size: ${K.BIG}px; font-weight: 600; letter-spacing: -0.045em; line-height: 0.95; transition-delay: 0.12s; color: #000000`)}><span className="ii-tex-d">We build brands.</span></h2>
<p className="ii-h" style={css(`margin: 20px 0 0; font-size: ${K.LEAD}px; font-weight: 400; color: #000000; transition-delay: 0.28s`)}>Reach. Leads. New clients.</p>
</div></div></div>
<div style={css(v.brDoorR)} aria-hidden="true"><div className={v.on0} style={css(v.brDoorInR)}><div style={css(v.brLift)}>
<p className="ii-h" style={css(`margin: 0 0 16px; font-size: ${K.EYE}px; font-weight: 600; letter-spacing: 0.16em; color: #000000`)}>DIGITAL MARKETING</p>
<h2 className="ii-h" style={css(`margin: 0; font-size: ${K.BIG}px; font-weight: 600; letter-spacing: -0.045em; line-height: 0.95; transition-delay: 0.12s; color: #000000`)}><span className="ii-tex-d">We build brands.</span></h2>
<p className="ii-h" style={css(`margin: 20px 0 0; font-size: ${K.LEAD}px; font-weight: 400; color: #000000; transition-delay: 0.28s`)}>Reach. Leads. New clients.</p>
</div></div></div>
</div>
</section>

{(v.svc || []).map((sv, $index) => (<React.Fragment key={$index}>
<section style={css(sv.sec)}>
{(sv.isHands) ? (<><div className={`hx-stage ${sv.hxOn}`} style={css(sv.hxStage)}><div className="hx-a hx-hl" style={css(sv.hxL)}><div className="hx-bob1"><img src="/assets/hand-left.png" alt="" style={css("width: 100%; height: 100%; display: block; image-rendering: pixelated")} /></div></div><div className="hx-a hx-hr" style={css(sv.hxR)}><div className="hx-bob2"><img src="/assets/hand-right.png" alt="" style={css("width: 100%; height: 100%; display: block; image-rendering: pixelated")} /></div></div><div className="hx-a hx-flash" style={css(sv.hxC)} aria-hidden="true"></div><div className="hx-a hx-ring" style={css(sv.hxC)} aria-hidden="true"></div><div className="hx-a hx-win" style={css(sv.hxW)} aria-hidden="true"><div className="hx-bar" style={css(sv.hxBar)}><span>PROJECT.EXE</span><span className="hx-btns"><i></i><i></i><i></i></span></div></div><div style={css(sv.hxHd)}><h2 className="hx-a hx-type" style={css(sv.hxH2)}>ATTENTION, INTO LEADS</h2><span className="hx-a hx-blk" style={css(sv.hxBlk)} aria-hidden="true"><i></i></span></div><svg className="hx-a hx-cur" style={css(sv.hxCur)} viewBox="0 0 11 16" aria-hidden="true" shapeRendering="crispEdges"><path fill="#000" d="M0 0h1v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1h-4v1h1v2h1v2h-2v-2h-1v-2h-1v1h-1v1h-2z" /><path fill="#fff" d="M1 2h1v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1h-4v1h1v2h1v1h-0v0h0v-1h-1v-2h-1v-1h-1v1h-1v1h-1z" /></svg><div className="hx-a hx-clk" style={css(sv.hxClk)} aria-hidden="true"></div><p className="hx-a hx-sub" style={css(sv.hxSub)}><span>&gt; Meta and Google ads management that brings real enquiries.</span><i aria-hidden="true" style={css(sv.hxSubCur)}></i></p></div></>) : null}
{(sv.isComp) ? (<><div style={css(sv.cWrap)} aria-hidden="true"><div style={css(sv.cDje)}></div><div style={css(sv.cBtb)}></div><div style={css(sv.cPhoto)}></div><div style={css(sv.cTn)}></div><div style={css(sv.cTag)}></div></div></>) : null}
<div style={css(sv.fxWrap)} aria-hidden="true">
{(sv.strips || []).map((sp, $index) => (<React.Fragment key={$index}><span style={css(sp)}></span></React.Fragment>))}
{(sv.bands || []).map((bd, $index) => (<React.Fragment key={$index}><span style={css(bd)}></span></React.Fragment>))}
{(sv.shards || []).map((sh, $index) => (<React.Fragment key={$index}><span style={css(sh)}></span></React.Fragment>))}
{(sv.hasDraw) ? (<><svg viewBox="0 0 100 100" preserveAspectRatio="none" style={css("position: absolute; inset: 24px; width: calc(100% - 48px); height: calc(100% - 48px); overflow: visible")}><rect x="0" y="0" width="100" height="100" fill="none" stroke={sv.drawColor} strokeWidth="2" vectorEffect="non-scaling-stroke" pathLength="1" strokeDasharray="1" strokeDashoffset={sv.drawOff} /></svg></>) : null}
<div className="ii-grain" style={css(sv.grainStyle)}></div>
</div>
<div className={sv.on} style={css(sv.grid)}>
<div style={css(sv.text)}>
<p className="ii-h" style={css(sv.eyeStyle)}>{sv.eyebrow}</p>
<h2 className={sv.titleClass} style={css(sv.titleStyle)}>{sv.title}</h2>
<p className="ii-h" style={css(sv.lineStyle)}>{sv.line}</p>
<ul style={css(sv.listStyle)}>
{(sv.items || []).map((it, $index) => (<React.Fragment key={$index}>
<li className="ii-li" style={css(it.style)}>{it.t}</li>
</React.Fragment>))}
</ul>
{(sv.hasNote) ? (<><p className="ii-li" style={css(sv.noteStyle)}>{sv.note}</p></>) : null}
</div>
<div className="ii-h" style={css(sv.box)} aria-hidden="true">
{(sv.isPuppet) ? (<><div className={`pup-stage ${sv.on}`} style={css(sv.pupStage)} aria-hidden="true"><div className="pup-l pup-a" style={css("left: 0px; top: 0px; width: 854px; height: 970px; background-image: url(/assets/pup-backdrop.webp); animation: pupbd 16s ease-in-out infinite alternate")}></div><div className="pup-l pup-a" style={css("left: 0px; top: 535px; width: 148px; height: 205px; background-image: url(/assets/pup-D.webp); animation: pupflick 5.5s steps(1) 0.0s infinite, pupfloat 9.0s ease-in-out 0.0s infinite alternate")}></div><div className="pup-l pup-a" style={css("left: 147px; top: 558px; width: 153px; height: 180px; background-image: url(/assets/pup-E.webp); animation: pupflick 5.5s steps(1) 1.3s infinite, pupfloat 7.5s ease-in-out 1.3s infinite alternate")}></div><div className="pup-l pup-a" style={css("left: 0px; top: 740px; width: 128px; height: 95px; background-image: url(/assets/pup-I.webp); animation: pupflick 5.5s steps(1) 2.1s infinite, pupfloat 8.5s ease-in-out 2.1s infinite alternate")}></div><div className="pup-l pup-a" style={css("left: 668px; top: 765px; width: 74px; height: 130px; background-image: url(/assets/pup-G.webp); animation: pupflick 5.5s steps(1) 0.7s infinite, pupfloat 6.5s ease-in-out 0.7s infinite alternate")}></div><div className="pup-a" style={css("position: absolute; left: 389.2px; top: 210px; width: 1.5px; height: 328px; background: rgba(200,200,200,0.75); transform-origin: 50% 100%; animation: pupgC 6s ease-in-out infinite")}></div><div className="pup-a" style={css("position: absolute; left: 492.2px; top: 232px; width: 1.5px; height: 438px; background: rgba(200,200,200,0.75); transform-origin: 50% 100%; animation: pupgH 6s ease-in-out infinite")}></div><div className="pup-a" style={css("position: absolute; left: 649.2px; top: 118px; width: 1.5px; height: 574px; background: rgba(200,200,200,0.75); transform-origin: 50% 100%; animation: pupgF 6s ease-in-out infinite")}></div><div className="pup-a" style={css("position: absolute; left: 271.2px; top: 190px; width: 1.5px; height: 182px; background: rgba(200,200,200,0.75); transform-origin: 50% 100%; animation: pupgA 6s ease-in-out infinite")}></div><div className="pup-a" style={css("position: absolute; left: 559.2px; top: 65px; width: 1.5px; height: 323px; background: rgba(200,200,200,0.75); transform-origin: 50% 100%; animation: pupgB 6s ease-in-out infinite")}></div><div className="pup-l pup-a" style={css("left: 365px; top: 538px; width: 257px; height: 137px; background-image: url(/assets/pup-C.webp); transform-origin: 25px 0px; box-shadow: 0 10px 30px rgba(0,0,0,0.6); animation: pupsC 6s ease-in-out infinite")}></div><div className="pup-l pup-a" style={css("left: 405px; top: 670px; width: 150px; height: 95px; background-image: url(/assets/pup-H.webp); transform-origin: 88px 0px; box-shadow: 0 10px 30px rgba(0,0,0,0.6); animation: pupsH 6s ease-in-out infinite")}></div><div className="pup-l pup-a" style={css("left: 565px; top: 692px; width: 177px; height: 130px; background-image: url(/assets/pup-F.webp); transform-origin: 85px 0px; box-shadow: 0 10px 30px rgba(0,0,0,0.6); animation: pupsF 6s ease-in-out infinite")}></div><div className="pup-l pup-a" style={css("left: 165px; top: 372px; width: 190px; height: 138px; background-image: url(/assets/pup-A.webp); transform-origin: 107px 0px; box-shadow: 0 10px 30px rgba(0,0,0,0.6); animation: pupsA 6s ease-in-out infinite")}></div><div className="pup-l pup-a" style={css("left: 472px; top: 388px; width: 284px; height: 205px; background-image: url(/assets/pup-B.webp); transform-origin: 88px 0px; box-shadow: 0 10px 30px rgba(0,0,0,0.6); animation: pupsB 6s ease-in-out infinite")}></div><div className="pup-l pup-a" style={css("left: 150px; top: 10px; width: 550px; height: 252px; background-image: url(/assets/pup-hand.webp); animation: puphand 6s ease-in-out infinite")}></div><span className="pup-a" style={css("position: absolute; left: 284px; top: 188px; width: 1.6px; height: 1.6px; border-radius: 50%; background: #ffffff; --dx: -15px; --dy: -26px; animation: pupdust 7.2s ease-in-out -0.5s infinite alternate")}></span><span className="pup-a" style={css("position: absolute; left: 433px; top: 92px; width: 3.0px; height: 3.0px; border-radius: 50%; background: #ffffff; --dx: -3px; --dy: -34px; animation: pupdust 8.3s ease-in-out -0.5s infinite alternate")}></span><span className="pup-a" style={css("position: absolute; left: 480px; top: 865px; width: 1.6px; height: 1.6px; border-radius: 50%; background: #ffffff; --dx: 3px; --dy: -30px; animation: pupdust 10.9s ease-in-out -0.4s infinite alternate")}></span><span className="pup-a" style={css("position: absolute; left: 719px; top: 306px; width: 2.0px; height: 2.0px; border-radius: 50%; background: #ffffff; --dx: 1px; --dy: -25px; animation: pupdust 8.4s ease-in-out -5.5s infinite alternate")}></span><span className="pup-a" style={css("position: absolute; left: 104px; top: 546px; width: 2.0px; height: 2.0px; border-radius: 50%; background: #ffffff; --dx: -5px; --dy: -26px; animation: pupdust 5.4s ease-in-out -0.5s infinite alternate")}></span><span className="pup-a" style={css("position: absolute; left: 188px; top: 638px; width: 3.0px; height: 3.0px; border-radius: 50%; background: #ffffff; --dx: 10px; --dy: -28px; animation: pupdust 10.5s ease-in-out -2.9s infinite alternate")}></span><span className="pup-a" style={css("position: absolute; left: 222px; top: 213px; width: 2.0px; height: 2.0px; border-radius: 50%; background: #ffffff; --dx: -15px; --dy: -32px; animation: pupdust 8.0s ease-in-out -2.7s infinite alternate")}></span><span className="pup-a" style={css("position: absolute; left: 385px; top: 578px; width: 1.6px; height: 1.6px; border-radius: 50%; background: #ffffff; --dx: -14px; --dy: -29px; animation: pupdust 9.5s ease-in-out -1.2s infinite alternate")}></span><span className="pup-a" style={css("position: absolute; left: 418px; top: 93px; width: 1.6px; height: 1.6px; border-radius: 50%; background: #ffffff; --dx: 10px; --dy: -25px; animation: pupdust 10.3s ease-in-out -2.5s infinite alternate")}></span><span className="pup-a" style={css("position: absolute; left: 586px; top: 565px; width: 3.0px; height: 3.0px; border-radius: 50%; background: #ffffff; --dx: -16px; --dy: -38px; animation: pupdust 6.6s ease-in-out -5.6s infinite alternate")}></span><span className="pup-a" style={css("position: absolute; left: 73px; top: 681px; width: 2.4px; height: 2.4px; border-radius: 50%; background: #ffffff; --dx: 5px; --dy: -14px; animation: pupdust 9.9s ease-in-out -2.3s infinite alternate")}></span><span className="pup-a" style={css("position: absolute; left: 334px; top: 628px; width: 1.6px; height: 1.6px; border-radius: 50%; background: #ffffff; --dx: 16px; --dy: -31px; animation: pupdust 8.7s ease-in-out -3.9s infinite alternate")}></span><span className="pup-a" style={css("position: absolute; left: 198px; top: 304px; width: 2.0px; height: 2.0px; border-radius: 50%; background: #ffffff; --dx: -4px; --dy: -16px; animation: pupdust 8.0s ease-in-out -1.3s infinite alternate")}></span><span className="pup-a" style={css("position: absolute; left: 347px; top: 296px; width: 2.0px; height: 2.0px; border-radius: 50%; background: #ffffff; --dx: 11px; --dy: -18px; animation: pupdust 6.7s ease-in-out -3.3s infinite alternate")}></span><span className="pup-a" style={css("position: absolute; left: 312px; top: 812px; width: 2.0px; height: 2.0px; border-radius: 50%; background: #ffffff; --dx: -13px; --dy: -35px; animation: pupdust 6.4s ease-in-out -1.9s infinite alternate")}></span><span className="pup-a" style={css("position: absolute; left: 415px; top: 561px; width: 2.4px; height: 2.4px; border-radius: 50%; background: #ffffff; --dx: -8px; --dy: -36px; animation: pupdust 8.2s ease-in-out -4.9s infinite alternate")}></span><span className="pup-a" style={css("position: absolute; left: 279px; top: 167px; width: 1.6px; height: 1.6px; border-radius: 50%; background: #ffffff; --dx: -2px; --dy: -17px; animation: pupdust 10.7s ease-in-out -5.4s infinite alternate")}></span><span className="pup-a" style={css("position: absolute; left: 475px; top: 398px; width: 3.0px; height: 3.0px; border-radius: 50%; background: #ffffff; --dx: -14px; --dy: -24px; animation: pupdust 5.4s ease-in-out -0.5s infinite alternate")}></span><span className="pup-a" style={css("position: absolute; left: 190px; top: 198px; width: 2.4px; height: 2.4px; border-radius: 50%; background: #ffffff; --dx: 4px; --dy: -37px; animation: pupdust 8.4s ease-in-out -4.3s infinite alternate")}></span><span className="pup-a" style={css("position: absolute; left: 792px; top: 582px; width: 1.6px; height: 1.6px; border-radius: 50%; background: #ffffff; --dx: 13px; --dy: -24px; animation: pupdust 5.9s ease-in-out -2.0s infinite alternate")}></span><span className="pup-a" style={css("position: absolute; left: 303px; top: 370px; width: 1.6px; height: 1.6px; border-radius: 50%; background: #ffffff; --dx: -14px; --dy: -27px; animation: pupdust 10.9s ease-in-out -3.8s infinite alternate")}></span><span className="pup-a" style={css("position: absolute; left: 274px; top: 182px; width: 2.4px; height: 2.4px; border-radius: 50%; background: #ffffff; --dx: 9px; --dy: -28px; animation: pupdust 9.2s ease-in-out -4.1s infinite alternate")}></span><span className="pup-a" style={css("position: absolute; left: 187px; top: 869px; width: 2.4px; height: 2.4px; border-radius: 50%; background: #ffffff; --dx: -13px; --dy: -26px; animation: pupdust 5.2s ease-in-out -4.2s infinite alternate")}></span><span className="pup-a" style={css("position: absolute; left: 817px; top: 794px; width: 2.4px; height: 2.4px; border-radius: 50%; background: #ffffff; --dx: 1px; --dy: -16px; animation: pupdust 7.1s ease-in-out -1.8s infinite alternate")}></span><span className="pup-a" style={css("position: absolute; left: 461px; top: 487px; width: 2.0px; height: 2.0px; border-radius: 50%; background: #ffffff; --dx: 4px; --dy: -20px; animation: pupdust 9.5s ease-in-out -1.6s infinite alternate")}></span><span className="pup-a" style={css("position: absolute; left: 215px; top: 401px; width: 2.0px; height: 2.0px; border-radius: 50%; background: #ffffff; --dx: -11px; --dy: -27px; animation: pupdust 9.4s ease-in-out -7.9s infinite alternate")}></span><span className="pup-a" style={css("position: absolute; left: 663px; top: 461px; width: 2.0px; height: 2.0px; border-radius: 50%; background: #ffffff; --dx: 7px; --dy: -15px; animation: pupdust 7.7s ease-in-out -7.5s infinite alternate")}></span><span className="pup-a" style={css("position: absolute; left: 824px; top: 872px; width: 2.4px; height: 2.4px; border-radius: 50%; background: #ffffff; --dx: -15px; --dy: -37px; animation: pupdust 7.8s ease-in-out -2.7s infinite alternate")}></span><span className="pup-a" style={css("position: absolute; left: 413px; top: 897px; width: 1.6px; height: 1.6px; border-radius: 50%; background: #ffffff; --dx: -1px; --dy: -23px; animation: pupdust 9.8s ease-in-out -0.7s infinite alternate")}></span><span className="pup-a" style={css("position: absolute; left: 558px; top: 833px; width: 2.0px; height: 2.0px; border-radius: 50%; background: #ffffff; --dx: -1px; --dy: -35px; animation: pupdust 9.7s ease-in-out -2.7s infinite alternate")}></span><span className="pup-a" style={css("position: absolute; left: 672px; top: 886px; width: 3.0px; height: 3.0px; border-radius: 50%; background: #ffffff; --dx: -1px; --dy: -21px; animation: pupdust 5.5s ease-in-out -1.3s infinite alternate")}></span><span className="pup-a" style={css("position: absolute; left: 828px; top: 83px; width: 3.0px; height: 3.0px; border-radius: 50%; background: #ffffff; --dx: 11px; --dy: -36px; animation: pupdust 10.0s ease-in-out -7.8s infinite alternate")}></span><span className="pup-a" style={css("position: absolute; left: 555px; top: 358px; width: 2.0px; height: 2.0px; border-radius: 50%; background: #ffffff; --dx: -17px; --dy: -19px; animation: pupdust 9.4s ease-in-out -0.8s infinite alternate")}></span><span className="pup-a" style={css("position: absolute; left: 630px; top: 178px; width: 2.0px; height: 2.0px; border-radius: 50%; background: #ffffff; --dx: 12px; --dy: -35px; animation: pupdust 6.5s ease-in-out -2.3s infinite alternate")}></span><span className="pup-a" style={css("position: absolute; left: 216px; top: 558px; width: 2.4px; height: 2.4px; border-radius: 50%; background: #ffffff; --dx: 2px; --dy: -18px; animation: pupdust 5.4s ease-in-out -5.9s infinite alternate")}></span><span className="pup-a" style={css("position: absolute; left: 751px; top: 623px; width: 3.0px; height: 3.0px; border-radius: 50%; background: #ffffff; --dx: 12px; --dy: -17px; animation: pupdust 5.8s ease-in-out -1.2s infinite alternate")}></span><span className="pup-a" style={css("position: absolute; left: 436px; top: 802px; width: 2.0px; height: 2.0px; border-radius: 50%; background: #ffffff; --dx: 4px; --dy: -20px; animation: pupdust 5.9s ease-in-out -1.1s infinite alternate")}></span><span className="pup-a" style={css("position: absolute; left: 524px; top: 162px; width: 1.6px; height: 1.6px; border-radius: 50%; background: #ffffff; --dx: -6px; --dy: -27px; animation: pupdust 8.3s ease-in-out -6.3s infinite alternate")}></span></div></>) : null}
{(sv.isPoster) ? (<><div style={css(sv.pPhoto)}></div><div style={css(sv.pType)}></div><div style={css(sv.pTag)}></div></>) : null}
{(sv.hasFrame) ? (<><svg viewBox="0 0 100 100" preserveAspectRatio="none" style={css("position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible")}><rect className="ii-draw" x="0.5" y="0.5" width="99" height="99" rx={sv.boxRx} ry={sv.boxRy} fill="none" stroke={sv.fgFaint} strokeWidth="1" vectorEffect="non-scaling-stroke" pathLength="1" strokeDasharray="1" /></svg></>) : null}
{(sv.isCal) ? (<>
<div style={css(sv.calGrid)}>
{(sv.cells || []).map((c, $index) => (<React.Fragment key={$index}><div style={css(c)}></div></React.Fragment>))}
</div>
</>) : null}
{(sv.isFilm) ? (<>
<div style={css(sv.frame)}>
<div style={css(sv.cTL)}></div><div style={css(sv.cTR)}></div><div style={css(sv.cBL)}></div><div style={css(sv.cBR)}></div>
<div style={css("position: absolute; left: 14px; top: 14px; display: flex; align-items: center; gap: 6px")}><div className="ii-rec" style={css(sv.recDot)}></div><span style={css(sv.recText)}>REC</span></div>
<div style={css(sv.timecode)}>{sv.tc}</div>
</div>
</>) : null}
{(sv.isCurve) ? (<>
<svg viewBox="0 0 400 400" style={css("width: 86%; height: 86%")}><path d="M30 330 C 140 330, 150 70, 370 70" fill="none" stroke={sv.fgFaint} strokeWidth="1" /><path d="M30 330 C 140 330, 150 70, 370 70" fill="none" stroke={sv.fg} strokeWidth="3" strokeLinecap="round" strokeDasharray="480" strokeDashoffset={sv.dash} /><circle cx={sv.bx} cy={sv.by} r="9" fill={sv.fg} /><circle cx="30" cy="330" r="4" fill={sv.fg} /><circle cx="370" cy="70" r="4" fill={sv.fg} /></svg>
</>) : null}
{(sv.isBars) ? (<>
<div style={css(sv.barRow)}>
{(sv.bars || []).map((br, $index) => (<React.Fragment key={$index}><div style={css(br)}></div></React.Fragment>))}
</div>
</>) : null}
{(sv.isRadar) ? (<>
<div style={css("position: relative; width: 100%; height: 100%")}>
<svg viewBox="0 0 100 100" style={css("position: absolute; left: 50%; top: 50%; width: 92%; height: 92%; transform: translate(-50%,-50%) rotate(-90deg)")}><circle className="ii-draw3" cx="50" cy="50" r="15" fill="none" stroke={sv.fgFaint} strokeWidth="1" vectorEffect="non-scaling-stroke" pathLength="1" strokeDasharray="1" /><circle className="ii-draw3" cx="50" cy="50" r="31" fill="none" stroke={sv.fgFaint} strokeWidth="1" vectorEffect="non-scaling-stroke" pathLength="1" strokeDasharray="1" style={css("transition-delay: 0.25s")} /><circle className="ii-draw3" cx="50" cy="50" r="47" fill="none" stroke={sv.fgFaint} strokeWidth="1" vectorEffect="non-scaling-stroke" pathLength="1" strokeDasharray="1" style={css("transition-delay: 0.5s")} /></svg>
{(sv.pings || []).map((pg, $index) => (<React.Fragment key={$index}><div style={css(pg)}></div></React.Fragment>))}
<div style={css(sv.core)}></div>
</div>
</>) : null}
</div>
</div>
</section>
</React.Fragment>))}

<section style={css(v.secClose)}>
<div style={css(v.c6.fxWrap)} aria-hidden="true">
{(v.c6.strips || []).map((sp, $index) => (<React.Fragment key={$index}><span style={css(sp)}></span></React.Fragment>))}
{(v.c6.bands || []).map((bd, $index) => (<React.Fragment key={$index}><span style={css(bd)}></span></React.Fragment>))}
{(v.c6.shards || []).map((sh, $index) => (<React.Fragment key={$index}><span style={css(sh)}></span></React.Fragment>))}
{(v.c6.hasDraw) ? (<><svg viewBox="0 0 100 100" preserveAspectRatio="none" style={css("position: absolute; inset: 24px; width: calc(100% - 48px); height: calc(100% - 48px); overflow: visible")}><rect x="0" y="0" width="100" height="100" fill="none" stroke={v.c6.drawColor} strokeWidth="2" vectorEffect="non-scaling-stroke" pathLength="1" strokeDasharray="1" strokeDashoffset={v.c6.drawOff} /></svg></>) : null}
<div className="ii-grain" style={css(v.c6.grainStyle)}></div>
</div>
<div className={v.on6} style={css(v.rvClose)}>
<h2 className="ii-h ii-tex-d" style={css(`margin: 0; font-size: ${K.BIG}px; font-weight: 600; letter-spacing: -0.045em; line-height: 0.95`)}>Digital marketing,<br />end to end.</h2>
<p className="ii-h" style={css(`margin: 20px 0 32px; font-size: ${K.LEAD}px; color: #000000; transition-delay: 0.15s`)}>Social media, content, ads and SEO from one team.</p>
<button className="ii-pop" type="button" onClick={v.toForm} style={css("transition-delay: 0.45s; display: inline-flex; align-items: center; gap: 10px; min-height: 48px; padding: 0 28px; border-radius: 24px; border: 0; background: #000000; color: #ffffff; font-family: inherit; font-size: 16px; font-weight: 600; cursor: pointer")}>Start a project<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 5v14M5 12l7 7 7-7" /></svg></button>
</div>
</section>

<section style={css(v.secForm)}>
<div style={css(v.c7.fxWrap)} aria-hidden="true">
{(v.c7.shards || []).map((sh, $index) => (<React.Fragment key={$index}><span style={css(sh)}></span></React.Fragment>))}
</div>
<div className={v.on7} style={css(v.rvForm)}>
<p className="ii-h" style={css(`margin: 0 0 14px; font-size: ${K.EYE}px; font-weight: 600; letter-spacing: 0.16em; color: #ffffff`)} data-stop="form">START A PROJECT</p>
<h2 className="ii-h ii-tex-l" style={css(`margin: 0; font-size: ${K.FT}px; font-weight: 600; letter-spacing: -0.045em; line-height: 0.95; transition-delay: 0.12s`)}>Everything starts somewhere.</h2>
<p className="ii-h" style={css(`margin: 14px 0 32px; font-size: ${K.LEAD}px; color: #ffffff; transition-delay: 0.24s`)}>Tell us what you're imagining.</p>
{(v.notSent) ? (<>
<form className="ii-h" onSubmit={v.noSubmit} style={css("transition-delay: 0.36s; display: flex; flex-direction: column; gap: 22px")}>
<div style={css(v.row2)}>
<div style={css("display: flex; flex-direction: column; gap: 8px; flex: 1; min-width: 0")}>
<label htmlFor="ii-name" style={css("font-size: 13px; font-weight: 600; letter-spacing: 0.04em; color: #ffffff")}>Your name *</label>
<input id="ii-name" type="text" autoComplete="name" maxLength="60" value={v.fName} onChange={v.onName} style={css(v.inName)} />
{(v.eName) ? (<><span role="alert" style={css("font-size: 13px; color: #ffffff")}>↑ Please add your name.</span></>) : null}
</div>
<div style={css("display: flex; flex-direction: column; gap: 8px; flex: 1; min-width: 0")}>
<label htmlFor="ii-biz" style={css("font-size: 13px; font-weight: 600; letter-spacing: 0.04em; color: #ffffff")}>Business name</label>
<input id="ii-biz" type="text" autoComplete="organization" maxLength="80" value={v.fBiz} onChange={v.onBiz} style={css(v.inBase)} />
</div>
</div>
<div style={css(v.row2)}>
<div style={css("display: flex; flex-direction: column; gap: 8px; flex: 1; min-width: 0")}>
<label htmlFor="ii-phone" style={css("font-size: 13px; font-weight: 600; letter-spacing: 0.04em; color: #ffffff")}>WhatsApp number</label>
<input id="ii-phone" type="tel" inputMode="tel" autoComplete="tel" maxLength="20" value={v.fPhone} onChange={v.onPhone} style={css(v.inPhone)} />
{(v.ePhone) ? (<><span role="alert" style={css("font-size: 13px; color: #ffffff")}>↑ That number doesn't look right.</span></>) : null}
</div>
<div style={css("display: flex; flex-direction: column; gap: 8px; flex: 1; min-width: 0")}>
<label htmlFor="ii-email" style={css("font-size: 13px; font-weight: 600; letter-spacing: 0.04em; color: #ffffff")}>Email</label>
<input id="ii-email" type="email" inputMode="email" autoComplete="email" maxLength="100" value={v.fEmail} onChange={v.onEmail} style={css(v.inEmail)} />
{(v.eEmail) ? (<><span role="alert" style={css("font-size: 13px; color: #ffffff")}>↑ That email doesn't look right.</span></>) : null}
</div>
</div>
{(v.eContact) ? (<><span role="alert" style={css("margin-top: -12px; font-size: 13px; color: #ffffff")}>↑ Add a WhatsApp number or an email so we can reply.</span></>) : null}
<input name="website" tabIndex="-1" autoComplete="off" aria-hidden="true" style={css("position: absolute; left: -9999px; width: 1px; height: 1px; opacity: 0")} />
<fieldset style={css("border: 0; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 10px")}>
<legend style={css("padding: 0; margin-bottom: 10px; font-size: 13px; font-weight: 600; letter-spacing: 0.04em; color: #ffffff")}>What do you need help with? *</legend>
<div style={css("display: flex; flex-wrap: wrap; gap: 10px")}>
{(v.needs || []).map((nd, $index) => (<React.Fragment key={$index}>
<button className="ii-pop ii-chip" type="button" aria-pressed={nd.on} onClick={nd.pick} style={css(nd.style)}>{nd.label}</button>
</React.Fragment>))}
</div>
{(v.eNeed) ? (<><span role="alert" style={css("font-size: 13px; color: #ffffff")}>↑ Pick one.</span></>) : null}
</fieldset>
<div style={css("display: flex; flex-direction: column; gap: 8px")}>
<label htmlFor="ii-msg" style={css("font-size: 13px; font-weight: 600; letter-spacing: 0.04em; color: #ffffff")}>Tell us a little about your project *</label>
<textarea id="ii-msg" rows="4" maxLength="500" value={v.fMsg} onChange={v.onMsg} style={css(v.inMsg)}></textarea>
<div style={css("display: flex; justify-content: space-between; gap: 12px; font-size: 13px; color: #ffffff")}><span>{(v.eMsg) ? (<><span role="alert">↑ A sentence or two, please (at least 10 characters).</span></>) : null}</span><span>{v.msgCount}/500</span></div>
</div>
<div style={css("display: flex; flex-wrap: wrap; gap: 12px; align-items: center")}>
<button type="button" onClick={v.onSend} style={css("display: inline-flex; align-items: center; gap: 10px; min-height: 52px; padding: 0 30px; border-radius: 26px; border: 0; background: #ffffff; color: #000000; font-family: inherit; font-size: 16px; font-weight: 600; cursor: pointer")}>Send enquiry<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#000000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 5l7 7-7 7" /></svg></button>
<a href="https://wa.me/918910224894" target="_blank" rel="noopener" style={css("display: inline-flex; align-items: center; min-height: 52px; padding: 0 22px; color: #ffffff; font-size: 15px")}>Or chat on WhatsApp</a>
</div>
<p aria-live="polite" style={css("margin: 0; font-size: 13px; line-height: 1.5; color: #ffffff")}>{v.sendNote}</p>
</form>
</>) : null}
{(v.sent) ? (<>
<div role="status" style={css("display: flex; flex-direction: column; gap: 18px; padding: 40px 0; border-top: 1px solid rgba(255,255,255,0.4)")}>
<p style={css(`margin: 0; font-size: ${K.LEAD}px; font-weight: 600; color: #ffffff`)}>Thank you, {v.firstName}. We've got it.</p>
<p style={css("margin: 0; font-size: 16px; line-height: 1.5; color: #ffffff")}>{v.replyLine}</p>
<div style={css("display: flex; flex-wrap: wrap; gap: 12px")}>
<button type="button" onClick={v.newEnquiry} style={css("min-height: 48px; padding: 0 24px; border-radius: 24px; border: 1px solid #ffffff; background: transparent; color: #ffffff; font-family: inherit; font-size: 15px; cursor: pointer")}>Send another</button>
<a href="https://wa.me/918910224894" target="_blank" rel="noopener" style={css("display: inline-flex; align-items: center; min-height: 48px; padding: 0 22px; color: #ffffff; font-size: 15px")}>Chat with us now</a>
</div>
</div>
</>) : null}
</div>
</section>

<footer style={css(`position: relative; z-index: 10; background: #ffffff; color: #000000; padding: ${K.FPAD}px ${K.FSIDE}px; box-sizing: border-box`)}>
<div style={css(v.footGrid)}>
<div style={css("display: flex; flex-direction: column; gap: 8px")}>
<p style={css("margin: 0; font-size: 15px; font-weight: 600; letter-spacing: 0.08em")}>IMAGINE INFINITY STUDIO</p>
<p style={css("margin: 0; font-size: 14px")}>Built for what's next.</p>
<div style={css("display: flex; gap: 12px; margin-top: 10px")}>
<a href="#instagram" aria-label="Imagine Infinity on Instagram" style={css("width: 44px; height: 44px; border-radius: 22px; border: 1px solid #000000; display: inline-flex; align-items: center; justify-content: center; color: #000000")}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#000000" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.4" cy="6.6" r="1" fill="#000000" stroke="none" /></svg></a>
<a href="https://wa.me/918910224894" target="_blank" rel="noopener" aria-label="Chat with Imagine Infinity on WhatsApp" style={css("width: 44px; height: 44px; border-radius: 22px; border: 1px solid #000000; display: inline-flex; align-items: center; justify-content: center; color: #000000")}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#000000" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3.5 20.5l1.3-4.1A8.5 8.5 0 1 1 8 19.6z" /><path d="M9 8.6c.2-.5.6-.6.9-.6h.5c.2 0 .4.1.5.4l.7 1.6c.1.2 0 .5-.1.6l-.5.6c-.1.2-.1.4 0 .5.6 1 1.4 1.8 2.4 2.4.2.1.4.1.5 0l.6-.5c.2-.1.4-.2.6-.1l1.6.7c.3.1.4.3.4.5v.5c0 .4-.2.7-.6.9-.7.3-1.6.3-2.6-.1-1.9-.8-3.6-2.5-4.4-4.4-.4-1-.4-1.9-.1-2.6z" fill="#000000" stroke="none" /></svg></a>
</div>
</div>
<div style={css("display: flex; flex-direction: column; gap: 8px; font-size: 14px")}>
<a href="mailto:hello@imagineinfinity.studio" style={css("color: #000000")}>hello@imagineinfinity.studio</a>
<span>Kolkata, India</span>
</div>
</div>
<p style={css("margin: 28px 0 0; font-size: 12px; color: #000000")}>© 2026 Imagine Infinity Studio. All rights reserved.</p>
</footer>
</>) : null}

{(v.isTech) ? (<>

<section style={css(v.tr.secA)}>
<div style={css(v.tr.stageA)}>

<div style={css(v.tr.heroCopy)}>
<p style={css(v.tr.eyebrowA)}>YOUR BRAND · OUR PRICE</p>
<h2 className="ii-tex-l" style={css(v.tr.priceH)}>₹4,999</h2>
<p style={css(v.tr.leadA)}>Websites designed at our level. Built for your business.</p>
<p style={css(v.tr.vsA)}><s>Market price ₹15,000</s></p>
</div>

<div style={css(v.tr.frame)} aria-hidden="true">
<div style={css(v.tr.bar)}><span style={css(v.tr.dot)}></span><span style={css(v.tr.dot)}></span><span style={css(v.tr.dot)}></span><span style={css(v.tr.url)}>yourbrand.com</span><span style={css(v.tr.live)}>● LIVE</span></div>
<div style={css(v.tr.viewport)}>
<div style={css(v.tr.site)}>
<div style={css(v.tr.nav)}><span style={css(v.tr.logo)}>YOUR BRAND</span><span style={css(v.tr.navLinks)}>Shop&nbsp;&nbsp;&nbsp;Collections&nbsp;&nbsp;&nbsp;Story&nbsp;&nbsp;&nbsp;Contact</span><span style={css(v.tr.cart)}>Bag (2)</span></div>
<div style={css(v.tr.hero)}>
<div style={css(v.tr.heroL)}>
<span style={css(v.tr.kicker)}>NEW COLLECTION · 2026</span>
<span style={css(v.tr.siteH1)}>{(v.tr.words || []).map((w, $index) => (<React.Fragment key={$index}><span style={css(w.style)}>{w.t}</span></React.Fragment>))}</span>
<span style={css(v.tr.siteSub)}>Handcrafted pieces for the moments you keep. Made in Kolkata, delivered across India.</span>
<span style={css("display: flex; gap: 10px; flex-wrap: wrap")}><span style={css(v.tr.btnA)}>Shop the collection</span><span style={css(v.tr.btnB)}>Our story</span></span>
</div>
<div style={css(v.tr.heroArt)}><div style={css(v.tr.orb)}></div><div style={css(v.tr.ring)}></div><div style={css(v.tr.plinth)}></div></div>
</div>
<div style={css(v.tr.marquee)}><span style={css(v.tr.marqueeTrack)}>FREE SHIPPING ACROSS INDIA&nbsp;&nbsp;✦&nbsp;&nbsp;HANDMADE IN KOLKATA&nbsp;&nbsp;✦&nbsp;&nbsp;LIFETIME POLISH&nbsp;&nbsp;✦&nbsp;&nbsp;EASY RETURNS&nbsp;&nbsp;✦&nbsp;&nbsp;FREE SHIPPING ACROSS INDIA&nbsp;&nbsp;✦&nbsp;&nbsp;HANDMADE IN KOLKATA&nbsp;&nbsp;✦&nbsp;&nbsp;LIFETIME POLISH&nbsp;&nbsp;✦&nbsp;&nbsp;EASY RETURNS</span></div>
<div style={css(v.tr.shopHead)}><span style={css(v.tr.shopTitle)}>Bestsellers</span><span style={css(v.tr.shopLink)}>View all →</span></div>
<div style={css(v.tr.grid)}>
{(v.tr.prods || []).map((pd, $index) => (<React.Fragment key={$index}>
<div style={css(pd.card)}><div style={css(pd.art)}><div style={css(pd.shape)}></div></div><span style={css(pd.nameS)}>{pd.name}</span><span style={css(pd.priceS)}>{pd.price}</span></div>
</React.Fragment>))}
</div>
<div style={css(v.tr.statement)}><span style={css(v.tr.stmtText)}>“Every piece is made by hand, by people who care how it feels on you.”</span><span style={css(v.tr.stars)}>★★★★★&nbsp;&nbsp;4.9 from 1,200+ customers</span></div>
</div>
</div>
</div>

<div style={css(v.tr.paperWrap)}>
{(v.tr.halves || []).map((hv, $index) => (<React.Fragment key={$index}>
<div style={css(hv)}>
<div style={css(v.tr.paperFace)}>
<p style={css(v.tr.marketLbl)}>WHAT THE MARKET CHARGES</p>
<p style={css(v.tr.marketPrice)}>₹15,000</p>
<p style={css(v.tr.marketSub)}>for a website like this</p>
</div>
</div>
</React.Fragment>))}
</div>

</div>
</section>

<section style={css(v.tr.secB)}>
<div style={css(v.tr.stageB)}>
<div style={css(v.tr.headB)}>
<p style={css(v.tr.eyebrowB)}>PRICING</p>
<h2 style={css(v.tr.h2B)}>Pick your level.</h2>
<p style={css(v.tr.subB)}>One-time price. Your website, yours to keep.</p>
</div>
<div style={css(v.tr.track)}>
{(v.tr.pk || []).map((pk, $index) => (<React.Fragment key={$index}>
<article style={css(pk.style)}>
<div style={css("display: flex; justify-content: space-between; align-items: baseline")}><span style={css(pk.numStyle)}>LEVEL {pk.n}</span><span style={css(pk.tagStyle)}>{pk.tag}</span></div>
<h3 style={css(pk.nameStyle)}>{pk.name}</h3>
<p style={css(pk.descStyle)}>{pk.desc}</p>
<div style={css("flex: 1")}></div>
<p style={css(pk.refStyle)}>{pk.ref}</p>
<p style={css(pk.priceStyle)}>{pk.price}</p>
</article>
</React.Fragment>))}
</div>
<div style={css(v.tr.progB)}><div style={css(v.tr.progFill)}></div></div>
</div>
</section>

<section style={css(v.tr.secC)}>
<div style={css(v.tr.stageC)}>
<div style={css(v.tr.wrapC)}>
<div style={css(v.tr.headC)}>
<p style={css(v.tr.eyebrowC)}>HOW WE WORK</p>
<h2 style={css(v.tr.h2C)}>Four steps. Zero stress.</h2>
</div>
<div style={css(v.tr.stepsC)}>
<div style={css(v.tr.railC)}><div style={css(v.tr.railFill)}></div></div>
{(v.tr.steps || []).map((st, $index) => (<React.Fragment key={$index}>
<div style={css(st.row)}>
<div style={css(st.dot)}>{st.n}</div>
<div style={css(st.text)}><p style={css(st.tStyle)}>{st.t}</p><p style={css(st.dStyle)}>{st.d}</p></div>
</div>
</React.Fragment>))}
</div>
</div>
</div>
</section>

<section style={css(v.tr.secD)}>
<div style={css(v.tr.stageD)}>
<div style={css(v.tr.wrapD)}>
<div style={css(v.tr.copyD)}>
<p style={css(v.tr.eyebrowD)}>WEBSITES THAT RANK</p>
<h2 style={css(v.tr.h2D)}>From page nine to number one.</h2>
<div style={css(v.tr.pillsD)}><span style={css(v.tr.pillD)}>SEO</span><span style={css(v.tr.pillD)}>Website + SEO</span></div>
<p style={css(v.tr.noteD)}>Rankings depend on competition and search engines; no position is guaranteed.</p>
</div>
<div style={css(v.tr.serp)} aria-hidden="true">
<div style={css(v.tr.searchBox)}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#000000" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg><span>{v.tr.query}</span></div>
<div style={css(v.tr.serpList)}>
{(v.tr.results || []).map((rs, $index) => (<React.Fragment key={$index}>
<div style={css(rs.style)}><span style={css(rs.rankStyle)}>{rs.rank}</span><div style={css("display: flex; flex-direction: column; gap: 6px; flex: 1; min-width: 0")}><span style={css(rs.titleStyle)}>{rs.title}</span><span style={css(rs.line)}></span></div></div>
</React.Fragment>))}
</div>
</div>
</div>
</div>
</section>

<section style={css(v.tr.secE)}>
<div style={css(v.tr.stageE)}>
<div style={css(v.tr.wrapE)}>
<div style={css(v.tr.copyE)}>
<p style={css(v.tr.eyebrowE)}>AI AGENT · VOICE AGENT</p>
<h2 className="ii-tex-l" style={css(v.tr.h2E)}>Futuristic AI.</h2>
<p style={css(v.tr.leadE)}>Replies to every message. Answers every call. Day and night.</p>
</div>
<div style={css(v.tr.panelsE)}>
<div style={css(v.tr.chat)} aria-hidden="true">
<p style={css(v.tr.panelLbl)}>AI AGENT · WHATSAPP</p>
{(v.tr.msgs || []).map((mg, $index) => (<React.Fragment key={$index}><div style={css(mg.style)}>{mg.text}</div></React.Fragment>))}
</div>
<div style={css(v.tr.voice)} aria-hidden="true">
<p style={css(v.tr.panelLbl)}>VOICE AGENT · INCOMING CALL</p>
<div style={css(v.tr.wave)}>{(v.tr.bars || []).map((wb, $index) => (<React.Fragment key={$index}><span style={css(wb)}></span></React.Fragment>))}</div>
<p style={css(v.tr.callLine)}>{v.tr.callText}</p>
</div>
</div>
</div>
</div>
</section>

<section style={css(v.tr.secF)}>
<div style={css(v.tr.stageF)}>
<div style={css(v.tr.wrapF)}>
<div style={css(v.tr.copyF)}>
<p style={css(v.tr.eyebrowF)}>CUSTOM SOFTWARE</p>
<h2 style={css(v.tr.h2F)}>Built For You.</h2>
<p style={css(v.tr.leadF)}>Built for you, with you.</p>
</div>
<div style={css(v.tr.board)} aria-hidden="true">
{(v.tr.mods || []).map((md, $index) => (<React.Fragment key={$index}><div style={css(md.style)}><span style={css(md.lblStyle)}>{md.label}</span><span style={css(md.lineStyle)}></span><span style={css(md.lineStyle2)}></span></div></React.Fragment>))}
</div>
</div>
</div>
</section>
<section style={css(v.secTech)}>
<div style={css(v.tLineStyle)} aria-hidden="true"></div>
<div className={v.onTc} style={css(v.rvTech)}>
<p className="ii-h" style={css(`margin: 0 0 14px; font-size: ${K.EYE}px; font-weight: 600; letter-spacing: 0.16em; color: #ffffff`)} data-stop="form">START A TECH PROJECT</p>
<h2 className="ii-h" style={css(`margin: 0; font-size: ${K.FT}px; font-weight: 600; letter-spacing: -0.045em; line-height: 0.95; color: #ffffff; transition-delay: 0.12s`)}>Let's build it.</h2>
<p className="ii-h" style={css(`margin: 14px 0 32px; font-size: ${K.LEAD}px; color: #ffffff; transition-delay: 0.24s`)}>Websites and software, built for your business.</p>
{(v.tNotSent) ? (<>
<form className="ii-h" onSubmit={v.noSubmit} style={css("transition-delay: 0.36s; display: flex; flex-direction: column; gap: 48px")}>

<fieldset style={css("border: 0; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 14px")}>
<legend style={css(v.stepLbl)}>1 · What do you need? *</legend>
<div style={css(v.cardGrid)}>
{(v.tTypeCards || []).map((tk, $index) => (<React.Fragment key={$index}>
<button className="ii-pop ii-chip" type="button" aria-pressed={tk.on} onClick={tk.pick} style={css(tk.style)}><span style={css(tk.tStyle)}>{tk.label}</span><span style={css(tk.hStyle)}>{tk.hint}</span></button>
</React.Fragment>))}
</div>
{(v.tHasSplit) ? (<>
<div role="group" aria-label={v.tSplitLabel} style={css(v.splitBar)}>
{(v.tSplit || []).map((hs, $index) => (<React.Fragment key={$index}>
<button type="button" aria-pressed={hs.on} onClick={hs.pick} style={css(hs.style)}><span style={css("font-size: 16px; font-weight: 600; line-height: 1.25")}>{hs.label}</span><span style={css(hs.hStyle)}>{hs.hint}</span></button>
</React.Fragment>))}
</div>
</>) : null}
{(v.tE.type) ? (<><span role="alert" style={css("font-size: 13px; color: #ffffff; font-weight: 600")}>↑ {v.tTypeErr}</span></>) : null}
</fieldset>

{(v.tHasType) ? (<>
<div style={css("display: flex; flex-direction: column; gap: 36px")}>
<p style={css(v.stepLbl)}>2 · About your project</p>
{(v.tQs || []).map((q, $index) => (<React.Fragment key={$index}>
<div style={css("display: flex; flex-direction: column; gap: 10px")}>
{(q.isChoice) ? (<>
<fieldset style={css("border: 0; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 10px")}>
<legend style={css("padding: 0; margin-bottom: 6px; margin: 0; font-size: 15px; font-weight: 600; color: #ffffff")}>{q.label}</legend>
{(q.hasHelp) ? (<><p style={css("margin: 0; font-size: 14px; line-height: 1.45; color: #ffffff; opacity: 0.75")}>{q.help}</p></>) : null}
<div style={css(q.wrap)}>
{(q.opts || []).map((o, $index) => (<React.Fragment key={$index}>
<button className="ii-chip" type="button" aria-pressed={o.on} onClick={o.pick} style={css(o.style)}><span style={css(o.tStyle)}>{o.label}</span>{(o.hasHint) ? (<><span style={css(o.hStyle)}>{o.hint}</span></>) : null}</button>
</React.Fragment>))}
</div>
</fieldset>
</>) : null}
{(q.isText) ? (<>
<label htmlFor={q.domId} style={css("margin: 0; font-size: 15px; font-weight: 600; color: #ffffff")}>{q.label}</label>
{(q.hasHelp) ? (<><p style={css("margin: 0; font-size: 14px; line-height: 1.45; color: #ffffff; opacity: 0.75")}>{q.help}</p></>) : null}
<input id={q.domId} type={q.inputType} placeholder={q.ph} maxLength={q.max} value={q.val} onChange={q.onChange} style={css(q.inStyle)} />
</>) : null}
{(q.isLong) ? (<>
<label htmlFor={q.domId} style={css("margin: 0; font-size: 15px; font-weight: 600; color: #ffffff")}>{q.label}</label>
{(q.hasHelp) ? (<><p style={css("margin: 0; font-size: 14px; line-height: 1.45; color: #ffffff; opacity: 0.75")}>{q.help}</p></>) : null}
<textarea id={q.domId} rows="3" placeholder={q.ph} maxLength={q.max} value={q.val} onChange={q.onChange} style={css(q.inStyle)}></textarea>
<span style={css("align-self: flex-end; font-size: 12px; color: #ffffff; opacity: 0.6")}>{q.count}</span>
</>) : null}
{(q.isFiles) ? (<>
<p style={css("margin: 0; font-size: 15px; font-weight: 600; color: #ffffff")}>{q.label}</p>
{(q.hasHelp) ? (<><p style={css("margin: 0; font-size: 14px; line-height: 1.45; color: #ffffff; opacity: 0.75")}>{q.help}</p></>) : null}
<label htmlFor={q.domId} style={css(q.dropStyle)}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" /></svg><span>Add photos, logo or documents</span><span style={css("font-size: 12px; opacity: 0.7")}>{q.fileCount}</span></label>
<input id={q.domId} type="file" multiple accept="image/jpeg,image/png,image/webp,application/pdf" onChange={q.onFiles} style={css("position: absolute; width: 1px; height: 1px; opacity: 0; overflow: hidden")} />
{(q.hasFiles) ? (<>
<ul style={css("list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 6px")}>
{(q.files || []).map((fl, $index) => (<React.Fragment key={$index}>
<li style={css("display: flex; align-items: center; gap: 10px; justify-content: space-between; padding: 8px 0 8px 14px; border: 1px solid rgba(255,255,255,0.2); border-radius: 12px; font-size: 14px; color: #ffffff")}><span style={css("overflow: hidden; text-overflow: ellipsis; white-space: nowrap")}>{fl.name} <span style={css("opacity: 0.6")}>· {fl.size}</span></span><button type="button" aria-label={fl.aria} onClick={fl.remove} style={css("flex: none; width: 44px; height: 32px; border: 0; background: transparent; color: #ffffff; font-size: 18px; cursor: pointer")}>×</button></li>
</React.Fragment>))}
</ul>
</>) : null}
{(q.hasFileErr) ? (<><span role="alert" style={css("font-size: 13px; color: #ffffff; font-weight: 600")}>{q.fileErr}</span></>) : null}
</>) : null}
{(q.bad) ? (<><span role="alert" style={css("font-size: 13px; color: #ffffff; font-weight: 600")}>↑ {q.err}</span></>) : null}
</div>
</React.Fragment>))}
</div>

<div style={css("display: flex; flex-direction: column; gap: 22px")}>
<p style={css(v.stepLbl)}>3 · Your details</p>
<div style={css(v.row2)}>
<div style={css("display: flex; flex-direction: column; gap: 8px; flex: 1; min-width: 0")}>
<label htmlFor="ii-c-name" style={css("font-size: 13px; font-weight: 600; letter-spacing: 0.04em; color: #ffffff")}>Your name *</label>
<input id="ii-c-name" type="text" autoComplete="name" maxLength="60" value={v.tC.name} onChange={v.onC.name} style={css(v.tCIn.name)} />
{(v.tCE.name) ? (<><span role="alert" style={css("font-size: 13px; color: #ffffff; font-weight: 600")}>↑ Please add your name.</span></>) : null}
</div>
<div style={css("display: flex; flex-direction: column; gap: 8px; flex: 1; min-width: 0")}>
<label htmlFor="ii-c-biz" style={css("font-size: 13px; font-weight: 600; letter-spacing: 0.04em; color: #ffffff")}>Business name *</label>
<input id="ii-c-biz" type="text" autoComplete="organization" maxLength="80" value={v.tC.biz} onChange={v.onC.biz} style={css(v.tCIn.biz)} />
{(v.tCE.biz) ? (<><span role="alert" style={css("font-size: 13px; color: #ffffff; font-weight: 600")}>↑ Please add your business name.</span></>) : null}
</div>
</div>
<div style={css(v.row2)}>
<div style={css("display: flex; flex-direction: column; gap: 8px; flex: 1; min-width: 0")}>
<label htmlFor="ii-c-phone" style={css("font-size: 13px; font-weight: 600; letter-spacing: 0.04em; color: #ffffff")}>WhatsApp number *</label>
<input id="ii-c-phone" type="tel" inputMode="tel" autoComplete="tel" maxLength="20" value={v.tC.phone} onChange={v.onC.phone} style={css(v.tCIn.phone)} />
{(v.tCE.phone) ? (<><span role="alert" style={css("font-size: 13px; color: #ffffff; font-weight: 600")}>↑ Please add a WhatsApp number we can reach you on.</span></>) : null}
</div>
<div style={css("display: flex; flex-direction: column; gap: 8px; flex: 1; min-width: 0")}>
<label htmlFor="ii-c-email" style={css("font-size: 13px; font-weight: 600; letter-spacing: 0.04em; color: #ffffff")}>Email (optional)</label>
<input id="ii-c-email" type="email" inputMode="email" autoComplete="email" maxLength="100" value={v.tC.email} onChange={v.onC.email} style={css(v.tCIn.email)} />
{(v.tCE.email) ? (<><span role="alert" style={css("font-size: 13px; color: #ffffff; font-weight: 600")}>↑ That email doesn't look right.</span></>) : null}
</div>
</div>
<input name="website" tabIndex="-1" autoComplete="off" aria-hidden="true" style={css("position: absolute; left: -9999px; width: 1px; height: 1px; opacity: 0")} />
</div>

<div style={css("display: flex; flex-wrap: wrap; gap: 12px; align-items: center")}>
<button type="button" onClick={v.onSendT} style={css("display: inline-flex; align-items: center; gap: 10px; min-height: 52px; padding: 0 30px; border-radius: 26px; border: 0; background: #ffffff; color: #000000; font-family: inherit; font-size: 16px; font-weight: 600; cursor: pointer")}>Send enquiry<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#000000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 5l7 7-7 7" /></svg></button>
<a href="https://wa.me/918910224894" target="_blank" rel="noopener" style={css("display: inline-flex; align-items: center; min-height: 52px; padding: 0 22px; color: #ffffff; font-size: 15px")}>Or chat on WhatsApp</a>
</div>
<p aria-live="polite" style={css("margin: 0; margin-top: -32px; font-size: 13px; line-height: 1.5; color: #ffffff")}>{v.tSendNote}</p>
</>) : null}
</form>
</>) : null}
{(v.tSent) ? (<>
<div role="status" style={css("display: flex; flex-direction: column; gap: 18px; padding: 40px 0; border-top: 1px solid rgba(255,255,255,0.3)")}>
<p style={css(`margin: 0; font-size: ${K.LEAD}px; font-weight: 600; color: #ffffff`)}>Thank you, {v.tFirst}. We've got it.</p>
<p style={css("margin: 0; font-size: 16px; line-height: 1.5; color: #ffffff")}>{v.tReply}</p>
<div style={css("display: flex; flex-wrap: wrap; gap: 12px")}>
<button type="button" onClick={v.newTech} style={css("min-height: 48px; padding: 0 24px; border-radius: 24px; border: 1px solid #ffffff; background: transparent; color: #ffffff; font-family: inherit; font-size: 15px; cursor: pointer")}>Send another</button>
<a href="https://wa.me/918910224894" target="_blank" rel="noopener" style={css("display: inline-flex; align-items: center; min-height: 48px; padding: 0 22px; color: #ffffff; font-size: 15px")}>Chat with us now</a>
</div>
</div>
</>) : null}
</div>
</section>
<footer style={css(`position: relative; z-index: 10; background: #ffffff; color: #000000; color: #000000; padding: ${K.FPAD}px ${K.FSIDE}px; box-sizing: border-box`)}>
<div style={css(v.footGrid)}>
<div style={css("display: flex; flex-direction: column; gap: 8px")}>
<p style={css("margin: 0; font-size: 15px; font-weight: 600; letter-spacing: 0.08em")}>IMAGINE INFINITY STUDIO</p>
<p style={css("margin: 0; font-size: 14px")}>Built for what's next.</p>
<div style={css("display: flex; gap: 12px; margin-top: 10px")}>
<a href="#instagram" aria-label="Imagine Infinity on Instagram" style={css("width: 44px; height: 44px; border-radius: 22px; border: 1px solid #000000; display: inline-flex; align-items: center; justify-content: center; color: #000000")}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#000000" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.4" cy="6.6" r="1" fill="#000000" stroke="none" /></svg></a>
<a href="https://wa.me/918910224894" target="_blank" rel="noopener" aria-label="Chat with Imagine Infinity on WhatsApp" style={css("width: 44px; height: 44px; border-radius: 22px; border: 1px solid #000000; display: inline-flex; align-items: center; justify-content: center; color: #000000")}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#000000" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3.5 20.5l1.3-4.1A8.5 8.5 0 1 1 8 19.6z" /><path d="M9 8.6c.2-.5.6-.6.9-.6h.5c.2 0 .4.1.5.4l.7 1.6c.1.2 0 .5-.1.6l-.5.6c-.1.2-.1.4 0 .5.6 1 1.4 1.8 2.4 2.4.2.1.4.1.5 0l.6-.5c.2-.1.4-.2.6-.1l1.6.7c.3.1.4.3.4.5v.5c0 .4-.2.7-.6.9-.7.3-1.6.3-2.6-.1-1.9-.8-3.6-2.5-4.4-4.4-.4-1-.4-1.9-.1-2.6z" fill="#000000" stroke="none" /></svg></a>
</div>
</div>
<div style={css("display: flex; flex-direction: column; gap: 8px; font-size: 14px")}>
<a href="mailto:hello@imagineinfinity.studio" style={css("color: #000000")}>hello@imagineinfinity.studio</a>
<span>Kolkata, India</span>
</div>
</div>
<p style={css("margin: 28px 0 0; font-size: 12px; color: #000000")}>© 2026 Imagine Infinity Studio. All rights reserved.</p>
</footer>
</>) : null}


</div>

    );
  }
}

export default function Home() {
  return (
    <>
      <h1 className="sr-only">Imagine Infinity: digital marketing and tech for your business</h1>
      <HomeLogic />
    </>
  );
}
