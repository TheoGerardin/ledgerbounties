# Ledger Agent Stack — NL → Signed Transaction

Soumission pour le bounty [College.xyz #38 — *Build & Show with the Ledger Agent Stack*](https://www.college.xyz/bounties/38).

Un **agent IA** transforme une demande en langage naturel
(*« envoie 0.01 ETH à 0xabc… »*) en une transaction Ethereum, puis la fait
**signer par un appareil Ledger** — l'appareil reste la barrière de sécurité
finale (*clear signing* : le montant et l'adresse sont affichés avant
confirmation). L'agent ne touche **jamais** la clé privée.

Construit sur la **Ledger Agent Stack** :
[Device Management Kit (DMK)](https://github.com/LedgerHQ/device-sdk-ts) +
signer Ethereum. Démontrable **sans hardware** grâce à l'émulateur
[Speculos](https://github.com/LedgerHQ/speculos).

## Architecture

```
Toi (langage naturel)
   │
   ▼
Agent (Claude / règles)  ──►  outil build_eth_tx { to, amountEth }
   │
   ▼
DMK + SignerEth  ──►  Speculos (émulateur, port 5000)
                         │
                         ▼  clear signing : montant + adresse affichés,
                            confirmation → signature renvoyée
```

## Prérequis

- **Node.js ≥ 20** (testé sur v24) ✅
- **Docker** — pour l'émulateur Speculos. Sur Windows :
  installe [Docker Desktop](https://www.docker.com/products/docker-desktop/)
  (backend WSL2).
- (Étape 3, optionnel) une clé **API Anthropic**, ou [Ollama](https://ollama.com) en local.

## Installation

```bash
npm install
cp .env.example .env   # PowerShell : copy .env.example .env
```

## Vérification rapide (sans Docker, sans appareil)

Deux commandes prouvent que le cœur fonctionne, sans rien installer d'autre :

```bash
npm run selftest   # prouve que le pipeline tx (build → sign → réassemblage) est correct
npm run demo       # agent : langage naturel → intention → tx construite
```

Sortie attendue :

```
$ npm run selftest
✅ self-test OK
   signataire attendu  : 0xbF4251A28b13F6B650C5DA94742716c799B02C3a
   signataire récupéré : 0xbF4251A28b13F6B650C5DA94742716c799B02C3a

$ npm run demo
💬 Instruction : "envoie 0.001 ETH à 0x742d35Cc…"
📝 Intention extraite : { to: '0x742d35Cc…', amountEth: '0.001' }
🧱 Transaction construite (non signée) :
   to        : 0x742d35Cc…
   value     : 1000000000000000 wei
   chainId   : 11155111 (Sepolia)
   type      : 2 (EIP-1559)
```

Le `selftest` signe avec une clé jetable (à la place du Ledger) et vérifie que
l'adresse récupérée depuis la tx sérialisée correspond au signataire — la preuve
que la couche alimentée par le signer DMK est correcte. La signature *sur
l'appareil* (clear signing) se démontre ensuite avec Speculos ci-dessous.

## Lancer l'émulateur Speculos

L'émulateur a besoin du **binaire de l'app Ethereum** (`ethereum.elf`).

### Obtenir l'app Ethereum

Place un fichier `ethereum.elf` (build Nano X) dans `./speculos/apps/`.
Sources possibles :

- les *releases* / artefacts de [`LedgerHQ/app-ethereum`](https://github.com/LedgerHQ/app-ethereum) ;
- un build via [`ledger-app-builder`](https://github.com/LedgerHQ/ledger-app-builder) ;
- les apps de test fournies avec l'image Speculos.

> ⚠️ C'est le point de friction le plus courant : assure-toi que le **modèle**
> (`--model nanox`) correspond au build de l'`.elf`.

Puis :

```bash
npm run speculos
# Écran de l'appareil émulé : http://localhost:5000
```

## Étapes du projet

| Script | Commande | But |
|---|---|---|
| `selftest.ts` | `npm run selftest` | Preuve du pipeline tx — **sans Docker** |
| `demo.ts` | `npm run demo -- "…"` | Agent NL → intention → tx — **sans Docker** |
| `01-connect.ts` | `npm run connect` | Connexion DMK + dérivation de l'adresse ETH (Speculos) |
| `02-sign.ts` | `npm run sign` | Signer une transaction ETH, clear signing (Speculos) |
| `03-agent.ts` | `npm run agent -- "envoie 0.001 ETH à 0x…"` | Agent complet : NL → tx signée (Speculos) |

`selftest` et `demo` tournent sans rien installer d'autre.
Les étapes **01–03** nécessitent l'émulateur Speculos lancé.

### La couche agent (étape 3)

L'agent transforme une instruction en langage naturel en intention de
transaction :

- **Avec** une clé `ANTHROPIC_API_KEY` → Claude en *tool use* (le vrai agent IA).
- **Sans** clé → un fallback regex, pour démontrer le flux complet sans clé.

Le modèle est `claude-opus-4-8` par défaut (surchargeable via `AGENT_MODEL`,
ex. `claude-haiku-4-5` pour réduire le coût). Dans les deux cas, l'agent ne
fait que **proposer** : la signature reste soumise à confirmation physique.

```bash
npm run agent -- "envoie 0.001 ETH à 0x742d35Cc6634C0532925a3b844Bc454e4438f44e"
```

## Pourquoi c'est sécurisé

L'agent IA *propose* et *prépare* la transaction, mais ne peut pas la signer
seul : la signature exige une confirmation sur l'appareil, où la transaction
est affichée en clair. Même un agent compromis ou halluciné ne peut pas
détourner de fonds.
