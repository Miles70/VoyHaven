import { createHash } from 'node:crypto';

// Pin receiving wallets independently of runtime configuration. Rotate both together.
const wallets = {
  BTC: 'bb0df31c742bdb89066ba04b081b3c16dfc8d36d52d692e5f009d50fc9f6f7ba',
  TRON: '9b9599dfea2aca53fbf480e74bf3dbeeec1cdaa3e83f66cd2eff524294881c4e',
  SOL: '4be6d5c38b7f2d8d6a3a974624c993bd72fcbbe7abea7a28468d00406db4b5ed',
};

const networks = {
  BTC: ['Bitcoin', 'BTC', 'https://blockstream.info/api', 'https://blockstream.info/tx'],
  TRON: ['TRON', 'TRX', 'https://api.trongrid.io', 'https://tronscan.org/#/transaction'],
  SOL: ['Solana', 'SOL', 'https://api.mainnet-beta.solana.com', 'https://solscan.io/tx'],
};
export const directAssets = {
  BTC: { BTC: [8] },
  TRX: { TRON: [6] },
  SOL: { SOL: [9] },
  USDT: {
    TRON: [6, 'TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t'],
    SOL: [6, 'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB'],
  },
  USDC: { SOL: [6, 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v'] },
};
export function directConfig(token, networkKey) {
  const entry = directAssets[token]?.[networkKey];
  if (!entry) return null;
  const [network,gasToken,url,explorerTransactionUrl] = networks[networkKey];
  const [tokenDecimals,tokenAddress = ''] = entry;
  const recipientAddress = (process.env['VOYHAVEN_' + networkKey + '_WALLET'] || '').trim();
  const rpcUrl = (process.env[networkKey + '_RPC_URL'] || url).replace(/\/+$/, '');
  const configured = rpcUrl.startsWith('https://') &&
    createHash('sha256').update(recipientAddress).digest('hex') === wallets[networkKey];
  return { configured, network, networkKey, token, gasToken, provider:'onchain', rpcUrl,
    assetType: tokenAddress ? (networkKey === 'SOL' ? 'spl' : 'trc20') : 'native',
    tokenAddress, tokenDecimals, recipientAddress: configured ? recipientAddress : '',
    explorerTransactionUrl, minConfirmations: networkKey === 'BTC' ? 2 : 1 };
}
