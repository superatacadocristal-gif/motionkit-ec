/* EdyMotion sequential text. Original selectors for EffectCraft. MIT. */
// Each style controls a native range selector. Distances use 55 px as the preview unit.
// width > 0 gives a travelling ramp. A pulse is a second, trailing triangular selector.
var emTypeStyles=[
  {preset:'cascade',unit:'characters',name:'Cascata',desc:'Letras caem em sequência e se endireitam.',aliases:'queda letras cascade drop',width:38,y:-.85,r:-27},
  {preset:'popWords',unit:'words',name:'Estalo',desc:'Cada palavra cresce e passa um pouco do tamanho final.',aliases:'oferta pop palavras bounce impacto',width:54,s:.25,pulse:{s:1.18}},
  {preset:'focus',unit:'characters',name:'Foco',desc:'O desfoque desaparece e as letras se aproximam.',aliases:'blur foco reveal cinema',width:67,blur:15,tracking:9},
  {preset:'decode',unit:'characters',name:'Decodificar',desc:'Uma faixa de caracteres trocados revela o texto.',aliases:'código glitch hacker digital scramble',width:45,shift:19},
  {preset:'slideWords',unit:'words',name:'Arrancada',desc:'Palavras deslizam com inclinação e freiam no lugar.',aliases:'tarja palavras slide veloz lower third',width:55,x:1.25,skew:28},
  {preset:'wave',unit:'characters',name:'Onda',desc:'Após a revelação, uma onda levanta as letras.',aliases:'onda wave salto festa',width:32,pulse:{y:-.48}},
  {preset:'gravity',unit:'words',name:'Gravidade',desc:'Palavras caem do alto com um pequeno ressalto.',aliases:'pulo gravidade queda bounce',width:42,y:-1.5,pulse:{y:-.22}},
  {preset:'spread',unit:'characters',name:'Respiro',desc:'Letras espaçadas convergem suavemente para a linha.',aliases:'tracking espaço editorial trailer',width:100,tracking:23,s:1.19},
  {preset:'swirl',unit:'characters',name:'Espiral',desc:'Letras giram e crescem a partir de um ponto.',aliases:'giro espiral twist spin',width:50,s:.29,r:140},
  {preset:'shuffle',unit:'characters',name:'Sorteio',desc:'Letras aparecem em ordem aleatória, com zoom.',aliases:'aleatório shuffle random sorteio',width:35,random:true,s:1.7},
  {preset:'fold',unit:'words',name:'Dobra',desc:'Palavras se desdobram na vertical, como uma faixa.',aliases:'dobra flip placa oferta palavras',width:51,sy:.06,skew:-18},
  {preset:'pendulum',unit:'words',name:'Pêndulo',desc:'Palavras entram inclinadas e balançam até parar.',aliases:'pêndulo balanço swing palavras',width:55,r:29,x:.35,pulse:{r:-10}},
  {preset:'trail',unit:'characters',name:'Rastro',desc:'Traços horizontais ganham nitidez ao deslizar.',aliases:'rastro motion blur velocidade',width:58,x:1.12,blur:19,horizontal:true},
  {preset:'typewriter',unit:'characters',name:'Digitação',desc:'Escreve uma letra de cada vez, sem transição.',aliases:'máquina escrever typewriter digitar'},
  {preset:'rise',unit:'words',name:'Subida',desc:'Palavras sobem da base da linha.',aliases:'rise subir palavras',y:.95},
  {preset:'fade',unit:'characters',name:'Dissolver',desc:'Revela as letras gradualmente, sem deslocamento.',aliases:'fade esmaecer letras'}
];
function emTypeFind(id){
  for(var i=0;i<emTypeStyles.length;i++)if(emTypeStyles[i].preset===id)return emTypeStyles[i];
  return null;
}
function emTypeSample(style,index,total,progress,exit,force){
  function clamp(v){return Math.max(0,Math.min(1,v));}
  total=Math.max(1,total);progress=clamp(progress);force=force===undefined?1:force;
  // Random native order depends on the source. Use a stable permutation in the small preview.
  if(style.random)index=(total-1-index+Math.floor(total*.5))%total;
  var pos=100*(index+.5)/total,w=style.width||0,mix=0,crest=0;
  if(w){
    var offset=-w+(100+w)*progress;
    // Keep the trailing pulse inside the same duration in both directions.
    if(style.pulse){
      var lag=w*.30,leading=-w+(100+w+lag)*progress;
      offset=exit?leading-lag:leading;
      var waveStart=exit?leading:leading-lag;
      crest=Math.max(0,1-Math.abs(2*(pos-waveStart)/w-1));
    }
    mix=clamp((pos-offset)/w);
  }else{
    mix=style.preset==='typewriter'?(pos>progress*100?1:0):clamp(index+1-progress*total);
  }
  if(exit)mix=1-mix;
  var pulse=style.pulse||{},a=mix*force,b=crest*force;
  var scale=1+Math.max(-.99,((style.s||1)-1)*force)*mix+((pulse.s||1)-1)*b;
  return {x:(exit?-1:1)*(style.x||0)*a+(style.tracking||0)*index*a/55,y:(style.y||0)*a+(pulse.y||0)*b,
    s:scale,sy:style.sy?1+Math.max(-.99,(style.sy-1)*force)*mix:scale,r:(style.r||0)*a+(pulse.r||0)*b,o:1-mix,
    skew:(style.skew||0)*a,blur:(style.blur||0)*a,shift:Math.round((style.shift||0)*a)};
}
function emTypeProperties(props,style,force,co,exit){
  function add(name,value){props.addProperty('ADBE Text '+name).setValue(value);}
  if(style.x||style.y){
    var pixels=style.preset==='rise'?Math.min(co.width,co.height)*.08:55*Math.min(2,Math.min(co.width,co.height)/720);
    add('Position 3D',[(exit?-1:1)*(style.x||0)*pixels*force,(style.preset==='rise'?1:style.y||0)*pixels*force,0]);
  }
  if(style.s||style.sy){
    function scale(v){return Math.max(1,100*(1+((v||1)-1)*force));}
    add('Scale 3D',[scale(style.s),scale(style.sy||style.s),100]);
  }
  if(style.r)add('Rotation',style.r*force);
  if(style.tracking)add('Tracking Amount',style.tracking*force);
  if(style.skew)add('Skew',style.skew*force);
  if(style.blur)add('Blur',[style.blur*force,style.horizontal?0:style.blur*force]);
  if(style.shift)add('Character Offset',Math.max(1,Math.round(style.shift*force)));
}
function emTypeAnimator(group,seg,unit,style,duration,force,co,created,pulse){
  var anim=group.addProperty('ADBE Text Animator');created.push(anim);
  anim.name=emSequenceName(seg.mode,unit,style.preset)+(pulse?':pulse':'');
  var props=anim.property('ADBE Text Animator Properties');
  if(!pulse)props.addProperty('ADBE Text Opacity').setValue(0);
  emTypeProperties(props,pulse?style.pulse:style,force,co,seg.mode==='out');
  var selectors=anim.property('ADBE Text Selectors'),selector=selectors.property(1)||selectors.addProperty('ADBE Text Selector'),adv=selector.property('advanced');
  var exit=seg.mode==='out',w=style.width||0;
  adv.property('units').setValue(1);adv.property('basedOn').setValue(unit==='words'?3:1);
  adv.property('shape').setValue(pulse?4:w?(exit?3:2):1);
  adv.property('smoothness').setValue(style.preset==='typewriter'?0:100);
  adv.property('randomize').setValue(!!style.random);
  if(style.random)adv.property('randomSeed').setValue(13);
  var start=selector.property('ADBE Text Percent Start'),end=selector.property('ADBE Text Percent End');
  start.setValue(0);end.setValue(w||(!exit?100:0));
  var animated,from=0,to=100;
  if(w){
    var lag=style.pulse?w*.30:0,delay=(!!pulse!==exit)?lag:0;
    from=-w-delay;to=100+lag-delay;animated=selector.property('ADBE Text Percent Offset');
  }else animated=exit?end:start;
  animated.setValueAtTime(seg.begin,from);animated.setValueAtTime(seg.begin+duration,to);
  for(var k=1;k<=animated.numKeys;k++)animated.setInterpolationTypeAtKey(k,KeyframeInterpolationType.LINEAR,KeyframeInterpolationType.LINEAR);
}

var emSequencePrefix='EMSEQ:v1:';
function emSequenceGroup(layer){try{var text=layer.property('ADBE Text Properties');return text&&text.property('ADBE Text Animators');}catch(error){return null;}}
function emSequenceSource(layer){var text=layer.property('ADBE Text Properties');return text&&text.property('ADBE Text Document');}
function emSequenceName(mode,unit,preset){return emSequencePrefix+mode+':'+unit+':'+preset;}
function emTextSequence(opts){
  opts=opts||{};var co=app.project.activeItem;
  if(!(co instanceof CompItem)){say('Abra uma composição.');return false;}
  var preset=opts.preset||'fade',style=emTypeFind(preset),unit=opts.unit||(style&&style.unit),force=Number(opts.force===undefined?1:opts.force),mode=opts.mode||'in',duration=Number(opts.duration===undefined?1:opts.duration);
  if(['characters','words'].indexOf(unit)<0||!style||['in','out','both'].indexOf(mode)<0){say('Opção de texto inválida.');return false;}
  if(!isFinite(force)||force<.1||force>2){say('Use intensidade de 10 a 200%.');return false;}
  if(!isFinite(duration)||duration<co.frameDuration||duration>86400){say('Duração inválida.');return false;}
  var selected=co.selectedLayers,queue=[],created=[];
  if(!selected.length||selected.length>200){say('Selecione de 1 a 200 camadas de texto.');return false;}
  try{
    for(var i=0;i<selected.length;i++){
      var layer=selected[i],group=emSequenceGroup(layer),source=group&&emSequenceSource(layer);
      if(layer.locked||!source)throw Error('Selecione somente textos desbloqueados.');
      if(source.expression||source.expressionEnabled||source.numKeys)throw Error('Texto com expressão ou conteúdo animado: '+layer.name);
      if(!String(source.value.text).replace(/\s/g,''))throw Error('Texto vazio: '+layer.name);
      var start=Math.max(0,layer.inPoint),end=Math.min(co.duration,layer.outPoint),segments=[];
      if(mode!=='out')segments.push({mode:'in',begin:start});
      if(mode!=='in')segments.push({mode:'out',begin:end-duration});
      if(end-start<duration-0.000001||mode==='both'&&duration*2>=end-start)throw Error('Duração fora dos limites: '+layer.name);
      for(var s=0;s<segments.length;s++)for(var a=1;a<=group.numProperties;a++)if(group.property(a).name.indexOf(emSequencePrefix+segments[s].mode+':')===0)throw Error('Já existe sequência de '+(segments[s].mode==='in'?'entrada':'saída')+'. Remova a sequência anterior.');
      queue.push({layer:layer,group:group,segments:segments});
    }
  }catch(error){say('Não aplicado: '+error.message);return false;}
  app.beginUndoGroup('EdyMotion - texto em sequência');
  try{
    for(var q=0;q<queue.length;q++)for(var n=0;n<queue[q].segments.length;n++){
      var entry=queue[q],seg=entry.segments[n];
      emTypeAnimator(entry.group,seg,unit,style,duration,force,co,created,false);
      if(style.pulse)emTypeAnimator(entry.group,seg,unit,style,duration,force,co,created,true);
    }
    var layers=[];for(var j=0;j<queue.length;j++)layers.push(queue[j].layer);
    co.time=queue[0].segments[0].begin;say('Texto animado em '+queue.length+' camada(s). Ajuste pelas chaves do seletor.');
    return {count:queue.length,layers:layers,animators:created};
  }catch(error){
    var incomplete=false;for(var r=created.length-1;r>=0;r--)try{created[r].remove();}catch(ignore){incomplete=true;}
    say('Falha no texto: '+error.message+(incomplete?' · use Ctrl+Z para restaurar.':''));return false;
  }finally{app.endUndoGroup();}
}
function emRemoveTextSequences(){
  var co=app.project.activeItem;if(!(co instanceof CompItem)){say('Abra uma composição.');return false;}
  var selected=co.selectedLayers,queue=[];
  if(!selected.length){say('Selecione as camadas de texto.');return false;}
  for(var i=0;i<selected.length;i++){
    var layer=selected[i],group=emSequenceGroup(layer);if(!group)continue;
    for(var j=group.numProperties;j>=1;j--){var anim=group.property(j);if(anim.name.indexOf(emSequencePrefix)===0){if(layer.locked){say('Desbloqueie '+layer.name+'.');return false;}queue.push(anim);}}
  }
  if(!queue.length){say('Nenhuma sequência EdyMotion selecionada.');return false;}
  app.beginUndoGroup('EdyMotion - remover sequência de texto');
  try{for(var k=0;k<queue.length;k++)queue[k].remove();say(queue.length+' sequência(s) removida(s).');return true;}
  catch(error){say('Falha ao remover: '+error.message+' · use Ctrl+Z para restaurar.');return false;}
  finally{app.endUndoGroup();}
}
