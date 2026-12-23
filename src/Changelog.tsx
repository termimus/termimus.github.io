import { useEffect } from "react";
import { changelog } from "./changelog";
import Layout from "./Layout";

export default function Changelog() {
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (id) document.getElementById(id)?.scrollIntoView();
  }, []);
  return <Layout>
    <div className="changelog shell">
      <h1>What’s new in Termimus</h1>
      <p className="lead">Every release, improvement, and fix, from the initial launch to the latest version.</p>
      {changelog.map(({ version, title, items, link }) => <article className="changelog-item" key={version} id={`v${version}`}>
        <a className="changelog-version" href={link} target="_blank" rel="noreferrer" aria-label={`Termimus ${version} on GitHub`}>{version}</a>
        <div>
          <h2>{title}</h2>
          <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>
        </div>
      </article>)}
    </div>
  </Layout>;
}
