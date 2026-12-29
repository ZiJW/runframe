import {chromium} from "../tools/node_modules/playwright/index.mjs"
import assert from "node:assert/strict"
import {resolve} from "node:path"
const browser=await chromium.launch({headless:true})
const html='<!doctype html><html><head><script type="importmap">{"imports":{"@resvg/resvg-js":"data:text/javascript,export%20class%20Resvg%20%7Bconstructor()%7Bthrow%20new%20Error(%22unused%20server-only%20renderer%22)%7D%7D"}}</script><style>body{margin:0;font:14px system-ui}#app{height:100vh;width:100vw}</style></head><body><div id="app"></div><script type="module" src="/screen.js"></script></body></html>'
const first="boards/controller.board.tsx"
const second="boards/power-module.board.tsx"
const save=async(page,label)=>page.screenshot({path:resolve("../captures/"+label+".png")})
try{
for (const revision of ["before","after"]) {
 for (const mode of ["race","retry"]) {
  const page=await browser.newPage({viewport:{width:1100,height:580}})
  const errors=[]
  page.on("pageerror",e=>{errors.push(e.message);console.log("pageerror",e.message.slice(0,250))})
  page.on("console",m=>{if(m.type()==="error")console.log(m.text().slice(0,150))})
  let done,unblock
  const pending=new Promise(r=>unblock=r)
  const released=new Promise(r=>done=r)
  let loads=0
  await page.route("**/*",async route=>{
   const url=new URL(route.request().url())
   if(url.hostname!=="127.0.0.1")return route.abort()
   if(url.pathname==="/")return route.fulfill({body:html,contentType:"text/html"})
   if(url.pathname==="/screen.js")return route.fulfill({path:resolve("../tools/"+revision+".js"),contentType:"text/javascript"})
   if(!url.pathname.startsWith("/example-static-gallery/"))return route.fulfill({status:404})
   const asset=resolve("public"+url.pathname)
   if(url.pathname.endsWith("/controller/circuit.json")){
    loads++
    if(mode==="retry"&&loads===1)return route.fulfill({status:503,body:"temporarily unavailable"})
    if(mode==="race")await pending
   }
   await route.fulfill({path:asset})
   if(url.pathname.endsWith("/controller/circuit.json"))done()
  })
  page.setDefaultTimeout(14000)
  await page.goto("http://127.0.0.1/")
  try {
   if(mode==="race"){
    await page.getByTitle("Open circuit gallery").click()
    await page.getByRole("button",{name:/power-module.board.tsx/}).click()
    await page.waitForFunction(()=>window.changes.length>0)
    await page.waitForFunction(()=>document.body.innerText.includes('C4'))
    await save(page,revision+"-current")
    unblock()
    await released
    if(revision==="before")await page.waitForFunction(()=>window.changes.length===2)
    await page.waitForTimeout(400)
   }else{
    const button=page.getByRole("button",{name:"Retry",exact:true})
    await button.waitFor()
    await save(page,revision+"-failed")
    await button.click()
    if(revision==="after")await page.waitForFunction(()=>document.body.innerText.includes('R4'))
    await page.waitForTimeout(400)
   }
   const body=await page.locator("body").innerText()
   await save(page,revision+"-"+mode)
   const result={revision,mode,loads,errors,changes:await page.evaluate(()=>window.changes),hash:new URL(page.url()).hash,body}
   console.log(JSON.stringify(result))
   assert.deepEqual(errors,[])
   if(mode==="race"){
    assert.equal(loads,1)
    assert.deepEqual(result.changes,revision==="before"?[second,first]:[second])
    assert.equal(new URLSearchParams(result.hash.slice(1)).get("file"),revision==="before"?first:second)
    assert.ok(body.includes(revision==="before"?"R4":"C4"))
    assert.ok(!body.includes(revision==="before"?"C4":"R4"))
   }else{
    assert.equal(loads,revision==="before"?1:2)
    assert.deepEqual(result.changes,revision==="before"?[]:[first])
    assert.equal(body.includes('R4'),revision==="after")
   }
  }catch(e){console.log("failed scenario",revision,mode,loads,(await page.locator("body").innerText()).slice(0,480));throw e}
  finally {unblock();await page.close()}
 }
}
}finally{await browser.close()}
