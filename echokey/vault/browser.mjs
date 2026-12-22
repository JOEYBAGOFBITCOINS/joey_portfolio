import { createVM } from '@ethereumjs/vm';
import { createCustomCommon, Mainnet } from '@ethereumjs/common';
import { createAddressFromString, createAccount } from '@ethereumjs/util';
import { ml_dsa65 } from '@noble/post-quantum/ml-dsa.js';
import { Interface, getBytes, hexlify, formatEther, concat, AbiCoder, keccak256 } from 'ethers';

const abi=new Interface(VAULT_ABI);
const actor=()=>createAddressFromString(hexlify(crypto.getRandomValues(new Uint8Array(20))));
async function trial(scenario){
 const common=createCustomCommon({chainId:31337},Mainnet,{hardfork:'shanghai'});
 const vm=await createVM({common});
 const owner=actor(),service=actor(),recipient=actor(),substitute=actor();
 const one=10n**18n, amount=one/10n;
 await vm.stateManager.putAccount(owner,createAccount({balance:one}));
 const invoke=(caller,data,to,value=0n)=>vm.evm.runCall({caller,to,data:getBytes(data),value,gasLimit:5000000n});
 const deployed=await invoke(owner,concat([VAULT_CODE,abi.encodeDeploy([service.toString()])]),undefined,one);
 if(deployed.execResult.exceptionError)throw deployed.execResult.exceptionError;
 const vault=deployed.createdAddress;
 async function call(caller,name,...args){
   const {execResult:r}=await invoke(caller,abi.encodeFunctionData(name,args),vault);
   if(r.exceptionError){
     if(hexlify(r.returnValue.slice(0,4))!=='0x08c379a0')throw r.exceptionError;
     return {rejected:AbiCoder.defaultAbiCoder().decode(['string'],r.returnValue.slice(4))[0]};
   }
   return abi.decodeFunctionResult(name,r.returnValue);
 }
 const to=recipient.toString();
 await call(owner,'request',to,amount);
 const [hash]=await call(owner,'pending');
 const [nonce]=await call(owner,'nonce'),[deadline]=await call(owner,'deadline');
 const expected=keccak256(AbiCoder.defaultAbiCoder().encode(
  ['string','uint256','address','address','address','address','uint256','uint256','uint256'],
  ['EchoVault-v1',31337,vault.toString(),owner.toString(),service.toString(),to,amount,nonce,deadline]));
 if(expected!==hash)throw Error('Unexpected request');
 let signature='No second approval',reason;
 if(scenario==='owner'){
  reason=(await call(owner,'release',to,amount,hash)).rejected;
 }else{
  const device=ml_dsa65.keygen();
  const key=scenario==='device'?ml_dsa65.keygen().secretKey:device.secretKey;
  const sig=ml_dsa65.sign(getBytes(expected),key);
  const ok=ml_dsa65.verify(sig,getBytes(hash),device.publicKey);
  signature=ok?'Verified by service':'Rejected by service';
  if(ok) reason=(await call(service,'release',scenario==='changed'?substitute.toString():to,amount,hash)).rejected;
  else reason='unrecognized device';
 }
 const balance=async a=>(await vm.stateManager.getAccount(a))?.balance??0n;
 const remaining=await balance(vault);
 const paid=await balance(recipient);
 if(remaining+paid!==one || paid!==(reason?0n:amount) || await balance(substitute)!==0n)throw Error('Unexpected balance');
 return {hash,signature,reason,remaining:formatEther(remaining),paid:formatEther(paid)};
}
window.echoTrial=trial;
