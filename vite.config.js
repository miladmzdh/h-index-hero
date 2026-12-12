import {defineConfig} from 'vite'
import {viteSingleFile} from 'vite-plugin-singlefile'
import {readFileSync} from 'node:fs'

export default defineConfig({
  root:'src',
  publicDir:'../public',
  envDir:'..',
  base:'./',
  plugins:[viteSingleFile(),{
    name:'retain-licenses',
    enforce:'post',
    transformIndexHtml(html){
      const notices=readFileSync('THIRD_PARTY_NOTICES.txt','utf8').replaceAll('--','- -')
      return html+'\n<!--\n'+notices+'\n-->\n'
    }
  }],
  build:{modulePreload:false,outDir:'../dist',emptyOutDir:true,target:'es2020',reportCompressedSize:true}
})
