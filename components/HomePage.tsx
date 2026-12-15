import React, { useEffect, useRef, useState } from 'react';
import { withBase } from '@rspress/core/runtime';
import './home.css';

const REPO = 'https://github.com/gox-projects';
const CORE_REPO = 'https://github.com/robertpanvip/gox-core';
// 站内跳转统一经 withBase，自动适配部署 base（如 GitHub Pages 子路径）。
const doc = (p: string) => withBase(p);

/* ---------------- 代码高亮（轻量，无第三方依赖） ---------------- */
function highlight(code: string): React.ReactNode[] {
  const tokenRe = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|`[^`]*`|"(?:[^"\\]|\\.)*"|'[^']*'|\b(?:package|import|func|type|struct|enum|pub|sig|if|else|for|return|var|const|is|switch|case|default|break|continue|nil|true|false|string|int|bool|float64|any|map)\b|\b\d+(?:\.\d+)?\b)/g;
  const out: React.ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = tokenRe.exec(code))) {
    if (m.index > last) out.push(code.slice(last, m.index));
    const t = m[0];
    let cls = 'tok';
    if (t.startsWith('//') || t.startsWith('/*')) cls = 'tok-comment';
    else if (t.startsWith('`') || t.startsWith('"') || t.startsWith("'")) cls = 'tok-str';
    else if (/^\d/.test(t)) cls = 'tok-num';
    else cls = 'tok-kw';
    out.push(<span key={k++} className={cls}>{t}</span>);
    last = m.index + t.length;
  }
  if (last < code.length) out.push(code.slice(last));
  return out;
}

function CodeBlock({ code, lang, label }: { code: string; lang: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard?.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  };
  return (
    <div className="gx-code">
      <div className="gx-code-head">
        <span className="gx-code-dots"><i /><i /><i /></span>
        <span className="gx-code-label">{label || lang}</span>
        <button className="gx-code-copy" onClick={copy}>{copied ? '已复制' : '复制'}</button>
      </div>
      <pre><code>{highlight(code)}</code></pre>
    </div>
  );
}

/* ---------------- 图标 ---------------- */
const Icon: React.FC<{ name: string }> = ({ name }) => {
  const paths: Record<string, React.ReactNode> = {
    bolt: <path d="M13 2 4.5 13.5H11l-1 8.5L19.5 10H13z" />,
    layers: <><path d="m12 2 9 5-9 5-9-5 9-5Z" /><path d="m3 12 9 5 9-5" /><path d="m3 17 9 5 9-5" /></>,
    pulse: <path d="M2 12h4l3-8 4 16 3-8h6" />,
    go: <><circle cx="12" cy="12" r="9" /><path d="M8 9h5M8 12h8M8 15h8" /></>,
    chain: <><path d="M9 15l6-6" /><path d="M11 6l1-1a4 4 0 0 1 6 6l-1 1" /><path d="M13 18l-1 1a4 4 0 0 1-6-6l1-1" /></>,
    eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>,
    box: <><path d="M21 16V8l-9-5-9 5v8l9 5 9-5Z" /><path d="m3 8 9 5 9-5M12 13v8" /></>,
    rocket: <><path d="M5 15c-1 1-1 4-1 4s3 0 4-1" /><path d="M12 15 9 12c1-5 5-9 11-9 0 6-4 10-9 11Z" /><circle cx="15" cy="9" r="1.5" /></>,
    github: <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.9 1.53 2.36 1.09 2.94.83.09-.65.35-1.09.64-1.34-2.22-.25-4.56-1.11-4.56-4.95 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.85-2.34 4.7-4.57 4.95.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" />,
    arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
    terminal: <><path d="m4 17 6-5-6-5" /><path d="M12 19h8" /></>,
  };
  return (
    <svg className="gx-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
      style={name === 'github' ? { fill: 'currentColor', stroke: 'none' } : undefined}>
      {paths[name] || paths.box}
    </svg>
  );
}

/* ---------------- 区块 ---------------- */
const features = [
  { icon: 'bolt', title: '以 Go 为基底', desc: '所有标准 Go 语法原样可用，在此之上按需增加语法糖，零学习迁移成本。' },
  { icon: 'eye', title: '零运行时魔法', desc: '转译为等价、可读、可直接 go build 的标准 Go 源码，调试所见即所得。' },
  { icon: 'pulse', title: 'Signal 响应式', desc: '细粒度依赖追踪，函数式读写，条件分支与 Keyed For 自动重绘。' },
  { icon: 'box', title: 'JSX 场景树', desc: 'JSX 编译为 opcode 模板 + getter，跨 Web / Rust / GPUI 多后端统一渲染。' },
  { icon: 'chain', title: '集合链式调用', desc: 'map / filter / reduce 等泛型方法，切片按需提升，保留不可变语义。' },
  { icon: 'layers', title: '双向 Sourcemap', desc: '.gx 与生成 .go 双向映射，错误精准回溯，产物不污染源码树。' },
];

const gxSample = [
  'package main',
  '',
  'import (',
  '  app "github.com/robertpanvip/gox-core/runtime/app"',
  '  scene "github.com/robertpanvip/gox-core/runtime/scene"',
  '  web "github.com/gox-projects/gox-backend/web"',
  ')',
  '',
  'func Button() *scene.Instance {',
  '  sig count = 0',
  '  inc := func() { count = count + 1 }',
  '  return <button onClick={inc} padding="10px 18px"',
  '    borderRadius="8" bg="#2563eb" color="#ffffff"',
  '    fontSize="14" weight="600" cursor="pointer">',
  '    点击 {count} 次',
  '  </button>',
  '}',
  '',
  'func main() {',
  '  handle := app.use(web.NewBackend())',
  '  _, err := handle.render(() => <Button/>,',
  '    {title: "Gox", width: 800, height: 600})',
  '  if err != nil { panic(err) }',
  '  if err := handle.run(); err != nil { panic(err) }',
  '}',
].join('\n');

const goSample = [
  '// 由 gox 转译生成，可读、可 go build',
  'func p_Button() *scene.Instance {',
  '  var count = signal.New(0)',
  '  inc := func() { count(count()+1) }',
  '  return scene.Render(scene.Template{',
  '    Ops: []scene.Op{',
  '      {Code: scene.OpElem, Arg: "button"},',
  '      {Code: scene.OpEvent, Key: "onClick", Slot: 0},',
  '      {Code: scene.OpAttr, Key: "padding", Arg: "10px 18px"},',
  '      {Code: scene.OpAttr, Key: "border-radius", Arg: "8"},',
  '      {Code: scene.OpAttr, Key: "bg", Arg: "#2563eb"},',
  '      {Code: scene.OpAttr, Key: "color", Arg: "#ffffff"},',
  '      {Code: scene.OpAttr, Key: "font-size", Arg: "14"},',
  '      {Code: scene.OpAttr, Key: "weight", Arg: "600"},',
  '      {Code: scene.OpAttr, Key: "cursor", Arg: "pointer"},',
  '      {Code: scene.OpDynChild, Slot: 1},',
  '      {Code: scene.OpClose},',
  '    }, N: 9,',
  '  }, func() any { return inc },',
  '     func() any { return count() })',
  '}',
].join('\n');

// 跨端能力：一份场景树，四套后端；桌面端能力以代码为准。
const backends = [
  { name: 'Web', mod: 'gox-backend/web', desc: '浏览器 · DOM + Canvas / WASM', ctor: 'web.NewBackend()' },
  { name: 'Skia', mod: 'gox-backend/skia', desc: '桌面原生窗口 · Skia 绘制', ctor: 'skia.NewBackend()' },
  { name: 'Rust', mod: 'gox-backend/rust/go', desc: 'Rust 原生运行时 · 含 Android', ctor: 'rustbackend.NewBackend()' },
  { name: 'GPUI', mod: 'gox-backend-gpui/go', desc: 'GPUI 原生 · GPU 渲染', ctor: 'gpubackend.NewBackend()' },
];

const desktopCaps = [
  { icon: 'layers', title: '多后端统一', desc: '一份 JSX 场景树，换一行 import 切换 Web / Skia / Rust / GPUI，后端只依赖 app.Backend 契约。' },
  { icon: 'box', title: '预制组件库', desc: 'Button / Input / Select / Table / Editor / FilePicker 等几十个苹果主题组件，四端一致渲染。' },
  { icon: 'pulse', title: '中文 IME 输入', desc: '组合输入回传与组字态显示，自绘编辑器与输入框均可流畅输入中文。' },
  { icon: 'bolt', title: '桌面原生能力', desc: '高 DPI 缩放、高刷帧循环、原生文件对话框、多窗口，以及 DEV 源码热更新。' },
];

const repos = [
  { name: 'gox-core', org: '语言核心', desc: '编译器、LSP、运行时与预制控件库。纯语言核心，对渲染后端零编译依赖。', url: CORE_REPO, tag: 'Compiler' },
  { name: 'gox-backend', org: '渲染后端', desc: 'Skia / Rust / Web / GPU 渲染后端实现，只依赖 app.Backend 契约。', url: `${REPO}/gox-backend`, tag: 'Backend' },
  { name: 'gox-sample', org: '示例与工具', desc: '命令行工具与依赖后端的跨平台示例，想跑真实窗口从这开始。', url: 'https://github.com/robertpanvip/gox-sample', tag: 'Examples' },
];

const quickSteps = [
  { n: '01', title: '安装 gox', desc: '一键脚本校验 SHA256，或 go install 原生安装。', cmd: 'curl -fsSL https://raw.githubusercontent.com/robertpanvip/gox-core/main/scripts/install.sh | bash' },
  { n: '02', title: '初始化项目', desc: '生成 go.mod 与最小 main.gx。', cmd: 'gox init myapp && cd myapp' },
  { n: '03', title: '运行', desc: '转译后直接 go run，产物放临时目录。', cmd: 'gox run main.gx' },
];

function Reveal({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  // 内容始终可见（利于 SEO 与整页抓取）；滚动进入视口时仅做一次轻微上浮动画。
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setShown(true); io.disconnect(); } }, { threshold: 0.12 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className={`gx-reveal ${shown ? 'is-in' : ''} ${className}`}>{children}</div>;
}

export default function HomePage() {
  return (
    <div className="gx-site">
      {/* ============ HERO ============ */}
      <section className="gx-hero">
        <div className="gx-hero-glow" />
        <div className="gx-wrap gx-hero-inner">
          <div className="gx-hero-copy">
            <span className="gx-badge"><span className="gx-badge-dot" /> GoX · 以 Go 为基底的语言</span>
            <h1 className="gx-hero-title">
              写 <span className="gx-grad">Go</span>，<br />只多一点点语法糖。
            </h1>
            <p className="gx-hero-sub">
              GoX（<code>.gx</code>）是一门以 Go 为基底的语言：所有标准 Go 语法原样可用，
              在此之上增加 JSX、Signal 响应式、集合链式等语法糖，转译为<strong>等价、可读、可 go build</strong> 的标准 Go 源码。
            </p>
            <div className="gx-hero-actions">
              <a className="gx-btn gx-btn-primary" href={doc('/guide/start/getting-started')}>
                快速开始 <Icon name="arrow" />
              </a>
              <a className="gx-btn gx-btn-ghost" href={CORE_REPO} target="_blank" rel="noreferrer">
                <Icon name="github" /> GitHub
              </a>
            </div>
            <div className="gx-hero-meta">
              <span><Icon name="terminal" /> Go 1.27+</span>
              <span><Icon name="eye" /> 产物可读可调试</span>
              <span><Icon name="layers" /> 双向 Sourcemap</span>
            </div>
          </div>
          <div className="gx-hero-code">
            <CodeBlock code={gxSample} lang="gx" label="counter.gx" />
          </div>
        </div>
        <div className="gx-hero-wave" />
      </section>

      {/* ============ 特性 ============ */}
      <section className="gx-section" id="features">
        <div className="gx-wrap">
          <Reveal>
            <div className="gx-head">
              <span className="gx-eyebrow">WHY GOX</span>
              <h2 className="gx-h2">保留 Go 的一切，<span className="gx-grad">补上缺失的表达力</span></h2>
              <p className="gx-lead">生成代码就是标准 Go——没有黑盒运行时，没有私有 VM，随时可提交、阅读、调试。</p>
            </div>
          </Reveal>
          <div className="gx-feature-grid">
            {features.map((f, i) => (
              <Reveal key={f.title} className="gx-reveal-item" >
                <div className="gx-feature" style={{ transitionDelay: `${i * 60}ms` }}>
                  <div className="gx-feature-icon"><Icon name={f.icon} /></div>
                  <h3>{f.title}</h3>
                  <p>{f.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============ 代码对比 ============ */}
      <section className="gx-section gx-section-alt" id="syntax">
        <div className="gx-wrap">
          <Reveal>
            <div className="gx-head">
              <span className="gx-eyebrow">SOURCE → GO</span>
              <h2 className="gx-h2">你写的，和编译器产出的</h2>
              <p className="gx-lead">语法糖降级为直白 opcode 模板，产物位于临时目录，绝不混入源码树。</p>
            </div>
          </Reveal>
          <Reveal>
            <div className="gx-compare">
              <div className="gx-compare-col">
                <div className="gx-compare-tag gx-compare-tag-gx">GOX 源码</div>
                <CodeBlock code={gxSample} lang="gx" label="counter.gx" />
              </div>
              <div className="gx-compare-arrow"><Icon name="arrow" /></div>
              <div className="gx-compare-col">
                <div className="gx-compare-tag gx-compare-tag-go">生成 GO</div>
                <CodeBlock code={goSample} lang="go" label="counter.go" />
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ============ 跨端能力 ============ */}
      <section className="gx-section" id="crossplatform">
        <div className="gx-wrap">
          <Reveal>
            <div className="gx-head">
              <span className="gx-eyebrow">DESKTOP &amp; BEYOND</span>
              <h2 className="gx-h2">不止是语言，<span className="gx-grad">是完整的桌面框架</span></h2>
              <p className="gx-lead">一份场景树渲染到四种宿主，组件库、中文输入、DPI、多窗口与热更新开箱即用。</p>
            </div>
          </Reveal>
          <div className="gx-feature-grid gx-feature-grid-4">
            {desktopCaps.map((c, i) => (
              <Reveal key={c.title} className="gx-reveal-item">
                <div className="gx-feature" style={{ transitionDelay: `${i * 60}ms` }}>
                  <div className="gx-feature-icon"><Icon name={c.icon} /></div>
                  <h3>{c.title}</h3>
                  <p>{c.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal>
            <div className="gx-backend-grid">
              {backends.map((b) => (
                <a key={b.name} className="gx-backend" href={`${REPO}/${b.mod.split('/').slice(0, 2).join('/')}`} target="_blank" rel="noreferrer">
                  <span className="gx-backend-name">{b.name}</span>
                  <span className="gx-backend-desc">{b.desc}</span>
                  <code>{b.ctor}</code>
                </a>
              ))}
            </div>
          </Reveal>
          <Reveal>
            <div className="gx-platform-note">
              想看完整能力？阅读<a href={doc('/guide/desktop/backends')}>后端矩阵</a> ·
              <a href={doc('/guide/desktop/widgets')}>组件库</a> ·
              <a href={doc('/guide/desktop/platform')}>桌面平台能力</a>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ============ 三仓架构 ============ */}
      <section className="gx-section" id="architecture">
        <div className="gx-wrap">
          <Reveal>
            <div className="gx-head">
              <span className="gx-eyebrow">ARCHITECTURE</span>
              <h2 className="gx-h2">三仓协作，<span className="gx-grad">边界清晰</span></h2>
              <p className="gx-lead">语言核心、渲染后端、示例工具独立发布；安装使用 Go 模块代理，源码联调时才用 go.work 引用本地仓库。</p>
            </div>
          </Reveal>
          <div className="gx-repo-grid">
            {repos.map((r, i) => (
              <Reveal key={r.name} className="gx-reveal-item">
                <a className="gx-repo" href={r.url} target="_blank" rel="noreferrer" style={{ transitionDelay: `${i * 80}ms` }}>
                  <div className="gx-repo-top">
                    <span className="gx-repo-tag">{r.tag}</span>
                    <Icon name="github" />
                  </div>
                  <h3>{r.name}</h3>
                  <span className="gx-repo-org">{r.org}</span>
                  <p>{r.desc}</p>
                  <span className="gx-repo-link">查看仓库 <Icon name="arrow" /></span>
                </a>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============ 快速开始 ============ */}
      <section className="gx-section gx-section-alt" id="quickstart">
        <div className="gx-wrap">
          <Reveal>
            <div className="gx-head">
              <span className="gx-eyebrow">QUICK START</span>
              <h2 className="gx-h2">三步，跑起来</h2>
              <p className="gx-lead">前置仅需 Go 1.27+。gox 是转译层，产物最终由 Go 工具链编译。</p>
            </div>
          </Reveal>
          <div className="gx-steps">
            {quickSteps.map((s, i) => (
              <Reveal key={s.n} className="gx-reveal-item">
                <div className="gx-step" style={{ transitionDelay: `${i * 90}ms` }}>
                  <span className="gx-step-n">{s.n}</span>
                  <h3>{s.title}</h3>
                  <p>{s.desc}</p>
                  <div className="gx-step-cmd"><code>{s.cmd}</code></div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============ CTA ============ */}
      <section className="gx-cta">
        <div className="gx-cta-glow" />
        <div className="gx-wrap gx-cta-inner">
          <Reveal>
            <h2 className="gx-h2">准备好用 Go 写 UI 了吗？</h2>
            <p className="gx-lead">从快速开始指南出发，几分钟写出你的第一个响应式组件。</p>
            <div className="gx-hero-actions">
              <a className="gx-btn gx-btn-primary" href={doc('/guide/start/getting-started')}>
                阅读文档 <Icon name="arrow" />
              </a>
              <a className="gx-btn gx-btn-ghost" href={`${REPO}`} target="_blank" rel="noreferrer">
                <Icon name="github" /> 加入 GoX
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      <footer className="gx-footer">
        <div className="gx-wrap gx-footer-inner">
          <span>© {new Date().getFullYear()} GoX · 编译到 Go 的薄语法层语言</span>
          <span className="gx-footer-links">
            <a href={CORE_REPO} target="_blank" rel="noreferrer">GitHub</a>
            <a href={doc('/guide/start/introduction')}>文档</a>
          </span>
        </div>
      </footer>
    </div>
  );
}
