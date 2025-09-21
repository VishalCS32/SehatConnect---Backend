import fetch from "node-fetch";

export async function askAIStream(messages, onChunk) {
  const res = await fetch("http://10.12.82.203:11434/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" ,
        
    },
    body: JSON.stringify({
    //   model: "medassist-q-fast",
      model: "llama3.2",
      messages,
      stream: true,
    }),
  });

  for await (const chunk of res.body) {
    const lines = chunk.toString().trim().split("\n");
    for (const line of lines) {
      if (!line) continue;
      const data = JSON.parse(line);
      if (data.message?.content) {
        onChunk(data.message.content);
      }
    }
  }
}
