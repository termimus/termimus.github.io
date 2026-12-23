import { useState, type ReactNode } from "react";
import { Menu, X } from "lucide-react";

const repo = "https://github.com/termimus/termimus-ssh";

function Logo() {
  return <a className="brand" href="/" aria-label="Termimus home">
    <img src={`${import.meta.env.BASE_URL}logo.png`} alt="" width={30} height={30} />
    <span>termimus</span>
  </a>;
}

export default function Layout({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  // In-page links stay hash-only on the home page so they scroll instead of reloading.
  const home = window.location.pathname === "/" || window.location.pathname === "/index.html" ? "" : "/";

  return <div className="page">
    <header className="site-header">
      <div className="nav shell">
        <Logo />
        <nav id="site-nav" className={open ? "nav-links open" : "nav-links"} onClick={close}>
          <a href={`${home}#features`}>Features</a>
          <a href={`${home}#ai`}>AI Copilot</a>
          <a href={`${home}#security`}>Security</a>
          <a href={`${home}#sync`}>Sync server</a>
          <a href="/changelog.html">Changelog</a>
          <a href={repo} target="_blank" rel="noreferrer">GitHub</a>
          <a href="/donate.html">Support us</a>
          <a className="nav-download" href={`${home}#download`}>Download</a>
        </nav>
        <button className="menu-toggle" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="site-nav" aria-label="Menu">{open ? <X /> : <Menu />}</button>
      </div>
    </header>
    <main>{children}</main>
    <footer className="footer shell">
      <Logo />
      <span>© 2026 Termimus. Free and open source under the MIT License.</span>
      <div>
        <a href="/changelog.html">Changelog</a>
        <a href={repo} target="_blank" rel="noreferrer">GitHub</a>
        <a href={`${repo}/blob/main/LICENSE`} target="_blank" rel="noreferrer">License</a>
      </div>
    </footer>
  </div>;
}
