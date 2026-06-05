import { Transaction, Signature, getBytes, parseEther } from "ethers";

export type TxIntent = {
  to: string;
  amountEth: string; // ex: "0.001"
  chainId?: number; // défaut: Sepolia
  nonce?: number;
};

const SEPOLIA = 11155111;

// Construit la transaction (EIP-1559) à partir d'une intention.
export function buildTransaction(intent: TxIntent): Transaction {
  const tx = Transaction.from({
    to: intent.to,
    value: parseEther(intent.amountEth),
    chainId: intent.chainId ?? SEPOLIA,
    nonce: intent.nonce ?? 0,
    type: 2,
    gasLimit: 21000n,
    maxFeePerGas: 30_000_000_000n,
    maxPriorityFeePerGas: 1_500_000_000n,
  });
  return tx;
}

// Octets de la transaction non signée, à envoyer au signer.
export function unsignedBytes(tx: Transaction): Uint8Array {
  return getBytes(tx.unsignedSerialized);
}

// Réassemble la transaction signée à partir de la signature de l'appareil.
export function attachSignature(
  tx: Transaction,
  sig: { r: string; s: string; v: number },
): string {
  tx.signature = Signature.from({ r: sig.r, s: sig.s, v: sig.v });
  return tx.serialized;
}
