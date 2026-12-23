import Layout from "./Layout";

export default function Donate() {
  return <Layout>
    <section className="donate shell">
      <img src={`${import.meta.env.BASE_URL}kofi.png`} alt="" width={64} height={64} />
      <h1>Keep Termimus independent.</h1>
      <p>Termimus is free and open source. If it helps you ship with confidence, your support helps keep it private, local-first, and independent.</p>
      <a className="button button-primary" href="https://ko-fi.com/termimus" target="_blank" rel="noreferrer">Buy us a coffee</a>
      <small>Every contribution supports development, maintenance, and documentation.</small>
    </section>
  </Layout>;
}
