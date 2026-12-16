
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Health check
    if (url.pathname === "/api/health") {
      return Response.json({
        status: "online",
        service: "Clippy API"
      });
    }

    // AI endpoint
    if (url.pathname === "/api/ai") {
      if (request.method !== "POST") {
        return Response.json(
          { error: "POST required" },
          { status: 405 }
        );
      }

      if (!env.GROQ_API_KEY) {
        return Response.json(
          { error: "Groq API key not configured" },
          { status: 500 }
        );
      }

      try {
        const body = await request.json();

        if (typeof body.prompt !== "string" ||
            !body.prompt.trim() ||
            body.prompt.length > 4000) {
          return Response.json(
            { error: "A valid prompt is required (maximum 4000 characters)" },
            { status: 400 }
          );
        }

        const groqResponse = await fetch(
          "https://api.groq.com/openai/v1/chat/completions",
          {
            method: "POST",
            headers: {
              "Authorization": `Bearer ${env.GROQ_API_KEY}`,
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              model: "llama-3.3-70b-versatile",
              messages: [
                {
                  role: "system",
                  content: "You are Clippy, a helpful beginner video editing assistant. Give clear, practical advice."
                },
                {
                  role: "user",
                  content: body.prompt
                }
              ],
              temperature: 0.7,
              max_tokens: 1000
            })
          }
        );

        const result = await groqResponse.json();

        if (!groqResponse.ok) {
          return Response.json(
            { error: "Groq request failed" },
            { status: groqResponse.status }
          );
        }

        return Response.json({
          success: true,
          response: result.choices?.[0]?.message?.content || ""
        });

      } catch {
        return Response.json(
          { error: "Unable to process AI request" },
          { status: 500 }
        );
      }
    }

    return env.ASSETS.fetch(request);
  }
};
