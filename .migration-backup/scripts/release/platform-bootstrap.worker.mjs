// First installation only. No bindings, identity, provider calls, or application data.
// Never attach a custom domain to this inert preparation version.
export default {
  fetch() {
    return new Response("Platform Console is being prepared.", {
      status: 503,
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
    });
  },
};
