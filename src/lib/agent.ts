import type { TxIntent } from "./eth-tx.js";

const TX_TOOL = {
  name: "build_eth_tx",
  description:
    "Construit un virement Ethereum à partir d'une instruction en langage " +
    "naturel. À appeler dès que l'utilisateur demande d'envoyer de l'ETH.",
  input_schema: {
    type: "object" as const,
    properties: {
      to: {
        type: "string",
        description: "Adresse Ethereum du destinataire (format 0x…).",
      },
      amountEth: {
        type: "string",
        description: "Montant en ETH, en décimal (ex: \"0.01\").",
      },
    },
    required: ["to", "amountEth"],
    additionalProperties: false,
  },
};

// Parse l'instruction via l'API (tool use).
async function parseWithModel(instruction: string): Promise<TxIntent> {
  const { default: Anthropic } = await import("@anthropic-ai/sdk");
  const client = new Anthropic();

  const res = await client.messages.create({
    model: process.env.AGENT_MODEL ?? "claude-opus-4-8",
    max_tokens: 1024,
    tools: [TX_TOOL],
    tool_choice: { type: "tool", name: "build_eth_tx" },
    messages: [{ role: "user", content: instruction }],
  });

  const block = res.content.find((b) => b.type === "tool_use");
  if (!block || block.type !== "tool_use") {
    throw new Error("Pas d'appel d'outil build_eth_tx.");
  }
  const input = block.input as { to: string; amountEth: string };
  return { to: input.to, amountEth: input.amountEth };
}

// Fallback : extrait montant + adresse par regex.
function parseWithRegex(instruction: string): TxIntent {
  const addr = instruction.match(/0x[a-fA-F0-9]{40}/)?.[0];
  const amount = instruction.match(/(\d+(?:[.,]\d+)?)\s*(?:eth)?/i)?.[1];
  if (!addr || !amount) {
    throw new Error(
      "Impossible d'extraire l'adresse (0x…) et le montant de l'instruction.",
    );
  }
  return { to: addr, amountEth: amount.replace(",", ".") };
}

// Langage naturel → { to, amountEth }. Utilise l'API si une clé est dispo.
export async function parseIntent(instruction: string): Promise<TxIntent> {
  const useModel = !!process.env.ANTHROPIC_API_KEY;
  console.log(
    `🧠 Analyse de l'instruction (${useModel ? "modèle" : "regex"}) …`,
  );
  return useModel ? parseWithModel(instruction) : parseWithRegex(instruction);
}
