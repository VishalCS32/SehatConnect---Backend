// llamaModel.js
import fetch from "node-fetch";

const OLLAMA_API_URL = "http://localhost:11434/api/generate";

export const generateLlamaResponse = async (prompt) => {
  const response = await fetch(OLLAMA_API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "llama3.2",
      prompt,
      stream: true, // enable streaming
    }),
  });

  let finalResponse = "";

  return new Promise((resolve, reject) => {
    response.body.on("data", (chunk) => {
      const lines = chunk.toString().split("\n").filter(Boolean);

      for (const line of lines) {
        try {
          const parsed = JSON.parse(line);

          if (parsed.message?.content) {
            finalResponse += parsed.message.content;
          }

          if (parsed.done) {
            resolve(finalResponse.trim());
          }
        } catch (err) {
          console.error("Error parsing stream:", err);
        }
      }
    });

    response.body.on("end", () => {
      resolve(finalResponse.trim());
    });

    response.body.on("error", reject);
  });
};
