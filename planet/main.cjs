const { app,BrowserWindow,session,protocol,net,Menu }=require('electron')
const path=require('node:path'),{pathToFileURL}=require('node:url')
protocol.registerSchemesAsPrivileged([{scheme:'planner',privileges:{standard:true,secure:true}}])
app.setName('Planet')
app.setAppUserModelId('Mineth.Planet')
app.setPath('userData',path.join(app.getPath('appData'),'Mineth Planner'))
let win
if(!app.requestSingleInstanceLock())app.quit()
else {
app.on('second-instance',()=>{if(win){win.restore();win.focus()}})
app.whenReady().then(()=>{
Menu.setApplicationMenu(null)
session.defaultSession.setPermissionRequestHandler((wc,perm,cb)=>cb(false))
session.defaultSession.webRequest.onBeforeRequest({urls:['http://*/*','https://*/*','ws://*/*','wss://*/*']},(_,cb)=>cb({cancel:true}))
protocol.handle('planner',req=>{
 const url=new URL(req.url),file=url.pathname.slice(1)
 if(url.host!=='local'||!['index.html','app.js','mobile.css','planet.svg','0.png','1.png','2.png','3.png','4.png'].includes(file))return new Response('Missing',{status:404})
 return net.fetch(pathToFileURL(path.join(__dirname,file)).href)
})
win=new BrowserWindow({title:'Planet',icon:path.join(__dirname,'planet.ico'),width:1330,height:900,minWidth:780,minHeight:600,backgroundColor:'#ffffff',webPreferences:{nodeIntegration:false,contextIsolation:true,sandbox:true}})
win.webContents.setWindowOpenHandler(()=>({action:'deny'}))
win.webContents.on('will-navigate',e=>e.preventDefault())
win.loadURL('planner://local/index.html')
})
app.on('window-all-closed',()=>app.quit())
}
