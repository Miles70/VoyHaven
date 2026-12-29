// Only trusted mainnet nodes supply balances, events, finality and timestamps.
import { createHash } from 'node:crypto';

function failure(message, statusCode = 409) {
  throw Object.assign(new Error(message), { statusCode });
}
function requireMatch(value) {
  if (!value) failure('Transaction does not match the current payment request.');
}
function pending() {
  failure('Transaction is not confirmed yet. Try verification again shortly.', 425);
}
function unavailable() {
  failure('Blockchain service unavailable.', 503);
}
async function read(url, body) {
  try {
    const res = await fetch(url, {
      ...(body ? {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body)} : {}),
      signal: AbortSignal.timeout(9000), redirect:'error',
    });
    if (res.status === 404) pending();
    if (!res.ok) unavailable();
    const value = await res.json();
    if (value?.error || value?.Error || value?.ErrorCode) unavailable();
    return value;
  } catch (e) {
    if (e.statusCode === 425) throw e;
    unavailable();
  }
}
const rpc = async (url,method,params=[]) => (await read(url,{jsonrpc:'2.0',id:1,method,params})).result;

export async function probeNetwork(c) {
  if (!c.configured) unavailable();
  if (c.networkKey === 'BTC') {
    const tip = await read(c.rpcUrl+'/blocks/tip/height');
    if (!Number.isSafeInteger(tip) || tip < 800000) unavailable();
  } else if (c.networkKey === 'TRON') {
    const block = await read(c.rpcUrl+'/walletsolidity/getnowblock',{});
    if (!(Math.abs(block?.block_header?.raw_data?.timestamp - Date.now()) < 300000)) unavailable();
  } else if (c.networkKey === 'SOL') {
    if (await rpc(c.rpcUrl,'getGenesisHash') !== '5eykt4UsFv8P8NJdTREpY1vzqKqZKvdpKuc147dw2N9d') unavailable();
  }
}

const alphabet = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
function decode58(value) {
  let n = 0n;
  for (const ch of value) {
    const digit = alphabet.indexOf(ch);
    requireMatch(digit >= 0);
    n = n*58n + BigInt(digit);
  }
  const hex = n ? n.toString(16) : '';
  return Buffer.from('00'.repeat(value.match(/^1*/)[0].length) + (hex.length%2?'0':'') + hex,'hex');
}

export function directHash(network, raw) {
  const hash = typeof raw === 'string' ? raw.trim() : '';
  if (network === 'SOL') {
    if (/^[1-9A-HJ-NP-Za-km-z]{64,88}$/.test(hash) && decode58(hash).length === 64) return hash;
  } else if (/^[0-9a-f]{64}$/i.test(hash)) return hash.toLowerCase();
  failure('A valid transaction ID is required.', 400);
}
export function units(amount, decimals) {
  const [whole, fraction = ''] = String(amount).split('.');
  requireMatch(/^\d+(\.\d+)?$/.test(String(amount)) && fraction.length <= decimals);
  const result = BigInt(whole + fraction.padEnd(decimals,'0'));
  requireMatch(result > 0n);
  return result;
}
function integer(value) {
  requireMatch(Number.isSafeInteger(value) && value >= 0);
  return BigInt(value);
}

async function bitcoin(c,hash,amount) {
  const tx = await read(c.rpcUrl+'/tx/'+hash);
  requireMatch(tx.txid === hash && Array.isArray(tx.vout) && tx.vin?.length &&
    tx.vin.every(i=>!i.is_coinbase && i.prevout && i.prevout.scriptpubkey_address !== c.recipientAddress));
  const paid = tx.vout.filter(o=>o.scriptpubkey_address === c.recipientAddress)
    .reduce((n,o)=>n+integer(o.value),0n);
  requireMatch(paid === amount);
  if (tx.status?.confirmed === false) return { waiting:true };
  const height = tx.status?.block_height;
  requireMatch(tx.status?.confirmed === true && Number.isSafeInteger(height) && height > 0);
  const tip = await read(c.rpcUrl+'/blocks/tip/height');
  requireMatch(Number.isSafeInteger(tip) && tip >= height);
  const confirmations = tip-height+1;
  return {waiting:confirmations<c.minConfirmations, paidAt:tx.status.block_time*1000,
    blockNumber:height, confirmations};
}

function tronHex(address) {
  const raw = decode58(address);
  const sha = data=>createHash('sha256').update(data).digest();
  requireMatch(raw.length===25 && raw[0]===65 && sha(sha(raw.subarray(0,21))).subarray(0,4).equals(raw.subarray(21)));
  return raw.subarray(1,21).toString('hex');
}
const transfer = 'ddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef';
async function tron(c,hash,amount) {
  const base = c.rpcUrl+'/walletsolidity/';
  const receipt = await read(base+'gettransactioninfobyid',{value:hash});
  if (!receipt?.id) pending();
  requireMatch(receipt.id === hash && receipt.blockNumber > 0 && !receipt.resMessage &&
    (!receipt.result || receipt.result === 'SUCCESS'));
  const wallet = tronHex(c.recipientAddress);
  if (c.assetType === 'trc20') {
    requireMatch(receipt.receipt?.result === 'SUCCESS');
    const contract = tronHex(c.tokenAddress);
    const topic = wallet.padStart(64,'0');
    let received = 0n;
    for (const log of receipt.log || []) {
      if (log.address !== contract || log.topics?.[0] !== transfer) continue;
      requireMatch(log.topics.length === 3 && log.topics[1] !== topic);
      if (log.topics[2] !== topic) continue;
      requireMatch(/^[a-f0-9]{64}$/i.test(log.data));
      received += BigInt('0x'+log.data);
    }
    requireMatch(received === amount);
  } else {
    const tx = await read(base+'gettransactionbyid',{value:hash});
    const item = tx?.raw_data?.contract?.[0];
    requireMatch(tx?.txID === hash && tx.ret?.[0]?.contractRet === 'SUCCESS' &&
      tx.raw_data.contract.length === 1 && item?.type === 'TransferContract');
    const v = item.parameter?.value;
    requireMatch(v?.to_address === '41'+wallet && v.owner_address !== v.to_address && integer(v.amount) === amount);
  }
  return {paidAt:receipt.blockTimeStamp,blockNumber:receipt.blockNumber,confirmations:1};
}

const spl = 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA';
async function solana(c,hash,amount) {
  const tx = await rpc(c.rpcUrl,'getTransaction',[hash,{encoding:'jsonParsed',commitment:'finalized',maxSupportedTransactionVersion:0}]);
  if (!tx) pending();
  const m = tx.meta;
  const message = tx.transaction?.message;
  requireMatch(m?.err === null && tx.transaction.signatures?.[0] === hash && tx.slot > 0 && message?.accountKeys);
  const wallet = c.recipientAddress;
  if (c.assetType === 'native') {
    const i = message.accountKeys.findIndex(a=>a.pubkey === wallet);
    requireMatch(i>=0 && !message.accountKeys[i].signer &&
      integer(m.postBalances[i])-integer(m.preBalances[i])===amount);
    requireMatch(message.instructions.some(ix=>ix.programId==='11111111111111111111111111111111' &&
      ix.parsed?.type==='transfer' && ix.parsed.info.destination===wallet &&
      integer(ix.parsed.info.lamports)===amount));
  } else {
    const matches = m.postTokenBalances?.filter(t=>t.owner===wallet && t.mint===c.tokenAddress && t.programId===spl);
    requireMatch(matches?.length===1);
    const post = matches[0];
    const pre = m.preTokenBalances?.find(t=>t.accountIndex===post.accountIndex);
    const destination = message.accountKeys[post.accountIndex]?.pubkey;
    requireMatch(destination && post.uiTokenAmount.decimals===6 && Array.isArray(m.preTokenBalances));
    if (pre) requireMatch(pre.owner===wallet && pre.mint===c.tokenAddress && pre.programId===spl);
    else requireMatch(m.preBalances[post.accountIndex]===0);
    requireMatch(BigInt(post.uiTokenAmount.amount)-BigInt(pre?.uiTokenAmount.amount || 0)===amount);
    const parsed = (await rpc(c.rpcUrl,'getAccountInfo',[destination,{encoding:'jsonParsed',commitment:'finalized',minContextSlot:tx.slot}]))?.value;
    const account = parsed?.data?.parsed?.info;
    requireMatch(parsed?.owner===spl && account?.owner===wallet && account.mint===c.tokenAddress &&
      !account.delegate && !account.closeAuthority && account.state==='initialized');
  }
  return {paidAt:tx.blockTime*1000,blockNumber:tx.slot,confirmations:1};
}

export async function inspectDirect(c,booking,hash) {
  const p = booking.payment;
  requireMatch(c.configured && c.recipientAddress===p.recipientAddress && c.tokenAddress===p.tokenAddress &&
    c.tokenDecimals===p.tokenDecimals && p.provider==='onchain' && p.networkKey===c.networkKey &&
    p.token===c.token && booking.kind==='hotel');
  const amount = units(p.expectedAmount,c.tokenDecimals);
  const check = {BTC:bitcoin,TRON:tron,SOL:solana}[c.networkKey];
  const result = await check(c,hash,amount);
  const start = +new Date(booking.createdAt), end = +new Date(booking.paymentExpiresAt);
  const seen = p.pendingHash === hash ? +new Date(p.seenAt) : Date.now();
  requireMatch(end > start && end-start <= 1200000 && Date.now() <= end + 7200000);
  if (result.paidAt == null && result.waiting) requireMatch(seen >= start && seen <= end);
  else requireMatch(Number.isSafeInteger(result.paidAt) && result.paidAt>=start-60000 &&
    (result.paidAt<=end || (c.networkKey==='BTC' && seen>=start && seen<=end)));
  return result;
}
