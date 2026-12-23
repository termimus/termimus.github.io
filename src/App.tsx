import { useState } from "react";
import { VERSION, downloads, releasesUrl, detectPlatform, type Platform } from "./release";
import Globe from "./globe/Globe";
import Layout from "./Layout";
import AiCopilot from "./sections/AiCopilot";
import Showcase from "./sections/Showcase";
import "./sections.css";
import { Check, ChevronDown, Copy, Download, FolderSync, KeyRound, Monitor, Network, Sparkles, Terminal, Waypoints } from "lucide-react";

const repo = "https://github.com/termimus/termimus-ssh";

const features = [
  { icon: Terminal, title: "Remote & local terminal", link: "https://github.com/termimus/termimus-ssh#%EF%B8%8F-native-terminal-experience", text: "Work over SSH or an integrated local PTY shell with tabs, split panes, search, and responsive interactive input." },
  { icon: Sparkles, title: "AI Copilot", link: "https://github.com/termimus/termimus-ssh#-ai-terminal-copilot-bring-your-own-key", text: "Turn plain language into shell commands and get terminal errors explained. Bring your own OpenAI-compatible, Anthropic, or Ollama key. Commands are never run without you." },
  { icon: Network, title: "Workspaces that scale", link: "https://github.com/termimus/termimus-ssh#%EF%B8%8F-workspaces--multi-server-cluster-launcher", text: "Organize hosts into workspaces, launch multi-server clusters, and move between environments without losing context." },
  { icon: KeyRound, title: "Vault, keys & 2FA", link: "https://github.com/termimus/termimus-ssh#-keychain--identity-management", text: "Protect credentials with an encrypted local vault, reusable identities, biometric quick unlock, and keyboard-interactive 2FA logins." },
  { icon: FolderSync, title: "SFTP & cloud-to-cloud", link: "https://github.com/termimus/termimus-ssh#-dual-pane-sftp--in-app-code-editor", text: "Browse, edit, and bulk-transfer files between your machine and servers, or straight from one remote host to another." },
  { icon: Waypoints, title: "Local, remote & SOCKS5 tunnels", link: "https://github.com/termimus/termimus-ssh#-port-forwarding--ssh-tunnels", text: "Set up local, remote (-R), and dynamic SOCKS5 port forwarding with a guided picker and remote DNS resolution." },
];

const faqs = [
  { question: "What is Termimus?", answer: "Termimus is a free, open-source SSH client and server management suite for connecting to, organizing, and operating your infrastructure." },
  { question: "Is Termimus an alternative to Termius?", answer: "Yes. Termimus is a free and open-source alternative to paid SSH clients like Termius, with a local-first approach and no required cloud account." },
  { question: "Where is my data stored?", answer: "Your hosts, credentials, keys, and settings are stored locally on your device. Sensitive data is protected by the encrypted vault and never needs to leave your machine." },
  { question: "What platforms are supported?", answer: "Termimus is built for Linux, macOS, and Windows. Visit the GitHub releases page to download the latest version for your platform." },
  { question: "Can I sync Termimus across devices?", answer: "Yes. You can run the self-hosted sync relay on your own server. End-to-end encryption keeps the relay from reading your data." },
  { question: "How can I report a bug or request a feature?", answer: "Open an issue on the Termimus GitHub repository with the version, operating system, steps to reproduce, and any relevant logs or screenshots." },
];

const safeguards = [
  { title: "AES-256-GCM vault", text: "Passwords and keys are encrypted at rest with Argon2id-derived keys." },
  { title: "Trust on first use", text: "Host fingerprints are verified on every SSH, SFTP, and tunnel connection." },
  { title: "Blind sync relay", text: "Self-host the relay. It stores ciphertext, never your plaintext." },
];

function DownloadButton({ platform }: { platform: Platform | null }) {
  return platform
    ? <a className="button button-primary" href={downloads[platform].url}><Download size={18} /> Download for {downloads[platform].label}</a>
    : <a className="button button-primary" href={releasesUrl} target="_blank" rel="noreferrer"><Download size={18} /> Download Termimus</a>;
}

function App() {
  const [copied, setCopied] = useState(false);
  const [platform] = useState(detectPlatform);
  const alt = platform ? downloads[platform].alt : undefined;
  const syncCompose = `services:
  termimus-sync:
    image: ghcr.io/termimus/termimus-sync:latest
    container_name: termimus-sync
    restart: unless-stopped
    ports:
      - "8080:8080"
    volumes:
      - ./data:/data
    environment:
      - PORT=8080
      - DB_PATH=/data/sync.db
      - TERMIMUS_AUTH_TOKEN=your-secure-random-token`;
  const copyCommand = async () => {
    await navigator.clipboard.writeText(syncCompose);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return <Layout>
    <section className="hero" id="top">
      <div className="hero-inner shell">
        <div className="hero-copy">
          <h1>Your servers.<br />Your keys.<br />Your control.</h1>
          <p className="lead">A free, open-source SSH client that connects you straight to your infrastructure. Hosts, passwords, and keys stay encrypted on your own machine.</p>
          <div className="hero-actions">
            <DownloadButton platform={platform} />
            <a className="button button-quiet" href={repo} target="_blank" rel="noreferrer">View on GitHub</a>
          </div>
          <p className="hero-meta">Version {VERSION} for {(Object.keys(downloads) as Platform[]).map((key, i, all) => <span key={key}>{i === 0 ? "" : i === all.length - 1 ? ", and " : ", "}<a href={downloads[key].url}>{downloads[key].label}</a></span>)}. <a href={`/changelog.html#v${VERSION}`}>See what’s new</a></p>
        </div>
        <div className="hero-globe">
          <Globe />
          <p>The servers are examples. Your position is guessed from your browser’s time zone and never leaves this page.</p>
        </div>
      </div>
    </section>

    <section className="product shell">
      <img src={`${import.meta.env.BASE_URL}termimus-hosts.webp`} width={1400} height={756} alt="Termimus hosts dashboard showing organized server groups and SSH connections" />
    </section>

    <section className="section shell" id="features">
      <h2>Everything you need. Nothing in your way.</h2>
      <div className="feature-grid">
        {features.map(({ icon: Icon, title, link, text }) => <article key={title}>
          <Icon size={24} />
          <h3><a href={link} target="_blank" rel="noreferrer">{title}</a></h3>
          <p>{text}</p>
        </article>)}
      </div>
    </section>

    <AiCopilot />
    <Showcase />

    <section className="section shell split" id="security">
      <div>
        <h2>Built with a healthy paranoia.</h2>
        <p className="lead">Your infrastructure is not our business. Termimus is local-first from the ground up and needs no cloud account, so your credentials and connection data never need to leave your machine.</p>
        <a className="text-link" href={`${repo}/blob/main/README.md#-security--cryptography-model`} target="_blank" rel="noreferrer">Read our security model</a>
      </div>
      <dl className="safeguards">
        {safeguards.map(({ title, text }) => <div key={title}><dt>{title}</dt><dd>{text}</dd></div>)}
      </dl>
    </section>

    <section className="section shell split" id="sync">
      <div>
        <h2>Sync on your own terms.</h2>
        <p className="lead">Need your setup on another machine? Run the lightweight Go relay on your own server. It connects your devices without ever being able to read your data.</p>
        <div className="sync-visual">
          <div><Monitor size={26} /><strong>Work laptop</strong><small>Holds the key</small></div>
          <i />
          <div className="relay"><Network size={26} /><strong>Your relay</strong><small>Sees ciphertext</small></div>
          <i />
          <div><Monitor size={26} /><strong>Home desktop</strong><small>Holds the key</small></div>
        </div>
      </div>
      <div className="compose">
        <div className="compose-head"><code>docker-compose.yml</code><button onClick={copyCommand}>{copied ? <Check size={16} /> : <Copy size={16} />} {copied ? "Copied" : "Copy"}</button></div>
        <pre>{syncCompose}</pre>
      </div>
    </section>

    <section className="section shell split" id="faq">
      <h2>Frequently asked questions</h2>
      <div>{faqs.map(({ question, answer }) => <details className="faq-item" key={question}><summary>{question}<ChevronDown size={20} /></summary><p>{answer}</p></details>)}</div>
    </section>

    <section className="download" id="download">
      <div className="shell">
        <h2>Make your terminal feel like home.</h2>
        <DownloadButton platform={platform} />
        <p>Free, MIT licensed, no account required. {alt ? <>Also available as <a href={alt.url}>{alt.label}</a> or for </> : "See "}<a href={releasesUrl} target="_blank" rel="noreferrer">other platforms</a>.</p>
      </div>
    </section>
  </Layout>;
}

export default App;
