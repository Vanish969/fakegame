(function(u,s,C,i,r,I,g){"use strict";
const{View:T,ScrollView:_,TouchableOpacity:P}=s.ReactNative,{FormText:o,FormInput:l,FormSwitchRow:m,FormSection:c}=I.Forms,n=i.storage;
const ce=s.React.createElement;
const APP_ID="1445160676522856458";
const SOCKET_ID="RPC@FakeGame";
function appId(){
  return(n.appId&&String(n.appId).trim())||APP_ID;
}
const b=C.findByProps("getAssetIds");
const PLATFORMS={
  none:{label:"None",text:""},
  ps5:{label:"PlayStation 5",text:"PlayStation 5"},
  ps4:{label:"PlayStation 4",text:"PlayStation 4"},
  xbox:{label:"Xbox",text:"Xbox"}
};
const DEFAULTS={
  name:"Grand Theft Auto VI",
  details:"",
  state:"",
  largeImage:"",
  largeText:"Grand Theft Auto VI",
  smallImage:"",
  smallText:"PlayStation 5",
  platform:"ps5",
  platformText:false,
  appId:"1445160676522856458",
  showTime:true,
  autoStart:true
};

function ensureDefaults(){
  Object.keys(DEFAULTS).forEach(function(k){
    if(n[k]===undefined)n[k]=DEFAULTS[k];
  });
}

async function resolveAsset(key){
  if(!key)return;
  if(key.startsWith("mp:"))return key;
  let a=[];
  if(!(key.startsWith("http://")||key.startsWith("https://")))try{a=b.getAssetIds(appId(),[key])}catch{}
  if(!a?.length)try{a=await b.fetchAssetIds(appId(),[key])}catch{}
  return a?.[0]??key;
}

async function sendActivity(){
  const act={name:n.name||DEFAULTS.name,type:0,application_id:appId(),flags:0};
  if(n.details&&n.details.trim())act.details=n.details.trim();

  const platform=PLATFORMS[n.platform]||PLATFORMS.none;
  const extra=n.platformText&&platform.text?"on "+platform.text:"";
  const state=[n.state&&n.state.trim(),extra].filter(Boolean).join(" ");
  if(state)act.state=state;
  if(n.platform&&n.platform!=="none")act.platform=n.platform;

  if(n.showTime){
    if(!n.startedAt)n.startedAt=Date.now();
    act.timestamps={start:n.startedAt};
  }

  const assets={};
  try{
    const big=await resolveAsset(n.largeImage&&n.largeImage.trim());
    const small=await resolveAsset(n.smallImage&&n.smallImage.trim());
    if(big){
      assets.large_image=big;
      if(n.largeText&&n.largeText.trim())assets.large_text=n.largeText.trim();
    }
    if(small){
      assets.small_image=small;
      if(n.smallText&&n.smallText.trim())assets.small_text=n.smallText.trim();
    }
  }catch(e){
    r.logger.error("[FakeGame] Failed to resolve images:",e);
  }
  if(Object.keys(assets).length)act.assets=assets;

  s.FluxDispatcher.dispatch({type:"LOCAL_ACTIVITY_UPDATE",activity:act,pid:1608,socketId:SOCKET_ID});
  r.logger.log("[FakeGame] Activity sent:",act);
}

function clearActivity(){
  s.FluxDispatcher.dispatch({type:"LOCAL_ACTIVITY_UPDATE",activity:null,pid:1608,socketId:SOCKET_ID});
  r.logger.log("[FakeGame] Cleared activity");
}

function L(){
  g.useProxy(n);
  ensureDefaults();
  return ce(_,{style:{paddingBottom:24}},
    ce(T,{style:{padding:16}},
      ce(c,{title:"General"},
        ce(m,{label:"Auto Start",subLabel:"Show the game status whenever Revenge launches",value:n.autoStart!==false,onValueChange:function(a){n.autoStart=a}})
      ),
      ce(P,{style:{backgroundColor:"#5865F2",padding:12,borderRadius:8,alignItems:"center",marginBottom:8},onPress:function(){n.startedAt=Date.now();sendActivity().catch(function(e){r.logger.error("[FakeGame] Send failed:",e)})}},
        ce(o,{style:{color:"white"}},"Start / Update status")
      ),
      ce(P,{style:{backgroundColor:"#2b2d31",padding:12,borderRadius:8,alignItems:"center",marginBottom:16},onPress:clearActivity},
        ce(o,{style:{color:"white"}},"Stop status")
      ),
      ce(c,{title:"Game"},
        ce(l,{title:"Game name",placeholder:"Grand Theft Auto VI",value:n.name,onChange:function(a){return n.name=a}}),
        ce(l,{title:"Application ID",placeholder:"1054951789318909972",value:n.appId,onChange:function(a){return n.appId=a},keyboardType:"numeric",helpText:"Use the real game's ID to get its official icon and name"}),
        ce(l,{title:"Details",placeholder:"Optional",value:n.details,onChange:function(a){return n.details=a}}),
        ce(l,{title:"State",placeholder:"Optional",value:n.state,onChange:function(a){return n.state=a}}),
        ce(m,{label:"Show elapsed time",value:n.showTime!==false,onValueChange:function(a){n.showTime=a}})
      ),
      ce(c,{title:"Platform"},
        Object.keys(PLATFORMS).map(function(key){
          const selected=(n.platform||"ps5")===key;
          return ce(P,{key:key,style:{backgroundColor:selected?"#5865F2":"#2b2d31",padding:12,borderRadius:8,marginHorizontal:16,marginBottom:8},onPress:function(){n.platform=key}},
            ce(o,{style:{color:"white"}},selected?PLATFORMS[key].label+" (selected)":PLATFORMS[key].label)
          );
        }),
        ce(m,{label:"Also show \"on PlayStation 5\" as text",subLabel:"Adds the platform to the state line so it always shows",value:n.platformText!==false,onValueChange:function(a){n.platformText=a}})
      ),
      ce(c,{title:"Images"},
        ce(l,{title:"Large image (logo)",placeholder:"Direct image link (https://...)",value:n.largeImage,onChange:function(a){return n.largeImage=a}}),
        ce(l,{title:"Large image text",placeholder:"Shown on hover",value:n.largeText,onChange:function(a){return n.largeText=a}}),
        ce(l,{title:"Small image (platform logo)",placeholder:"Direct image link (https://...)",value:n.smallImage,onChange:function(a){return n.smallImage=a}}),
        ce(l,{title:"Small image text",placeholder:"Shown on hover",value:n.smallText,onChange:function(a){return n.smallText=a}}),
        ce(o,{style:{marginLeft:16,marginRight:16,marginTop:4,fontSize:12,opacity:.7}},"Use a direct link to the picture, ending in .png or .jpg.")
      )
    )
  );
}

var d={
  onLoad(){
    ensureDefaults();
    if(n.autoStart!==false){
      n.startedAt=Date.now();
      sendActivity().catch(function(e){r.logger.error("[FakeGame] Send failed:",e)});
    }
  },
  onUnload(){clearActivity()},
  settings:L
};

return u.default=d,Object.defineProperty(u,"__esModule",{value:!0}),u;
})({},vendetta.metro.common,vendetta.metro,vendetta.plugin,vendetta,vendetta.ui.components,vendetta.storage);
