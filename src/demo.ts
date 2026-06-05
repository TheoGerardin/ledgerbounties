// Démo hors-ligne : langage naturel → intention → transaction construite.
//   npm run demo
//   npm run demo -- "envoie 0.05 ETH à 0x…"
import { parseIntent } from "./lib/agent.js";
import { buildTransaction } from "./lib/eth-tx.js";

const DEFAULT =
  "envoie 0.001 ETH à 0x742d35Cc6634C0532925a3b844Bc454e4438f44e";

async function main() {
  const instruction = process.argv.slice(2).join(" ").trim() || DEFAULT;

  console.log(`💬 Instruction : "${instruction}"`);
  const intent = await parseIntent(instruction);
  console.log("📝 Intention extraite :", intent);

  const tx = buildTransaction(intent);
  console.log("🧱 Transaction construite (non signée) :");
  console.log("   to        :", tx.to);
  console.log("   value     :", tx.value.toString(), "wei");
  console.log("   chainId   :", tx.chainId.toString(), "(Sepolia)");
  console.log("   type      :", tx.type, "(EIP-1559)");
  console.log("   hex       :", tx.unsignedSerialized.slice(0, 40) + "…");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
