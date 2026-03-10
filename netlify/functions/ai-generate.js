// CommonJS format — required for Netlify free tier functions
exports.handler = async function(event, context) {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method not allowed" };
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return {
        statusCode: 500,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ error: "GEMINI_API_KEY not configured" })
      };
    }

    const body = JSON.parse(event.body);

    const prompt = `Generate ${body.count} MCQ(s) for CUET PG Agriculture.
Topic: ${body.topic}, Difficulty: ${body.difficulty}
${body.custom ? "Extra instructions: " + body.custom : ""}

Return ONLY a JSON array, no markdown, no extra text.
Each item: {"question":"...","options":["A","B","C","D"],"answer":0,"explanation":"..."}
answer = 0-based index of correct option. No extra fields.`;

    const url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=" + apiKey;

    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.7, maxOutputTokens: 2048 }
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      const msg = data.error?.message || JSON.stringify(data);
      return {
        statusCode: 500,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ error: "Gemini error: " + msg })
      };
    }

    const txt = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
    const clean = txt.replace(/```json|```/g, "").trim();
    const questions = JSON.parse(clean);

    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ questions })
    };

  } catch (err) {
    return {
      statusCode: 500,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ error: err.message })
    };
  }
};
