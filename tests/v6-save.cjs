const {assert,offline,load,run}=require('./v6.cjs')
async function check(browser){const ctx=await browser.newContext(offline);const p=await load(ctx);await p.keyboard.press('g');await p.waitForFunction(()=>S.mode==='garage');const vals=await p.evaluate(()=>{const text=saveExportText();const pack=JSON.parse(text);const restored=decodeSave(text);return [pack.version,restored.credits,restored.clears.length,!!restored.rigs]});assert.deepEqual(vals,[2,220,4,true]);await ctx.close();console.log('V7 save export/decode round-trip passed')}
run(check).catch(e=>{console.error(e);process.exitCode=1})

