const fs=require('fs');
const output=JSON.parse(require('solc').compile(JSON.stringify({
 language:'Solidity',sources:{'EchoVault.sol':{content:fs.readFileSync('EchoVault.sol','utf8')}},
 settings:{evmVersion:'shanghai',outputSelection:{'*':{'*':['abi','evm.bytecode.object']}}}
})));
const c=output.contracts['EchoVault.sol'].EchoVault;
require('esbuild').buildSync({entryPoints:['browser.mjs'],bundle:true,minify:true,platform:'browser',outfile:'../vault-lab.js',define:{VAULT_ABI:JSON.stringify(c.abi),VAULT_CODE:JSON.stringify('0x'+c.evm.bytecode.object),'process.env.NODE_ENV':'"production"'}});
