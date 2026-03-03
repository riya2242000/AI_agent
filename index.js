import Groq from "groq-sdk";
import readlineSync from "readline-sync";

const client = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

// ---- TOOL ----
function getWeatherDetails(city) {
  const data = {
    patiala: "10°C",
    mohali: "14°C",
    banglore: "20°C",
    delhi: "12°C",
  };

  return data[city.toLowerCase()] || "City not found";
}

// ---- AGENT ----
async function runAgent() {
  while (true) {
    const query = readlineSync.question("\n>> ");

    // If user asks about weather → use tool
    if (query.toLowerCase().includes("weather")) {
      const words = query.toLowerCase().split(" ");
      const cities = ["patiala", "mohali", "banglore", "delhi"];

      let foundCities = cities.filter((city) =>
        query.toLowerCase().includes(city)
      );

      if (foundCities.length === 0) {
        console.log("❌ No valid city found.");
        continue;
      }

      let temps = [];

      for (let city of foundCities) {
        const result = getWeatherDetails(city);
        console.log(`🔧 ${city} → ${result}`);
        temps.push(parseInt(result));
      }

      if (foundCities.length === 1) {
        console.log(`✅ Final Answer: ${temps[0]}°C`);
      } else {
        const sum = temps.reduce((a, b) => a + b, 0);
        console.log(`✅ Final Answer: Sum = ${sum}°C`);
      }

      continue;
    }

    // Otherwise use AI normally
    const response = await client.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [{ role: "user", content: query }],
    });

    console.log("🤖", response.choices[0].message.content);
  }
}
25
runAgent();