export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "শুধু POST অনুরোধ গ্রহণ করা হয়।" });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "সার্ভারে OPENAI_API_KEY সেট করা হয়নি।" });
  }

  const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";
  if (!message) {
    return res.status(400).json({ error: "প্রশ্ন লিখুন।" });
  }
  if (message.length > 12000) {
    return res.status(413).json({ error: "বার্তাটি খুব বড়। ছোট করে পাঠান।" });
  }

  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: "gpt-6.1-terra",
        instructions: "You are SAM AI STUDIO, a helpful assistant. Reply in the language used by the user. Be concise and practical.",
        input: message
      })
    });

    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({
        error: data?.error?.message || "AI সার্ভিস থেকে উত্তর পাওয়া যায়নি।"
      });
    }

    return res.status(200).json({ answer: data.output_text || "কোনো উত্তর পাওয়া যায়নি।" });
  } catch (error) {
    return res.status(500).json({ error: "সার্ভারের সঙ্গে সংযোগ হচ্ছে না।" });
  }
}
