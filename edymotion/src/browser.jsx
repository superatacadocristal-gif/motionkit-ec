/* EdyMotion • a single catalog for browsing, previewing, favorites and application.
 * The first indices stay aligned with mkPresets for existing project records. */
var emCatalog=mkPresets.slice(0),emTypeFirst=mkPresets.length;
var emTextFilter=false;
function emSyncCategories(isText){
  if(isText===emTextFilter)return;
  emTextFilter=isText;
  category.removeAll();category.add('item','Todas');
  if(isText){category.add('item','Letras');category.add('item','Palavras');}
  for(var i=1;i<emCategories.length;i++)category.add('item',emCategories[i]);
  category.selection=0;
}
function emIndexCatalog(){
  for(var i=0;i<emTypeStyles.length;i++){
    var style=emTypeStyles[i],group=style.unit==='words'?'Palavras':'Letras';
    emCatalog.push({name:style.name,category:group,kind:'sequence',style:style,desc:style.desc,
      aliases:(style.aliases||'')+' tipografia texto sequência '+(group==='Letras'?'caractere':'palavra')});
  }
  var counts={};
  for(var j=0;j<emCatalog.length;j++){
    var p=emCatalog[j],index=counts[p.category]||0;
    counts[p.category]=index+1;
    // Start with an editorial mix. Category filters keep their original order.
    var lane=['Impacto','Câmera','Fluido'].indexOf(p.category);
    p.browseOrder=lane<0?1000+j:index*3+lane;
    if(p.directional&&p.category==='Movimento')p.browseOrder=.5;
    if(p.kind==='highlight')p.browseOrder=index>=6?index-6:index+100;
    if(p.style)p.browseOrder=-100+(j-emTypeFirst);
    p.searchWords=norm(emPresetName(p)+' '+p.name+' '+p.category+' '+p.desc+' '+p.aliases).split(' ');
  }
}
emIndexCatalog();
function emBrowseSize(){
  var room=Math.max(0,canvas.size.height-560);
  var extra=Math.min(17,Math.floor(room/6)),stage=Math.min(63,room-extra*3);
  return {row:34+extra,stage:55+stage,shift:extra*3+stage};
}
function emFields(w){
  var right=w-49,catW=Math.min(148,Math.round(w*.355)),left=right-6-catW;
  search.bounds=[16,128,left-37,157];category.bounds=[left,128,right-6,157];
  return left-32;
}
var emColors={'Impacto':0,'Câmera':1,'Fluido':2,'Movimento':1,'Torcao':3,'Bounce':2,'Pop-up':0,'Esmaecer':1,'Letras':1,'Palavras':3,'Destaques':4};
var emDarkTone=[[1,.54,.13,1],[.06,.85,.99,1],[.69,.89,.21,1],[.73,.54,1,1],[1,.33,.59,1]];
var emLightTone=[[.78,.30,.01,1],[.025,.38,.87,1],[.18,.49,.16,1],[.45,.20,.78,1],[.81,.10,.36,1]];
function emTone(p){
  return (themeKey==='dark'?emDarkTone:emLightTone)[emColors[p.category]||0];
}
// Single-weight symbols for each family at 14–16 px.
icons.stamp=[[[3,21],[21,21]],[[4,17],[5,13],[10,12],[9,5],[12,3],[15,5],[14,12],[19,13],[20,17],[4,17]]];
icons.sun=[[[4,12],[8,12]],[[16,12],[20,12]],[[12,3],[12,8]],[[12,16],[12,21]],[[5,5],[8,8]],[[16,16],[19,19]],[[5,19],[8,16]],[[16,8],[19,5]]];
icons.heart=[[[2,12],[7,12],[10,4],[14,20],[17,12],[22,12]]];
icons.down=[[[5,3],[5,10]],[[12,6],[12,16]],[[19,10],[19,21]]];
icons.decode=[[[7,6],[2,12],[7,18]],[[17,6],[22,12],[17,18]],[[14,3],[10,21]]];
icons.speed=[[[2,5],[16,5],[21,12],[16,19],[2,19]],[[2,12],[14,12]],[[11,8],[15,12],[11,16]]];
icons.zoom=[[[3,4],[13,4],[16,7],[16,13],[13,16],[6,16],[3,13],[3,4]],[[15,15],[21,21]],[[6,10],[13,10]],[[10,7],[10,13]]];
icons.elevate=[[[3,9],[12,4],[21,9]],[[3,15],[12,10],[21,15]],[[3,21],[21,21]]];
icons.brackets=[[[9,4],[4,4],[4,20],[9,20]],[[15,4],[20,4],[20,20],[15,20]],[[12,9],[12,15]]];
icons.swing=[[[3,4],[21,4]],[[12,4],[17,14]],[[17,14],[21,17],[17,21],[13,17],[17,14]],[[3,13],[5,17],[9,19]]];
icons.tap=[[[5,4],[19,12],[13,14],[12,20],[5,4]],[[14,15],[20,21]]];
icons.drag=[[[3,5],[21,5],[21,19],[3,19],[3,5]],[[7,12],[17,12]]];
icons.spread=[[[8,6],[2,12],[8,18]],[[16,6],[22,12],[16,18]],[[12,4],[12,20]]];
icons.fold=[[[3,6],[9,3],[15,7],[21,4],[21,18],[15,21],[9,17],[3,20],[3,6]],[[9,3],[9,17]],[[15,7],[15,21]]];
var emSign={cascade:'down',popWords:'sun',focus:'camera',decode:'decode',slideWords:'speed',wave:'wave',gravity:'bounce',spread:'spread',swirl:'reset',shuffle:'stairs',fold:'fold',pendulum:'swing',trail:'arrow',typewriter:'text',rise:'elevate',fade:'fade',
 'Carimbo':'stamp','Aproximação':'zoom','Plano aberto':'expand','Tarja':'drag','Chicote':'bolt','Freada':'speed','Queda livre':'down','Falha digital':'decode','Escadinha':'stairs','Pêndulo':'swing','Órbita':'reset','Arremesso':'bounce','Clique':'tap','Sino':'swing','Batimento':'heart','Levitar':'elevate','Abalo':'bolt','Vitrine':'expand','Pirueta':'reset','Olhe aqui':'arrow','Pulso':'heart','Sacudir':'wave','Balançar':'swing','Enfatizar':'sun','Respirar':'spread'};


function emSymbol(p){
  var key=p.style?p.style.preset:emPresetName(p);if(emSign[key])return emSign[key];
  if(p.style)return p.style.unit==='words'?'lines':'text';
  if(p.directional)return p.category==='Bounce'?'bounce':'arrow';
  return ({'Impacto':'bolt','Câmera':'camera','Fluido':'wave','Torcao':'reset','Bounce':'bounce','Pop-up':'expand','Esmaecer':'fade','Destaques':'star'})[p.category]||'arrow';
}
function emPuck(g,symbol,cx,cy,d,color){
  var r=d/2,ink=themeKey==='dark'?[.055,.08,.14,1]:[1,1,1,1],white=[1,1,1,1];
  function circle(diameter,dy,fill){
    g.newPath();g.ellipsePath(cx-diameter/2,cy-diameter/2+dy,diameter,diameter);
    g.fillPath(g.newBrush(g.BrushType.SOLID_COLOR,fill));
  }
  circle(d+2,0,palette.bg);circle(d,0,emMix(color,[0,0,0,1],.32));circle(d-1,-.6,color);
  path(g,[[cx-r*.52,cy-r*.70],[cx-r*.25,cy-r*.82],[cx,cy-r*.86],[cx+r*.25,cy-r*.82],[cx+r*.52,cy-r*.70]],emMix(color,white,.50),1);
  var side=Math.round(d*.62);
  icon(g,symbol,Math.round(cx-side/2),Math.round(cy-side/2),side,ink);
}
function emCard(g,st,index,slot,x,y,w,h){
  var p=emCatalog[st.visible[index]];if(!p)return;
  var id='preset_'+slot,active=index===st.selected,hot=emHover(id),color=emTone(p);
  var fill=emMix(palette.card,color,(active ? .14 : .016)+hot*.08);
  var border=active?palette.accent:emMix(palette.edge,color,hot);
  box(g,x,y,w,h,h/2,fill,border);
  var d=Math.min(26,h-12),inset=Math.min(9,Math.round((h-d)/2));
  if(w<132){d=Math.min(22,d);inset=Math.min(inset,7);}
  emPuck(g,emSymbol(p),x+inset+d/2,y+h/2,d,color);
  var name=emPresetName(p),size=w<132?11:12,tx=x+inset+d+6,avail=x+w-tx-7;
  while(size>10&&emWidth(g,name,size,false)>avail)size-=.5;
  label(g,name,tx,y+(h-size*1.24)/2,size,active?palette.accent:palette.text,false,avail);
  hit(id,x,y,w,h,function(){st.selected=index;previewUntil=0;restart();},name+' · '+emPresetTip(p,st));
  hits[hits.length-1].preset=p;
}
function drawAnimate(g,w,h){
  var st=current(),p=emCatalog[st.visible[st.selected]],cw=(w-40)/2,sz=emBrowseSize(),shift=sz.shift;
  emTabs(g,'mode',[['objects','Objetos'],['texts','Textos'],['counter','Contador']],countMode?2:textMode?1:0,16,55,w-32,34,animateMode,false);
  if(countMode){drawCounter(g,w);return;}
  emTabs(g,'section',[['section_0','Entrada'],['section_1','Saída'],['section_2','Ambos'],['section_3','Destaques']],st.section,16,92,w-32,29,function(n){setSection(st,n);layout();},true);
  button(g,'search','','search',emSearchX,128,28,29,function(){fillList(st);restart();});
  button(g,'favorites_only','','filter',w-45,128,29,29,function(){emFavoriteOnly=!emFavoriteOnly;fillList(st);previewUntil=0;dirty=true;},emFavoriteOnly);
  for(var i=0;i<6;i++)emCard(g,st,st.offset+i,i,16+i%2*(cw+8),165+Math.floor(i/2)*(sz.row+6),cw,sz.row);
  if(!st.visible.length)emCenter(g,emFavoriteOnly?'Sem favoritos neste filtro':'Nenhum preset encontrado',16,204,w-32,36,12,palette.muted,false);
  function page(delta){
    var next=st.offset+delta*6;
    if(next>=0&&next<st.visible.length){st.offset=next;st.selected=next;previewUntil=0;restart();}
  }
  var stageY=167+3*(sz.row+6),by=stageY+Math.floor((sz.stage-30)/2);
  button(g,'previous','','left',16,by,30,30,function(){page(-1);});
  button(g,'next','','right',w-46,by,30,30,function(){page(1);});
  emDrawStage(g,st,p,52,stageY,w-104,sz.stage);
  label(g,'Duração (s)',16,347+shift,11,palette.muted);
  label(g,'Intensidade (%)',w/2+4,347+shift,11,palette.muted);
  if(p&&p.directional){
    var directions=['Subir','Descer','Esquerda','Direita'],arrows=['↑','↓','←','→'],dw=(w-50)/4;
    for(var d=0;d<4;d++)(function(n){
      button(g,'direction_'+n,arrows[n],null,16+n*(dw+6),400+shift,dw,24,function(){st.directionIndex=n;restart();},st.directionIndex===n);
      hits[hits.length-1].tip=directions[n];
    })(d);
  }else{
    var when=!p?'Ajuste a busca ou os filtros':p.kind==='highlight'?'Destaque na agulha':st.section===1?'Saída no fim da camada':st.section===2?'Entrada e saída nos limites da camada':'Entrada no início da camada';
    if(p&&p.style)when='Por '+(p.style.unit==='words'?'palavra':'letra')+' · '+(st.section===2?'início e fim':st.section===1?'fim da camada':'início da camada');
    emCenter(g,when,16,397+shift,w-32,29,11,palette.muted,false);
  }
  button(g,'apply',p?'Aplicar '+emPresetName(p):'Aplicar animação','play',16,430+shift,w-32,36,function(){applySelected(st);},false,true);
}

