// App — mounts sections + wires scroll reveal

const Nav = () => (
  <nav className="nav">
    <div className="nav-brand">
      <span className="nav-brand-mark" />
      <span>IntegrateWise</span>
    </div>
    <div className="nav-links">
      <a href="#pain">The problem</a>
      <a href="#network">The network</a>
      <a href="#twin">The twin</a>
      <a href="#control">Governance</a>
    </div>
    <a className="btn btn-primary" href="#connect" style={{ padding: "10px 18px", fontSize: 14 }}>
      Connect
    </a>
  </nav>
);

const App = () => {
  // Scroll-reveal with safety net
  React.useEffect(() => {
    const els = document.querySelectorAll(".reveal");
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }
      },
      { threshold: 0.05, rootMargin: "0px 0px 20% 0px" }
    );
    els.forEach((el) => io.observe(el));

    const safety = setTimeout(() => {
      document.querySelectorAll(".reveal:not(.in)").forEach((el) => el.classList.add("in"));
    }, 8000);

    return () => {
      io.disconnect();
      clearTimeout(safety);
    };
  }, []);

  return (
    <>
      <Nav />
      <Hero />
      <Pain />
      <Bridge />
      <Network />
      <Collapse />
      <Twin />
      <Capability />
      <Control />
      <Cycle />
      <Lenses />
      <Closing />
      <Footer />
    </>
  );
};

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);
