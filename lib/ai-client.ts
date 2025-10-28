import { createAnthropic } from "@ai-sdk/anthropic";

let anthropicClient: ReturnType<typeof createAnthropic> | null = null;
let cachedConfig:
  | {
      apiKey: string;
      baseURL: string;
      defaultModelName: string;
    }
  | null = null;

function resolveConfig() {
  if (!cachedConfig) {
    const apiKey = process.env.AI_API_KEY ?? process.env.BIGMODEL_API_KEY;
    const baseURL = process.env.AI_API_BASE_URL ?? process.env.AI_BASE_URL;
    const defaultModelName = process.env.AI_MODEL_NAME ?? "GLM-4.6";

    if (!apiKey) {
      throw new Error(
        "Missing AI_API_KEY. 请在环境变量中写入可用的模型密钥。",
      );
    }

    if (!baseURL) {
      throw new Error(
        "Missing AI_API_BASE_URL. 请设置模型兼容的基础地址。",
      );
    }

    cachedConfig = { apiKey, baseURL, defaultModelName };
  }

  return cachedConfig;
}

function getClient() {
  if (!anthropicClient) {
    const { apiKey, baseURL } = resolveConfig();
    anthropicClient = createAnthropic({ apiKey, baseURL });
  }

  return anthropicClient;
}

export function getWiseReplyModel(modelName?: string) {
  const { defaultModelName } = resolveConfig();
  return getClient()(modelName ?? defaultModelName);
}
