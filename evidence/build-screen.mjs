import {build} from "esbuild"
import {readFileSync} from "node:fs"
import {resolve} from "node:path"
const label=process.argv[2]
if (!["before","after"].includes(label)) throw new Error("Pass before or after")
const root=process.cwd()
const entry=readFileSync("../evidence/screen.tsx","utf8")
const source=readFileSync("lib/components/RunFrameWithApi/RunFrameWithApi.tsx","utf8")
const guess=source.slice(source.indexOf("export const guessEntrypoint"),source.indexOf("export const guessManualEditsFilePath"))
await build({
 stdin:{contents:entry,resolveDir:root,loader:"tsx"},
 outfile:resolve(root,"../tools/"+label+".js"), tsconfig:"tsconfig.json",
 target:"chrome145",bundle:true,format:"esm",platform:"browser",jsx:"automatic",
 define:{"process.env.NODE_ENV":'"production"',"process.env":"{}","process.version":'""'},
 plugins:[{name:"standalone",setup(b){
 b.onResolve({filter:/^lib\/runner$/},()=>({path:"entry",namespace:"helper"}))
 b.onLoad({filter:/.*/,namespace:"helper"},()=>({contents:guess,loader:"ts"}))
 }}],
 loader:{".wasm":"file"},external:["fs","os","path","node:*","@resvg/resvg-js","@resvg/resvg-wasm","@resvg/resvg-js-darwin-arm64"],
 logLimit:6
})
