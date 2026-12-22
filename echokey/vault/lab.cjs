// Everything runs in one process. No external RPCs, persistent keys or real funds.
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const crypto = require('node:crypto');
const solc = require('solc');
const ganache = require('ganache');
const { ethers } = require('ethers');

function compile() {
  const input = {
    language:'Solidity',
    sources:{'EchoVault.sol':{content:readFileSync(__dirname+'/EchoVault.sol','utf8')}},
    settings:{evmVersion:'shanghai',outputSelection:{'*':{'*':['abi','evm.bytecode.object']}}}
  };
  const output = JSON.parse(solc.compile(JSON.stringify(input)));
  for(const e of output.errors || []) if(e.severity==='error') throw Error(e.formattedMessage);
  return output.contracts['EchoVault.sol'].EchoVault;
}

async function test(rpc) {
  const provider = new ethers.BrowserProvider(rpc, undefined, {cacheTimeout:-1});
  const [owner, service, payee, other] = await Promise.all([0,1,2,3].map(i=>provider.getSigner(i)));
  const chain = (await provider.getNetwork()).chainId;
  assert.equal(chain,31337n);
  const compiled = compile();
  const factory = new ethers.ContractFactory(compiled.abi,compiled.evm.bytecode.object,owner);
  const vault = await factory.deploy(service.address,{value:ethers.parseEther('1')});
  await vault.waitForDeployment();
  const gate = vault.connect(service);
  const address = await vault.getAddress();
  const amount = ethers.parseEther('0.1');
  const to = payee.address;
  const balance = account=>provider.getBalance(account);
  const initial = await balance(to);
  const device = crypto.generateKeyPairSync('ml-dsa-65');
  const sign = digest=>crypto.sign(null,ethers.getBytes(digest),device.privateKey);
  const wait = async tx=>(await tx).wait();
  async function request() {
    await wait(vault.request(to,amount));
    // Independently reconstruct the intended payment, using the expected recipient and amount.
    const digest = ethers.keccak256(ethers.AbiCoder.defaultAbiCoder().encode(
      ['string','uint256','address','address','address','address','uint256','uint256','uint256'],
      ['EchoVault-v1',chain,address,owner.address,service.address,to,amount,await vault.nonce(),await vault.deadline()]
    ));
    assert.equal(digest,await vault.pending());
    return digest;
  }
  async function approve(digest,signature) {
    if(!crypto.verify(null,ethers.getBytes(digest),device.publicKey,signature))
      throw Error('ML-DSA approval rejected');
    return wait(gate.release(to,amount,digest));
  }
  const blocked = async (label,call,reason)=>{
    await assert.rejects(call,reason);
    console.log('BLOCKED', label);
  };
  await blocked('service creates request',gate.request.staticCall(to,amount),/owner only/);
  const first = await request();
  await blocked('owner acting alone',vault.release.staticCall(to,amount,first),/second approval required/);
  await blocked('owner-only mined withdrawal',wait(vault.release(to,amount,first,{gasLimit:150000})),/reverted/);
  await blocked('changed recipient',gate.release.staticCall(other.address,amount,first),/details changed/);
  await blocked('changed amount',gate.release.staticCall(to,amount+1n,first),/details changed/);
  const second = await request();
  await blocked('replaced request',gate.release.staticCall(to,amount,first),/inactive request/);
  await blocked('old device signature',approve(second,sign(first)),/ML-DSA approval rejected/);
  const wrongKey=crypto.generateKeyPairSync('ml-dsa-65');
  await blocked('unregistered device',approve(second,crypto.sign(null,ethers.getBytes(second),wrongKey.privateKey)),/ML-DSA approval rejected/);
  await rpc.request({method:'evm_increaseTime',params:[301]});
  await rpc.request({method:'evm_mine',params:[]});
  await blocked('expired request',gate.release.staticCall(to,amount,second),/expired/);
  assert.equal(await balance(address),ethers.parseEther('1'));
  assert.equal(await balance(to),initial);
  const active = await request();
  await approve(active,sign(active));
  assert.equal(await balance(to),initial+amount);
  assert.equal(await balance(address),ethers.parseEther('0.9'));
  console.log('RELEASED 0.1 test ETH after owner request and device approval');
  await blocked('replay',gate.release.staticCall(to,amount,active),/inactive request/);
  assert.equal(await vault.pending(),ethers.ZeroHash);
  console.log('PASS — local test only. Contract trusts the service, which checks ML-DSA off-chain.');
}
const rpc = ganache.provider({logging:{quiet:true},chain:{chainId:31337,hardfork:'shanghai'},wallet:{totalAccounts:4}});
test(rpc).finally(()=>rpc.disconnect()).catch(err=>{console.error(err);process.exitCode=1});
