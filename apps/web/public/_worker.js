export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin") || "";

    // CORS headers for the frontend
    const corsHeaders = {
      "Access-Control-Allow-Origin": origin || "*",
      "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, PATCH, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Request-ID, X-Tenant-ID",
      "Access-Control-Allow-Credentials": "true",
      "Access-Control-Max-Age": "86400",
    };

    // Handle preflight
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    // Proxy /api/* to the hub-controller-api
    if (url.pathname.startsWith("/api/")) {
      const gatewayUrl = `https://gateway.integratewise.ai${url.pathname}${url.search}`;

      const apiRequest = new Request(gatewayUrl, {
        method: request.method,
        headers: {
          ...Object.fromEntries(request.headers),
          "X-Forwarded-For": request.headers.get("CF-Connecting-IP") || "",
          "X-Frontend-Origin": origin,
        },
        body: request.body,
      });

      const response = await fetch(apiRequest);

      // Clone response and add CORS headers
      const newResponse = new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers: {
          ...Object.fromEntries(response.headers),
          ...corsHeaders,
        },
      });

      return newResponse;
    }

    // For all other requests, serve static assets
    return env.ASSETS.fetch(request);
  },
};
