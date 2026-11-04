const sharedKeys=new Set(['pp-drives','pp-apps','pp-users']);
export function watchSharedData(refresh,{remote=false,interval=3000}={}){
 let stopped=false,running=false,pending=false;
 async function requestRefresh(){
  if(stopped)return;
  if(running){pending=true;return;}
  running=true;
  try{await refresh()}finally{running=false;if(pending&&!stopped){pending=false;void requestRefresh()}}
 }
 const storage=e=>{if(e.key===null||sharedKeys.has(e.key))void requestRefresh()};
 const focus=()=>void requestRefresh();
 const visible=()=>{if(document.visibilityState==='visible')void requestRefresh()};
 window.addEventListener('storage',storage);window.addEventListener('focus',focus);document.addEventListener('visibilitychange',visible);
 const timer=remote?window.setInterval(focus,interval):null;
 return()=>{stopped=true;window.removeEventListener('storage',storage);window.removeEventListener('focus',focus);document.removeEventListener('visibilitychange',visible);if(timer!==null)window.clearInterval(timer)};
}
