// Run from the root of the calculator checkout. Only the private review build is affected.
import {mkdirSync,copyFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
const path=fileURLToPath(new URL('./dist/',import.meta.url))
mkdirSync(path+'fonts/aoc',{recursive:true})
for(const weight of [400,600,700]){
 const f='fonts/aoc/montserrat-'+weight+'.ttf'
 copyFileSync('public/'+f,path+f)
}
copyFileSync('public/aoc-logo.svg',path+'logo.svg')
copyFileSync('shared/setup-engine.mjs',path+'setup-engine.mjs')
