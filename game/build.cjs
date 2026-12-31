const fs=require('fs'),path=require('path'),A={},F={}
for(let n of ['env_facades','env_props','env_bg_sprites','fx_lights','tree']){
 const p=n==='tree'?'../tree':'../kit/atlases/'+n
 A[n]='data:image/png;base64,'+fs.readFileSync(p+'.png').toString('base64')
 if(n!=='tree')for(let [k,v] of Object.entries(JSON.parse(fs.readFileSync(p+'.json')).frames))F[k]=[n,...['x','y','w','h'].map(a=>v.frame[a])]
}
for(const f of fs.readdirSync('../winter-art'))if(f.endsWith('.png')&&!['bus.png','red.png','plow.png','trolley.png'].includes(f))A[f.slice(0,-4)]='data:image/png;base64,'+fs.readFileSync('../winter-art/'+f).toString('base64')
for(const n of ["sedan1","coach","snowtruck","sedan2","wire"])A[n]='data:image/png;base64,'+fs.readFileSync('../angles/'+n+'.png').toString('base64')
for(let i=0;i<10;i++) A['pic'+i]='data:image/png;base64,'+fs.readFileSync('art/'+i+'.png').toString('base64')
for(const file of fs.readdirSync('sprites'))if(file.endsWith('.png')&&!/^(surf|stage|jumping|sliding)\./.test(file)) A[file.slice(0,-4)]='data:image/png;base64,'+fs.readFileSync('sprites/'+file).toString('base64')
for(let layer of ['skyline_far','skyline_mid','skyline_far_emit','skyline_mid_emit','underground_wall'])A[layer]='data:image/png;base64,'+fs.readFileSync('../kit/layers/'+layer+'.png').toString('base64')
const levelArt=fs.readdirSync('levels').filter(n=>n.endsWith('.png')&&!/^(singer|iceBack|rider|skid|leap|surfer|in8-|out8-|up8-|down8-)/.test(n)).map(f=>f.slice(0,-4))
for(const name of levelArt)A[name]='data:image/png;base64,'+fs.readFileSync('levels/'+name+'.png').toString('base64')
for(const file of fs.readdirSync('fx')){
 if(/^(?:(?:dog|glint|crack|collect|breath|puff|kick|spritz|sparkle|trail)Seq[0-8]|icechip|wind|splinter|frost|mist)\.png$/.test(file))A['fx_'+file.slice(0,-4)]='data:image/png;base64,'+fs.readFileSync('fx/'+file).toString('base64')
}
const actorData={}
for(const name of ['runner','runner-wind','performer']){
 A[name]='data:image/png;base64,'+fs.readFileSync('actors/'+name+'.png').toString('base64')
 actorData[name]=JSON.parse(fs.readFileSync('actors/'+name+'.json'))
}
const clips=[null]
for(let i=1;i<=14;i++)clips.push('data:audio/mpeg;base64,'+fs.readFileSync('music/'+i+'.mp3').toString('base64'))
const effects={}
for(const file of fs.readdirSync('sfx')){
 if(file.endsWith('.mp3'))effects[file.slice(0,-4)]=fs.readFileSync('sfx/'+file).toString('base64')
}
let app='const effectClips='+JSON.stringify(effects)+';\n'+'const musicClips='+JSON.stringify(clips)+';\n'+'const actorData='+JSON.stringify(actorData)+';\n'+'const levelArt='+JSON.stringify(levelArt)+';\n'+['world','music','story','layout','motion','camera','lighting','effects','blizzard','run','kitchen','chapters','river','tower','boot','crt'].map(k=>fs.readFileSync(k+'.js','utf8')).join('\n')
fs.writeFileSync(process.argv[2]||'index.html',fs.readFileSync('index.tpl','utf8').replace('/*ENGINE*/',()=>fs.readFileSync('../phaser.min.js','utf8').replaceAll('</script','<\\/script')).replace('/*DATA*/',()=> 'const A='+JSON.stringify(A)+',F='+JSON.stringify(F)).replace('/*APP*/',()=>app))




