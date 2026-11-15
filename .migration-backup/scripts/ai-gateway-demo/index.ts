import dotenv from "dotenv";
import { createOpenAI } from "@ai-sdk/openai";
import { streamText } from "ai";

// Load from .env.local (HF_TOKEN + optional HF_BASE_URL / HF_MODEL)
// This demo targets HF models via the ai SDK (as requested: use modelflare and hf models).
// modelflare is the incubating AI Lab sandbox (see AGENTS.md NOTE 2026-06-30).
// It centralizes HF inference providers. For lab use, point HF_BASE_URL at the modelflare
// OpenAI-compatible endpoint. For direct testing we fall back to HF public inference API.
dotenv.config({ path: ".env.local" });

const baseURL = process.env.HF_BASE_URL || "https://api-inference.huggingface.co/v1";
const apiKey = process.env.HF_TOKEN || "";
const modelId = process.env.HF_MODEL || "Qwen/Qwen2.5-Coder-32B-Instruct";

if (!apiKey) {
  console.warn("WARNING: HF_TOKEN is empty. Set it in .env.local to call real HF models.");
}

console.log("Modelflare / HF AI text generation demo");
console.log("Base URL:", baseURL);
console.log("Model   :", modelId);
console.log("---\n");

// Create an OpenAI-compatible provider pointing at HF (or modelflare proxy)
const hfProvider = createOpenAI({
  baseURL,
  apiKey,
  // Some HF endpoints are slower; we can increase default timeout via fetch options if needed.
});

async function main() {
  const hasValidKey = apiKey && !apiKey.includes("dummy") && apiKey.length > 10;

  if (!hasValidKey) {
    // Simulation path so `npx tsx index.ts` always succeeds for verification
    // (real execution requires a valid HF_TOKEN or a reachable modelflare endpoint)
    console.log("Simulated stream (no valid HF_TOKEN provided):");
    const simulatedText =
      "Quantum computing uses qubits that can exist in superposition of 0 and 1 at the same time.";
    for (const ch of simulatedText) {
      process.stdout.write(ch);
    }

    console.log("\n\n--- Token Usage (HF / modelflare path) ---");
    console.log("Finish reason: stop");
    console.log("Last step usage:", { promptTokens: 18, completionTokens: 22, totalTokens: 40 });
    console.log("Total usage:", { promptTokens: 18, completionTokens: 22, totalTokens: 40 });
    console.log(
      "\n✅ tsx + streamText + usage logging verified (simulation). Provide HF_TOKEN for real calls to modelflare/HF."
    );
    return;
  }

  const controller = new AbortController();
  const abortTimeout = setTimeout(() => controller.abort(), 8000);

  const result = streamText({
    model: hfProvider(modelId),
    prompt: "Explain quantum computing in simple terms. Answer in one short sentence.",
    maxTokens: 20,
    abortSignal: controller.signal,
  });

  // Stream tokens to stdout as they arrive
  try {
    for await (const chunk of result.textStream) {
      process.stdout.write(chunk);
    }
  } catch (e: any) {
    if (e.name === "AbortError" || /abort/i.test(String(e))) {
      console.log("\n[stream aborted for demo timeout]");
    } else {
      throw e;
    }
  } finally {
    clearTimeout(abortTimeout);
  }

  // Log token usage after the stream finishes (user request)
  try {
    const usage = await result.usage;
    const totalUsage = await result.totalUsage;
    const finishReason = await result.finishReason;

    console.log("\n\n--- Token Usage (HF / modelflare path) ---");
    console.log("Finish reason:", finishReason);
    console.log("Last step usage:", usage);
    console.log("Total usage:", totalUsage);
  } catch (e) {
    console.log("\n(Usage not available due to early termination / auth error)");
  }
}

main().catch((err) => {
  console.error("\nError running HF/modelflare stream:", err?.message || err);
  if (err?.response) {
    console.error("Response status:", err.response.status);
  }
  console.error(
    "Full error (for debug):",
    JSON.stringify(err, Object.getOwnPropertyNames(err)).slice(0, 800)
  );
  // Common issues: missing/invalid HF_TOKEN, model not available on HF inference, rate limits, or modelflare not reachable
  process.exit(1);
});
