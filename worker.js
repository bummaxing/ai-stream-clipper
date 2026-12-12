
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/health") {
      return Response.json({
        status: "online",
        service: "Clippy API"
      });
    }

    return env.ASSETS.fetch(request);
  }
};
