// Langage naturel → transaction signée par l'appareil.
//   npm run agent -- "envoie 0.001 ETH à 0x…"
import { parseIntent } from "./lib/agent.js";
import { signIntent } from "./02-sign.js";

async function main() {
  const instruction = process.argv.slice(2).join(" ").trim();
  if (!instruction) {
    console.error('Usage : npm run agent -- "envoie 0.001 ETH à 0x…"');
    process.exit(1);
  }

  console.log(`💬 Instruction : "${instruction}"`);
  const intent = await parseIntent(instruction);
  console.log(`📝 Intention extraite :`, intent);

  await signIntent(intent);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
