// The site's footer: XRAY/Network and its links. On a page with the menu and the outline it sits at the end of the
// content column (src/theme/index.tsx), so the sticky menu and outline stay put at the bottom of the page.

export function Footer({ inDoc = false }: { inDoc?: boolean }) {
  return (
    <footer className={inDoc ? "site-foot site-foot--doc" : "site-foot"}>
      <p>© {new Date().getUTCFullYear()} XRAY/Network</p>
      <nav aria-label="More">
        <a href="https://xraynetwork.io" rel="noopener">
          XRAY/Network
        </a>
        <a href="https://wiki.xraynetwork.io" rel="noopener">
          Wiki
        </a>
        <a href="https://github.com/xray-network" rel="noopener">
          GitHub
        </a>
      </nav>
    </footer>
  )
}
