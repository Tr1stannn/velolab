const{app,BrowserWindow,Menu,session}=require('electron');
app.whenReady().then(()=>{Menu.setApplicationMenu(null);
  // Les serveurs de cartes demandent un Referer : on en fournit un pour les fonds de carte.
  session.defaultSession.webRequest.onBeforeSendHeaders({urls:['https://*.basemaps.cartocdn.com/*','https://tile.openstreetmap.org/*','https://*.tile.openstreetmap.org/*','https://tile.opentopomap.org/*','https://server.arcgisonline.com/*']},(d,cb)=>{d.requestHeaders['Referer']='https://velolab.local/';cb({requestHeaders:d.requestHeaders})});
  const w=new BrowserWindow({width:1480,height:920,title:'VéloLab.4',autoHideMenuBar:true});w.loadFile('index.html')});
app.on('window-all-closed',()=>app.quit());
