import { test } from 'node:test';
import assert from 'node:assert/strict';
import { directHash, inspectDirect, units } from '../src/services/directTransfers.js';
import { directConfig } from '../src/config/directNetworks.js';
import { normalizeCryptoNetwork, getPublicCryptoPaymentConfig } from '../src/config/cryptoPayment.js';
import { createCryptoPaymentQuote } from '../src/services/cryptoQuote.js';

const id = 'a'.repeat(64), sig = '1'.repeat(64);
const booking = c=>({kind:'hotel',createdAt:new Date(Date.now()-10000),paymentExpiresAt:new Date(Date.now()+60000),
  payment:{...c,expectedAmount:'1.00'}});
function fixture(asset,network,wallet='merchant') {
  return {...directConfig(asset,network), configured:true,recipientAddress:wallet};
}
function mock(t, ...responses) {
  t.mock.method(globalThis,'fetch',async()=>({ok:true,json:async()=>responses.shift()}));
}
test('network pairing and case-sensitive Solana signature',()=>{
  assert.equal(normalizeCryptoNetwork('TRC20','USDT'),'TRON');
  assert.equal(normalizeCryptoNetwork('TRON','USDC'),'');
  assert.equal(normalizeCryptoNetwork('SOL','BTC'),'');
  assert.equal(normalizeCryptoNetwork('ETH','USDT'),'ETH');
  assert.equal(normalizeCryptoNetwork('','BNB'),'BSC');
  assert.equal(getPublicCryptoPaymentConfig('BTC','BTC').rpcUrl,undefined);
  assert.equal(directHash('BTC',id.toUpperCase()),id);
  assert.throws(()=>directHash('SOL',id));
  assert.throws(()=>directHash('BTC','0x'+id));
  assert.equal(directHash('SOL',sig),sig);
  assert.throws(()=>units('0.0000001',6));
});
test('native quotes use pair and precision',async t=>{
  const fetchMock=t.mock.method(globalThis,'fetch',async()=>({ok:true,json:async()=>({price:'3'})}));
  for (const [asset,precision] of [['BTC',8],['TRX',6],['SOL',9]]) {
    const q=await createCryptoPaymentQuote({asset,usdAmount:1});
    assert.equal(q.expectedAmount,'0.'+'3'.repeat(precision-1)+'4');
    assert.ok(fetchMock.mock.calls.at(-1).arguments[0].endsWith(asset+'USDT'));
  }
});
test('BTC mempool, confirmations, wrong recipient and stale blocks',async t=>{
  const c=fixture('BTC','BTC');
  const tx={txid:id,vin:[{prevout:{scriptpubkey_address:'sender'}}],vout:[{scriptpubkey_address:'merchant',value:100000000}],
    status:{confirmed:true,block_height:100,block_time:Math.floor(Date.now()/1000)}};
  mock(t,{...tx,status:{confirmed:false}},tx,100,tx,101,{...tx,vout:[]},{...tx,status:{...tx.status,block_time:1}},101);
  const read=()=>inspectDirect(c,booking(c),id);
  assert.ok((await read()).waiting);
  assert.ok((await read()).waiting);
  assert.equal((await read()).confirmations,2);
  await assert.rejects(read);
  await assert.rejects(read);
});
test('Tron only accepts solid transfers and genuine USDT events',async t=>{
  const addr='T9yD14Nj9j7xAB4dbGeiX9h8unkKHxuWwb';
  const c=fixture('USDT','TRON',addr);
  const log={address:'a614f803b6fd780986a42c78ec9c7f77e6ded13c',
    topics:['ddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef','1'.repeat(64),'0'.repeat(64)],
    data:'f4240'.padStart(64,'0')};
  const r={id,blockNumber:7,blockTimeStamp:Date.now(),receipt:{result:'SUCCESS'},log:[log]};
  mock(t,r,{...r,log:[{...log,address:'wrong'}]}, {...r,receipt:{result:'REVERT'}},{},r,
    {txID:id,ret:[{contractRet:'SUCCESS'}],raw_data:{contract:[{type:'TransferContract',parameter:{value:{
      amount:1000000,to_address:'41'+'0'.repeat(40),owner_address:'other'}}}]}});
  const read=()=>inspectDirect(c,booking(c),id);
  assert.equal((await read()).blockNumber,7);
  await assert.rejects(read);
  await assert.rejects(read);
  await assert.rejects(read,{statusCode:425});
  const trx=fixture('TRX','TRON',addr);
  assert.equal((await inspectDirect(trx,booking(trx),id)).confirmations,1);
});
test('SOL and SPL require successful transaction and exact net balance',async t=>{
  const c=fixture('SOL','SOL');
  const result={slot:1,blockTime:Math.floor(Date.now()/1000),transaction:{signatures:[sig],message:{
    accountKeys:[{pubkey:'merchant'}],instructions:[{programId:'1'.repeat(32),parsed:{type:'transfer',info:{destination:'merchant',lamports:1e9}}}]}},
    meta:{err:null,preBalances:[0],postBalances:[1e9]}};
  const responses=[{result},{result:{...result,meta:{...result.meta,err:{}}}}];
  for(const asset of ['USDT','USDC']){
    const mint=fixture(asset,'SOL').tokenAddress;
    const programId='TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA';
    const balance={mint,owner:'merchant',programId,accountIndex:0,uiTokenAmount:{amount:'1000000',decimals:6}};
    const spl={...result,meta:{...result.meta,preTokenBalances:[],postTokenBalances:[balance]}};
    responses.push({result:spl},{result:{value:{owner:programId,data:{parsed:{info:{mint,owner:'merchant',state:'initialized'}}}}}},
      {result:{...spl,meta:{...spl.meta,postTokenBalances:[{...balance,mint:'wrong'}]}}});
  }
  mock(t,...responses);
  for (const asset of ['SOL','USDT','USDC']){
    const cfg=fixture(asset,'SOL');
    const read=()=>inspectDirect(cfg,booking(cfg),sig);
    assert.equal((await read()).blockNumber,1);
    await assert.rejects(read);
  }
});
