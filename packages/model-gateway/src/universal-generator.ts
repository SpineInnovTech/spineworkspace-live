import { generateText, streamText } from "ai";
import type {
  ModelRequest,
  ModelResponse,
  ModelChunk,
  ModelRoute,
} from "@spineworkspace/contracts/infrastructure";
import {
  createAISDKLanguageModel,
  type ResolvedModelCredential,
} from "./ai-sdk-factory";

export interface UniversalGeneratorOptions {
  route: ModelRoute;
  credential?: ResolvedModelCredential;
}

export class UniversalAISDKGenerator {
  private route: ModelRoute;
  private credential?: ResolvedModelCredential;

  constructor(options: UniversalGeneratorOptions) {
    this.route = options.route;
    this.credential = options.credential;
  }

  async generate(request: ModelRequest): Promise<ModelResponse> {
    const model = createAISDKLanguageModel(this.route, this.credential);

    const result = await generateText({
      model,
      system: request.systemPrompt,
      ...(request.messages && request.messages.length > 0
        ? { messages: request.messages as any }
        : { prompt: request.prompt }),
      maxOutputTokens: request.maxTokens,
      temperature: request.temperature,
      maxRetries: 0,
    });

    let cost = 0;
    if (this.route.cost_basis && result.usage) {
      const inputCount =
        result.usage.inputTokens ??
        ((result.usage as Record<string, unknown>).promptTokens as number) ??
        0;
      const outputCount =
        result.usage.outputTokens ??
        ((result.usage as Record<string, unknown>).completionTokens as number) ??
        0;
      const inputCost = (inputCount / 1_000_000) * (this.route.cost_basis.inputPerMillion ?? 0);
      const outputCost = (outputCount / 1_000_000) * (this.route.cost_basis.outputPerMillion ?? 0);
      cost = inputCost + outputCost;
    }

    return {
      content: result.text,
      model: this.route.model_id,
      cached: false,
      provider: this.route.provider_id,
      cost,
    };
  }

  async *stream(request: ModelRequest): AsyncIterable<ModelChunk> {
    const model = createAISDKLanguageModel(this.route, this.credential);

    const result = await streamText({
      model,
      system: request.systemPrompt,
      ...(request.messages && request.messages.length > 0
        ? { messages: request.messages as any }
        : { prompt: request.prompt }),
      maxOutputTokens: request.maxTokens,
      temperature: request.temperature,
      maxRetries: 0,
    });

    for await (const chunk of result.textStream) {
      yield {
        content: chunk,
        done: false,
      };
    }
    yield {
      content: "",
      done: true,
    };
  }
}
