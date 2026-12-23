// Shared panel controls. Keep action areas static while the highlight moves.
var emSlide={},emMotionTask=null,emHoverStart=0,emHoverOld='',emHoverTip='',emHoverEnd=0,emToastUntil=0;
var emMotionOn=true,emClicking=false,emActiveFrame=false,emStatusDetail='';
try{emMotionOn=app.settings.getSetting('EdyMotion','menuMotion')!=='off';}catch(noPreference){}
var emTips={
  favorite:'Marcar ou desmarcar o preset como favorito',save_recipe:'Salvar os ajustes em Meus → Presets',
  search:'Buscar na categoria atual',favorites_only:'Alternar entre todos os presets e os favoritos',
  previous:'Página anterior',next:'Próxima página',tools_back:'Voltar às ferramentas',preview:'Reproduzir ou parar a prévia do preset',
  objects:'Animar a camada inteira',texts:'Animar camadas de texto',counter:'Contar de um número até outro',
  section_0:'Começa no início da camada',section_1:'Termina no fim da camada',section_2:'Combina entrada e saída',section_3:'Aplica o movimento na agulha',
  page_0:'Presets e contador',page_1:'Editar a última animação',page_2:'Criar títulos e elementos',page_3:'Seus presets e arquivos',page_4:'Todas as ferramentas',
  copy_curve:'Copiar a curva entre duas chaves',save_curve:'Salvar a curva atual',duplicate:'Duplicar composição e pré-composições',
  controller:'Mover uma camada animada usando um nulo',interval:'Definir intervalo em segundos',
  library_remove:'Remover o item da biblioteca',project_apply:'Mover itens para pastas dentro do projeto',
  key_alignStart:'Alinhar a primeira chave à agulha',key_alignEnd:'Alinhar a última chave à agulha',
  key_clone:'Clonar as chaves a partir da agulha',motion_pref:'Ativar ou reduzir o movimento dos menus'
};
function emMix(a,b,t){return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,1];}
function emEase(t){t=Math.max(0,Math.min(1,t));return 1-Math.pow(1-t,3);}
function emFont(size,bold){var key=size+'_'+!!bold;return fontCache[key]||(fontCache[key]=ScriptUI.newFont('Segoe UI',bold?'BOLD':'REGULAR',size));}
// The host measures by character count. Account for narrow glyphs in short labels.
function emWidth(g,text,size,bold){
  var str=String(text),width=0;
  for(var i=0;i<str.length;i++){
    var c=str.charAt(i);
    width+=/[ ilIjtfr:.,!|’'()]/.test(c) ? .30 : /[MWmw@%]/.test(c) ? .85 : /[A-ZÁÉÍÓÚÇÃÕ0-9]/.test(c) ? .62 : .53;
  }
  return Math.ceil(size*width*(bold?1.025:1));
}
function emFit(g,text,size,bold,max){
  text=String(text);if(!max||emWidth(g,text,size,bold)<=max)return text;
  var lo=0,hi=text.length;
  while(lo<hi){var mid=Math.ceil((lo+hi)/2);if(emWidth(g,text.slice(0,mid)+'…',size,bold)<=max)lo=mid;else hi=mid-1;}
  return text.slice(0,lo)+'…';
}
function emCenter(g,text,x,y,w,h,size,color,bold){
  var t=emFit(g,text,size,bold,w-4);
  label(g,t,Math.round(x+(w-emWidth(g,t,size,bold))/2),Math.round(y+(h-size*1.24)/2),size,color,bold);
}
function emScheduleFrame(preview){
  if(emMotionTask!==null||(!emMotionOn&&!preview)||typeof emTaskCode!=='string')return;
  emMotionTask=app.scheduleTask(emTaskCode,26,true);
}
function emSlideTo(key,index){
  var now=Date.now(),s=emSlide[key];
  if(!s||!emMotionOn||(s.to!==index&&!emClicking)){emSlide[key]={from:index,to:index,start:0};return index;}
  var value=s.from+(s.to-s.from)*emEase((now-s.start)/200);
  if(s.to!==index){s.from=value;s.start=now;s.to=index;}
  if(s.from!==s.to&&now-s.start<200){emActiveFrame=true;emScheduleFrame();}else s.from=s.to;
  return value;
}
function emHover(id){
  if(!emMotionOn)return hover===id?1:0;
  var elapsed=Date.now()-emHoverStart;
  if(elapsed<130&&(id===hover||id===emHoverOld)){emActiveFrame=true;emScheduleFrame();}
  return id===hover?emEase(elapsed/130):id===emHoverOld?1-emEase(elapsed/130):0;
}
function emPoint(e){
  for(var i=hits.length-1;i>=0;i--){var r=hits[i];if(e.clientX>=r.x&&e.clientX<r.x+r.w&&e.clientY>=r.y&&e.clientY<r.y+r.h)return r;}
  return null;
}
function emSetHover(r){
  var id=r?r.id:'',tip=r?r.tip:'';
  if(id===hover&&tip===emHoverTip&&(!r||!r.preset||emDemo))return;
  emWatch(r);emHoverOld=hover===id?'':hover;hover=id;emHoverStart=Date.now();emHoverTip=tip;canvas.helpTip=tip;dirty=true;
  emScheduleFrame();
}
function emHandleClick(e){
    var r=emPoint(e);if(!r)return;
    emSetHover(null);
    try{r.fn();}catch(err){say('Falha ao executar. '+err.message);}
    dirty=false;emClicking=true;
    try{canvas.notify('onDraw');}finally{emClicking=false;}
}
function emBindEvents(){
  canvas.addEventListener('click',emHandleClick);
  canvas.addEventListener('mousemove',function(e){emSetHover(emPoint(e));});
  canvas.addEventListener('mouseout',function(){emSetHover(null);});
}
function emSwitchMotion(){
  emMotionOn=!emMotionOn;emSlide={};emHoverOld='';
  try{app.settings.saveSetting('EdyMotion','menuMotion',emMotionOn?'on':'off');}catch(ignore){say('Preferência válida nesta sessão.');}
  dirty=true;
}
function button(g,id,text,ico,x,y,w,h,fn,selected,primary){
  var amt=emHover(id),fill=primary?palette.accent:selected?palette.tint:palette.card;
  var shade=primary?(themeKey==='dark'?[.09,.055,.025,1]:[1,1,1,1]):selected?palette.accent:palette.text;
  fill=emMix(fill,primary?palette.text:palette.accent,amt*(primary ? .09 : .065));
  var radius=Math.min(w,h)/2;
  if(primary){
    box(g,x,y,w,h,radius,emMix(fill,palette.bg,.28));
    box(g,x+1,y+1,w-2,h-3,radius-1.5,fill,emMix(fill,[1,1,1,1],.24));
  }else box(g,x,y,w,h,radius,fill,emMix(selected?palette.accent:palette.edge,palette.accent,amt*.78));
  if(id==='apply'&&text){
    var d=h-10;box(g,x+w-h+5,y+5,d,d,d/2,emMix(fill,shade,.86));
    icon(g,ico,x+w-h/2-8,y+h/2-8,16,fill);
    emCenter(g,text,x+10,y-1,w-h-14,h,13,shade,true);
    hit(id,x,y,w,h,fn,text+' na seleção');return;
  }
  var size=primary?13:h<29?11:12,weight=!!primary,gap=7,side=h<30?16:17;
  var raw=text||'',iw=ico?side+(raw?gap:0):0;
  if(raw&&iw&&emWidth(g,raw,size,weight)+iw>w-14){ico=null;iw=0;}
  while(size>10.5&&emWidth(g,raw,size,weight)>w-iw-10)size-=.5;
  var shown=emFit(g,raw,size,weight,w-iw-9),tw=emWidth(g,shown,size,weight),left=Math.round(x+(w-iw-tw)/2);
  if(ico)icon(g,ico,left,Math.round(y+(h-side)/2),side,shade);
  if(shown)label(g,shown,left+iw,Math.round(y+(h-size*1.24)/2),size,shade,weight);
  hit(id,x,y,w,h,fn,emTips[id]||raw);
}
function emTabs(g,group,options,index,x,y,w,h,onSelect,underline){
  var sw=w/options.length,pos=emSlideTo(group,index);
  if(!underline){box(g,x,y,w,h,h/2,palette.card);box(g,x+3+sw*pos,y+3,sw-6,h-6,(h-6)/2,palette.tint,palette.accent);}
  else{path(g,[[x,y+h-1],[x+w,y+h-1]],palette.edge,1);box(g,x+sw*pos+7,y+h-2,sw-14,2,1,palette.accent);}
  for(var i=0;i<options.length;i++)(function(n){
    var id=options[n][0],name=options[n][1],hot=emHover(id),size=underline?(w<270?10.5:11.5):12;
    emCenter(g,name,x+n*sw,y-1,sw,h,size,index===n?palette.accent:emMix(palette.muted,palette.text,.58+hot*.42),index===n);
    hit(id,x+n*sw,y,sw,h,function(){onSelect(n);},emTips[id]||name);
  })(i);
}
function emNotice(g,w,h){
  var y=h-87,tip=emHoverTip&&Date.now()>=emToastUntil?emHoverTip:'',full=tip||message;
  var color=!tip&&messageKind==='success'?palette.green:palette.muted;
  var size=11,available=w-51,first=String(full),second='';
  if(emWidth(g,first,size,false)>available){
    var split=emFit(g,first,size,false,available).length-1,word=first.lastIndexOf(' ',split);
    if(word>=split*.55)split=word;
    second=first.slice(split).replace(/^ +/,'');first=first.slice(0,split);
  }
  box(g,17,y+15,5,5,2.5,color);
  label(g,first,30,y+(second?2:9),size,color,false,available);
  if(second)label(g,second,30,y+16,size,color,false,available);
  emStatusDetail=String(message);
  hit('feedback',12,y,w-24,33,function(){if(emStatusDetail)alert(emStatusDetail);},emStatusDetail);
}
function emNav(g,w,h){
  var labels=['Animar','Editar','Criar','Meus','Mais'],symbols=['play','pencil','plus','layers','more'],nw=(w-16)/5,y=h-52;
  box(g,8,y,w-16,46,13,palette.card);
  var pos=emSlideTo('nav',emPage);
  box(g,11+pos*nw,y+3,nw-6,40,10,palette.tint);
  for(var i=0;i<5;i++)(function(n){
    var x=8+n*nw,id='page_'+n,hot=emHover(id);
    var col=n===emPage?palette.accent:emMix(palette.muted,palette.text,hot);
    icon(g,symbols[n],Math.round(x+nw/2-8),y+7-hot,16,col);
    emCenter(g,labels[n],x,y+24,nw,16,10.5,col,n===emPage);
    hit(id,x,y,nw,46,function(){emNavigate(n);},emTips[id]);
  })(i);
}
var emNames={'Classico':'Clássico','Rapido':'Rápido','Elastico':'Elástico','Giratorio':'Giratório','Torcao curta':'Torção curta','Giro elastico':'Giro elástico','Balancar':'Balançar'};
function emDisplayName(s){return emNames[s]||s;}
function emPresetName(p){
  if(p.style&&p.name==='Espiral')return 'Giro de letras';
  if(p.style&&p.name==='Pêndulo')return 'Balanço';
  return p.category==='Bounce'&&p.name==='Diagonal'?'Salto diagonal':emDisplayName(p.name);
}
function emPresetTip(p,st){
  if(p.style)return (p.style.unit==='words'?'Por palavra · ':'Por letra · ')+p.desc;
  if(p.directional)return (p.category==='Bounce'?'Salta':'Desliza')+' na direção da seta escolhida.';
  var desc=st.section===1&&p.exitDesc?p.exitDesc:p.desc;
  if(st.section===2)desc='Entrada no início e saída no fim da camada.';
  return desc.replace(/transparencia/g,'transparência').replace(/rotacao/g,'rotação').replace(/tres/g,'três').replace(/rapida/g,'rápida').replace(/ate /g,'até ').replace(/torcao/gi,'torção').replace(/elastica/g,'elástica').replace(/saida/g,'saída').replace(/Oscilacao/g,'Oscilação').replace(/Vibracao/g,'Vibração');
}
function emHeader(g,w){
  box(g,16,12,32,32,10,palette.accent);
  icon(g,'curve',23,19,18,themeKey==='dark'?palette.bg:[1,1,1,1]);
  label(g,'EdyMotion',57,8,19,palette.text,true);
  label(g,'by Edy Bastos — 11/2026',58,31,9,palette.muted);
  if(emPage===0&&!countMode){
    var st=current(),p=emCatalog[st.visible[st.selected]];
    button(g,'favorite','','star',w-85,12,32,32,emToggleFavorite,p&&emFavorites.indexOf(emPresetKey(p))>=0);
    button(g,'save_recipe','','save',w-47,12,32,32,emSaveRecipe);
  }else if(emPage===4&&emTool)button(g,'tools_back','','left',w-48,12,32,32,function(){emNavigate(4);});
}
