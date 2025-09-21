import fetch from "node-fetch";
import Chat from "../Model/chat.model.js";

export const askLlama = async (req, res) => {
  const { prompt } = req.body;
  const userId = req.user.id;

  if (!prompt) {
    return res.status(400).json({ error: "Prompt is required" });
  }
  if (!userId) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
      'Access-Control-Allow-Origin': 'http://localhost:5173',
      'Access-Control-Allow-Credentials': 'true',
      'Access-Control-Allow-Headers': 'Content-Type',
    });

    const response = await fetch("http://10.12.82.203:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "llama3.2",
        prompt,
        stream: true,
      }),
    });

    let finalResponse = "";

    for await (const chunk of response.body) {
      const lines = chunk.toString().split("\n").filter(Boolean);

      for (const line of lines) {
        try {
          const parsed = JSON.parse(line);

          if (parsed.response) {
            finalResponse += parsed.response;
            res.write(`data: ${JSON.stringify({
              type: 'chunk',
              content: parsed.response
            })}\n\n`);
          }

          if (parsed.done) {
            // ✅ Save chat linked to the logged-in user
            const newChat = new Chat({
              userId,
              userPrompt: prompt,
              aiResponse: finalResponse.trim(),
            });
            await newChat.save();

            res.write(`data: ${JSON.stringify({
              type: 'done',
              fullResponse: finalResponse.trim()
            })}\n\n`);
            res.end();
            return;
          }
        } catch (err) {
          console.error("❌ Parse error:", line, err);
        }
      }
    }
  } catch (err) {
    console.error("❌ Error calling Ollama:", err);
    res.write(`data: ${JSON.stringify({
      type: 'error',
      message: 'Ollama request failed'
    })}\n\n`);
    res.end();
  }
};


export const getChats = async (req, res) => {
  const userId = req.user.id;
  if (!userId) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const chats = await Chat.find({ userId }).sort({ createdAt: -1 });
    res.json(chats);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch chats" });
  }
};

