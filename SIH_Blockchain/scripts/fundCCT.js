/*
  Usage:
    npm run fund:cct -- 0xRecipientAddress 5

  Reads RPC + PRIVATE_KEY from .env
  Resolves token address from:
    1) process.env.TOKEN_ADDRESS, or
    2) client/public/carbon-token-deployed.json, or
    3) carbon-token-deployed.json at project root
*/

require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { ethers } = require('ethers');

function resolveTokenAddress() {
  if (process.env.TOKEN_ADDRESS && /^0x[a-fA-F0-9]{40}$/.test(process.env.TOKEN_ADDRESS)) {
    return process.env.TOKEN_ADDRESS;
  }
  const candidates = [
    path.join(process.cwd(), 'client', 'public', 'carbon-token-deployed.json'),
    path.join(process.cwd(), 'carbon-token-deployed.json'),
  ];
  for (const p of candidates) {
    try {
      if (fs.existsSync(p)) {
        const json = JSON.parse(fs.readFileSync(p, 'utf8'));
        if (json && json.address && /^0x[a-fA-F0-9]{40}$/.test(json.address)) {
          return json.address;
        }
      }
    } catch (_) {
      // ignore and continue
    }
  }
  throw new Error('Token address not found. Set TOKEN_ADDRESS in .env or ensure carbon-token-deployed.json exists.');
}

async function main() {
  const rpcUrl = process.env.POLYGON_AMOY_RPC_URL || 'https://rpc-amoy.polygon.technology';
  const privateKey = process.env.PRIVATE_KEY;
  if (!privateKey) throw new Error('Missing PRIVATE_KEY in .env');

  const recipient = process.argv[2];
  const amountStr = process.argv[3] || '5';
  if (!recipient || !/^0x[a-fA-F0-9]{40}$/.test(recipient)) {
    throw new Error('Usage: npm run fund:cct -- 0xRecipientAddress [amount]');
  }

  const tokenAddress = resolveTokenAddress();

  const provider = new ethers.JsonRpcProvider(rpcUrl);
  const wallet = new ethers.Wallet(privateKey, provider);

  const abi = [
    { inputs: [], name: 'decimals', outputs: [{ internalType: 'uint8', name: '', type: 'uint8' }], stateMutability: 'view', type: 'function' },
    { inputs: [{ internalType: 'address', name: 'to', type: 'address' }, { internalType: 'uint256', name: 'amount', type: 'uint256' }], name: 'transfer', outputs: [{ internalType: 'bool', name: '', type: 'bool' }], stateMutability: 'nonpayable', type: 'function' },
    { anonymous: false, inputs: [ { indexed: true, internalType: 'address', name: 'from', type: 'address' }, { indexed: true, internalType: 'address', name: 'to', type: 'address' }, { indexed: false, internalType: 'uint256', name: 'value', type: 'uint256' } ], name: 'Transfer', type: 'event' }
  ];

  const token = new ethers.Contract(tokenAddress, abi, wallet);
  const decimals = await token.decimals();
  const amount = ethers.parseUnits(amountStr, decimals);

  const from = await wallet.getAddress();
  console.log(`Funding CCT on Amoy`);
  console.log(`Token: ${tokenAddress}`);
  console.log(`From : ${from}`);
  console.log(`To   : ${recipient}`);
  console.log(`Amt  : ${amountStr} CCT`);

  const tx = await token.transfer(recipient, amount);
  console.log('TX   :', tx.hash);
  const rc = await tx.wait();
  console.log('Block:', rc.blockNumber);
  console.log(`Polygonscan: https://amoy.polygonscan.com/tx/${tx.hash}`);
}

main().catch((e) => {
  console.error('Error:', e?.message || String(e));
  process.exit(1);
});


