/* EdyMotion 1.3.0-beta — by Edy Bastos — 11/2026
 * MIT. Interface original e motor de ferramentas derivado do MotionKit EC.
 */

(function(thisObj){
  var ui=thisObj instanceof Panel?thisObj:new Window('palette','EdyMotion',undefined,{resizeable:true});
  ui.orientation='stack';ui.margins=0;ui.minimumSize=[292,572];ui.preferredSize=[320,600];
  var canvas=ui.add('panel',undefined,'',{name:'edy_canvas'});
  canvas.alignment=['fill','fill'];canvas.margins=0;ui.size=[320,600];
  var search=ui.add('edittext',undefined,'',{name:'edy_search'});
  var duration=ui.add('edittext',undefined,'0,65',{name:'edy_duration'});
  var emSearchX=0;
  var emCategories=['Todas','Impacto','Câmera','Fluido','Movimento','Esmaecer','Pop-up','Torção','Quique'];
  var category=ui.add('dropdownlist',undefined,emCategories,{name:'edy_category'});category.selection=0;
  var strength=ui.add('edittext',undefined,'100',{name:'edy_strength'});
  search.helpTip='Buscar por nome ou movimento';duration.helpTip='Duração em segundos';strength.helpTip='Intensidade de 10 a 200%';
  var countMode=false,countAtCursor=false,countToEnd=false;
  var countStart=ui.add('edittext',undefined,'500',{name:'edy_count_start'});
  var countEnd=ui.add('edittext',undefined,'1000',{name:'edy_count_end'});
  var countDuration=ui.add('edittext',undefined,'2',{name:'edy_count_duration'});
  var tab=0,textMode=false,previewStart=Date.now();
  var projectMode=false,organizeRootOnly=false,projectPlan=null;
  var projectKinds=['Composições','Imagens','Vídeos','Áudios','Sólidos','Outros'];
  var dirty=true,previewUntil=0,fontCache={},drawCount=0;
  var hits=[],hover='',themeStamp=0,selectionStamp=0,lastSelection='',message='Selecione uma camada para começar.',messageKind='hint';
  var palette,curveIndex=3,layoutMode=0,themeKey='';
  var icons={
    pencil:[[[3,21],[4,15],[16,3],[21,8],[9,20],[3,21]],[[13,6],[18,11]]],
    plus:[[[4,12],[20,12]],[[12,4],[12,20]]],
    more:[[[4,11],[4,13]],[[12,11],[12,13]],[[20,11],[20,13]]],
    fade:[[[4,10],[4,14]],[[9,7],[9,17]],[[14,5],[14,19]],[[19,3],[19,21]]],
    expand:[[[4,10],[4,4],[10,4]],[[14,4],[20,4],[20,10]],[[4,14],[4,20],[10,20]],[[14,20],[20,20],[20,14]]],
    bounce:[[[2,4],[8,18],[10,19],[16,9],[18,8],[22,14]]],
    bolt:[[[14,2],[4,14],[11,14],[10,22],[20,10],[13,10],[14,2]]],
    camera:[[[2,8],[2,4],[8,4]],[[16,4],[22,4],[22,8]],[[2,16],[2,20],[8,20]],[[16,20],[22,20],[22,16]],[[8,12],[12,8],[16,12],[12,16],[8,12]]],
    lines:[[[3,5],[21,5]],[[3,12],[15,12]],[[3,19],[19,19]]],
    wave:[[[2,14],[5,8],[8,7],[10,9],[14,15],[16,17],[19,16],[22,10]]],
    filter:[[[6,3],[18,3],[18,21],[12,16],[6,21],[6,3]]],
    play:[[[5,3],[19,12],[5,21],[5,3]]],
    pause:[[[7,4],[7,20]],[[17,4],[17,20]]],
    search:[[[15,15],[21,21]]],
    layers:[[[2,7],[12,2],[22,7],[12,12],[2,7]],[[2,12],[12,17],[22,12]],[[2,17],[12,22],[22,17]]],
    curve:[[[2,21],[5,20],[8,17],[11,11],[14,5],[18,2],[22,2]]],
    anchor:[[[12,2],[12,22]],[[2,12],[22,12]],[[7,7],[17,7],[17,17],[7,17],[7,7]]],
    arrow:[[[3,12],[21,12]],[[15,6],[21,12],[15,18]]],
    left:[[[15,5],[8,12],[15,19]]],right:[[[9,5],[16,12],[9,19]]],
    check:[[[3,12],[9,18],[21,5]]],
    reset:[[[4,8],[4,2]],[[4,8],[10,8]],[[4,8],[8,4],[16,4],[21,9],[21,16],[16,21],[8,21]]],
    text:[[[3,4],[21,4]],[[12,4],[12,21]],[[7,21],[17,21]]],
    object:[[[4,4],[20,4],[20,20],[4,20],[4,4]]],
    copy:[[[8,8],[21,8],[21,21],[8,21],[8,8]],[[3,16],[3,3],[16,3]]],
    stairs:[[[2,5],[10,5]],[[6,12],[16,12]],[[12,19],[22,19]]],
    reverse:[[[12,3],[12,21]],[[6,9],[12,3],[18,9]]],
    save:[[[3,3],[19,3],[21,5],[21,21],[3,21],[3,3]],[[7,3],[7,9],[17,9],[17,3]],[[7,21],[7,14],[17,14],[17,21]]],
    star:[[[12,2],[15,9],[22,12],[15,15],[12,22],[9,15],[2,12],[9,9],[12,2]]]
  };
  var curvePresets=[
    {name:'Linear',values:[33.33,1,33.33,1]},
    {name:'Acelerar',values:[65,0,33,1]},
    {name:'Desacelerar',values:[33,1,65,0]},
    {name:'Suave',values:[50,0,50,0]},
    {name:'Cinemática',values:[75,0,75,0]},
    {name:'Ágil',values:[60,0,20,2.2]}
  ];
  var curveValues=curvePresets[3].values.slice(0),personalCurves=[];
  var fieldOutInf={text:'50'},fieldOutVel={text:'0'},fieldInInf={text:'50'},fieldInVel={text:'0'};
  var curveSide={selection:{index:0}},curveName={text:'Minha curva'};
  var curveSelect={selection:{index:0},removeAll:function(){},add:function(){}};
  var curveGraph={notify:function(){},graphics:{}};
  var prefix={text:'VIDEO_'},step={text:'0,12'},direction={selection:{index:0}};
  function state(isText){return {text:isText,cat:{selection:{text:'Todas'}},search:search,dur:duration,strength:strength,
    section:0,directionIndex:0,selected:0,offset:0,visible:[],radios:[{value:true},{value:false},{value:false}]};}
  var objState=state(false),textState=state(true);
  function current(){return textMode?textState:objState;}
  function num(s,min,max){var n=Number(String(s).replace(',','.'));return isFinite(n)&&n>=min&&n<=max?n:null;}
  function number(s,min,max){return num(s,min,max);}
  function vcopy(a){return a.slice(0);}
  function propAt(p,t){return p.valueAtTime?p.valueAtTime(t,false):p.value;}
  function context(){var c=app.project.activeItem;if(!(c instanceof CompItem)){say('Abra uma composição.');return null;}
    if(!c.selectedLayers.length){say('Selecione uma camada.');return null;}return c;}
  function say(text){dirty=true;message=String(text);emToastUntil=Date.now()+2200;messageKind=/Falha|Erro|n[aã]o |Selecione|inv[aá]l|fora|existe|Abra |Escolha|Use |Limite|Nenhum/i.test(message)?'hint':'success';}
  function appliedFeedback(st,n,skips){say('Efeito aplicado em '+n+(n===1?' camada':' camadas')+(skips?' · '+skips+' ignoradas':''));}
  function theme(){
    if(Date.now()-themeStamp<2000)return;themeStamp=Date.now();
    var a=app.run('prefs.get',{key:'appearance'});if(a&&a.appearance)a=a.appearance;
    var light=a&&(a.appearanceMode==='light'||a.theme==='light');
    var key=light?'light':'dark';if(key===themeKey)return;themeKey=key;dirty=true;
    palette=light?{bg:[.965,.97,.98,1],card:[1,1,1,1],edge:[.84,.86,.90,1],text:[.08,.10,.14,1],muted:[.35,.39,.46,1],accent:[.06,.32,.88,1],tint:[.88,.92,1,1],green:[.09,.44,.27,1]}:
      {bg:[.076,.086,.128,1],card:[.132,.15,.212,1],edge:[.293,.33,.426,1],text:[.92,.93,.95,1],muted:[.66,.69,.75,1],accent:[1,.47,.14,1],tint:[.22,.13,.085,1],green:[.36,.84,.57,1]};
    ui.graphics.backgroundColor=ui.graphics.newBrush(ui.graphics.BrushType.SOLID_COLOR,palette.bg);
  }
  function pen(g,c,w){return g.newPen(g.PenType.SOLID_COLOR,c,w||1);}
  function path(g,points,color,width){g.newPath();g.moveTo(points[0][0],points[0][1]);for(var i=1;i<points.length;i++)g.lineTo(points[i][0],points[i][1]);g.strokePath(pen(g,color,width));}
  // All rounded controls use the same unit arc. Compute it once per panel.
  var cornerArc=[];
  for(var arcIndex=0;arcIndex<=32;arcIndex++){
    var arcAngle=(arcIndex-8)*Math.PI/16;
    cornerArc.push([Math.cos(arcAngle),Math.sin(arcAngle)]);
  }
  function box(g,x,y,w,h,r,color,border){
    g.newPath();
    if(!r){g.moveTo(x,y);g.lineTo(x+w,y);g.lineTo(x+w,y+h);g.lineTo(x,y+h);}
    else for(var k=0;k<4;k++){
      var cx=k<2?x+w-r:x+r,cy=k===0||k===3?y+r:y+h-r;
      for(var i=0;i<=8;i++){
        var unit=cornerArc[k*8+i],px=cx+unit[0]*r,py=cy+unit[1]*r;
        if(k===0&&i===0)g.moveTo(px,py);else g.lineTo(px,py);
      }
    }
    g.closePath();g.fillPath(g.newBrush(g.BrushType.SOLID_COLOR,color));if(border)g.strokePath(pen(g,border,1));
  }
  function label(g,text,x,y,size,color,bold,max){
    size=size||12;
    g.drawString(emFit(g,text,size,bold,max),pen(g,color||palette.text),Math.round(x),Math.round(y),emFont(size,bold));
  }
  function icon(g,name,x,y,size,color){
    var lines=icons[name]||icons.object;
    for(var i=0;i<lines.length;i++){var p=[];for(var j=0;j<lines[i].length;j++)p.push([x+lines[i][j][0]*size/24,y+lines[i][j][1]*size/24]);path(g,p,color||palette.text,1.7);}
    if(name==='search'){g.newPath();g.ellipsePath(x+size*.12,y+size*.12,size*.57,size*.57);g.strokePath(pen(g,color||palette.text,1.7));}
  }
  function hit(id,x,y,w,h,fn,tip){hits.push({id:id,x:x,y:y,w:w,h:h,fn:fn,tip:emTips[id]||tip||''});}
  function restart(){dirty=true;previewStart=Date.now();if(previewUntil)previewUntil=previewStart+emPreviewTime();}
  function previewing(){return tab===0&&Date.now()<previewUntil;}
  function emPreviewTime(){return !countMode&&current().section===2?Math.max(3000,Math.min(1900,1000*(num(duration.text,.12,8)||.65))*2+550):3000;}
  function togglePreview(){emDemo=null;previewUntil=previewing()?0:Date.now()+emPreviewTime();previewStart=Date.now();dirty=true;}
  function setSection(st,n){st.section=n;for(var k=0;k<3;k++)st.radios[k].value=k===(n===3?0:n);st.cat.selection.text='Todas';category.selection=0;fillList(st);previewUntil=0;dirty=true;}
  function switchTab(n){tab=n;previewUntil=0;restart();layout();}
  function animateMode(n){countMode=n===2;previewUntil=0;textMode=n===1;emSyncCategories(textMode);if(current().section===3)category.selection=0;current().cat.selection.text=category.selection.text;fillList(current());restart();layout();selectionStamp=0;selection();}
  function editValue(field,title,min,max){var value=prompt(title,field.text);if(value===null)return;if(min!==undefined&&num(value,min,max)===null){say('Valor fora do intervalo.');return;}field.text=value;}
  function selection(){
    if(Date.now()-selectionStamp<500)return;selectionStamp=Date.now();
    var c=app.project.activeItem,names=[],ids=[];
    var layers=c instanceof CompItem?c.selectedLayers:[];
    for(var i=0;i<layers.length;i++){var l=layers[i];names.push(l.name);ids.push(l.id);}
    var key=JSON.stringify([c&&c.id,ids,names,tab,textMode,projectMode,emPage,emTool,countMode]);
    if(key===lastSelection)return;
    lastSelection=key;dirty=true;messageKind='hint';
    if(emPage===4&&!emTool)message='Escolha uma ferramenta.';
    else if(projectMode)message='Analise os itens antes de organizar.';
    else if((emPage===4&&emTool===1)||emTool===5)message='Selecione os quadros-chave na timeline.';
    else if(!names.length)message=(emPage===0&&(textMode||countMode))||emTool===6?'Selecione uma camada de texto.':'Selecione uma camada.';
    else{message=names.join(', ')+' · '+(names.length===1?'selecionada':'selecionadas');messageKind='success';}
  }
  function sample(frames,t){
    var left=frames[0],right=frames[frames.length-1];
    for(var i=1;i<frames.length;i++)if(t<=frames[i].t){left=frames[i-1];right=frames[i];break;}
    var u=right.t===left.t?0:(t-left.t)/(right.t-left.t),force=(num(strength.text,10,200)||100)/100;
    u=u*u*(3-2*u);
    var v={};var keys=['x','y','s','r','o'];
    for(var j=0;j<keys.length;j++){var k=keys[j],base=k==='s'||k==='o'?1:0;v[k]=base+(left[k]+(right[k]-left[k])*u-base)*force;}
    return v;
  }
  function drawCounter(g,w){
    var a=num(countStart.text,-1e9,1e9),b=num(countEnd.text,-1e9,1e9),d=num(countDuration.text,.01,86400)||2;
    var t=previewing()?Math.min(1,(Date.now()-previewStart)/1000/d):0;
    box(g,16,104,w-32,48,9,palette.tint,palette.edge);
    label(g,a===null||b===null?'—':previewing()?Math.round(a+(b-a)*t):a+' → '+b,28,117,20,palette.accent,true,w-56);
    label(g,'Número inicial',16,166,11,palette.muted);label(g,'Número final',w/2+4,166,11,palette.muted);
    label(g,'Duração em segundos',16,228,11,palette.muted);
    var cw=(w-40)/2;
    button(g,'count_layer','Início',null,16,290,cw,28,function(){countAtCursor=false;},!countAtCursor);
    button(g,'count_cursor','Na agulha',null,24+cw,290,cw,28,function(){countAtCursor=true;},countAtCursor);
    button(g,'count_fit',countToEnd?'Até o fim da camada ✓':'Usar até o fim da camada','layers',16,328,w-32,30,function(){countToEnd=!countToEnd;layout();},countToEnd);
    button(g,'preview',previewing()?'Parar prévia':'Ver prévia',null,16,368,w-32,28,togglePreview,previewing());
    label(g,'Ajuste a duração pelas chaves do efeito.',16,408,11,palette.muted,false,w-32);
    button(g,'apply_counter','Aplicar contagem','play',16,432,w-32,34,applyCounter,false,true);
  }
  function applyCounter(){
    var co=context();if(!co)return;
    var a=num(countStart.text,-1e9,1e9),b=num(countEnd.text,-1e9,1e9),d=num(countDuration.text,co.frameDuration,86400);
    if(!String(countStart.text).replace(/\s/g,'')||!String(countEnd.text).replace(/\s/g,'')||a===null||b===null||Math.floor(a)!==a||Math.floor(b)!==b||(!countToEnd&&(d===null||!String(countDuration.text).replace(/\s/g,'')))){say('Erro: use números inteiros e duração válida.');return;}
    var layers=co.selectedLayers,done=0,skips=[],firstTime=null;
    app.beginUndoGroup('EdyMotion - contagem');
    try{for(var i=0;i<layers.length;i++){
      var layer=layers[i],effect=null,source=null,previous='',previousEnabled=false;
      try{
        var group=layer.property('ADBE Text Properties');source=group&&group.property('ADBE Text Document');
        if(layer.locked||!source)throw Error('selecione texto desbloqueado');
        previous=source.expression||'';previousEnabled=source.expressionEnabled;
        var owned=previous.indexOf('// EdyMotion contador\n')===0;
        if(source.numKeys||previous&&!owned)throw Error('texto já tem animação ou expressão');
        var start=countAtCursor?co.time:Math.max(0,layer.inPoint),limit=Math.min(co.duration,layer.outPoint),end=countToEnd?limit:start+d;
        if(start<Math.max(0,layer.inPoint)||end>limit+.000001||end-start<co.frameDuration)throw Error('contagem fora dos limites da camada');
        var effects=layer.property('ADBE Effect Parade'),oldEffect=null;
        if(owned){var oldName=previous.match(/effect\(("[^"\n]+")\)/);if(oldName)oldEffect=effects.property(JSON.parse(oldName[1]));}
        effect=effects.addProperty('ADBE Slider Control');
        effect.name='EdyMotion Contador '+Date.now()+' '+i;
        var slider=effect.property(1);slider.setValueAtTime(start,a);slider.setValueAtTime(end,b);
        slider.setInterpolationTypeAtKey(1,KeyframeInterpolationType.LINEAR,KeyframeInterpolationType.LINEAR);
        slider.setInterpolationTypeAtKey(2,KeyframeInterpolationType.LINEAR,KeyframeInterpolationType.LINEAR);
        source.expression='// EdyMotion contador\nMath.round(effect('+JSON.stringify(effect.name)+')('+'"Slider"'+')).toString()';
        source.expressionEnabled=true;
        if(source.expressionError||String(source.valueAtTime(start,false).text)!==String(a)||String(source.valueAtTime(end,false).text)!==String(b))throw Error('não foi possível validar a contagem');
        if(oldEffect&&oldEffect.matchName==='ADBE Slider Control')oldEffect.remove();
        effect=null;done++;if(firstTime===null)firstTime=start;
      }catch(error){
        if(effect){try{source.expression=previous;source.expressionEnabled=previousEnabled;effect.remove();}catch(ignore){}}
        skips.push(layer.name+': '+error.message);
      }
    }}finally{app.endUndoGroup();}
    if(done){co.time=firstTime;say('Contagem aplicada em '+done+(done===1?' camada':' camadas')+(skips.length?' · '+skips.length+' ignoradas':''));}
    else say('Erro: '+(skips[0]||'selecione texto.'));
  }

  function curveDrawing(g,vals,x,y,w,h,color){
    var x1=vals[0]/100,y1=x1*vals[1],x2=1-vals[2]/100,y2=1-(1-x2)*vals[3],points=[];
    for(var i=0;i<=64;i++){var t=i/64,q=1-t;points.push([x+w*(3*q*q*t*x1+3*q*t*t*x2+t*t*t),y+h*(1-(3*q*q*t*y1+3*q*t*t*y2+t*t*t))]);}
    path(g,points,color,2);
  }
  function drawCurves(g,w){
    label(g,'Curvas de velocidade',16,64,17,palette.text,true);
    label(g,'Escolha uma curva ou edite o gráfico.',16,89,12,palette.muted);
    var cw=(w-40)/2;
    for(var i=0;i<6;i++)(function(n){var x=16+n%2*(cw+8),y=114+Math.floor(n/2)*54,c=curvePresets[n];
      box(g,x,y,cw,48,9,n===curveIndex?palette.tint:palette.card,n===curveIndex?palette.accent:palette.edge);
      curveDrawing(g,c.values,x+15,y+6,cw-30,20,palette.accent);
      emCenter(g,c.name,x,y+28,cw,17,11,palette.text,false);
      hit('curve_'+n,x,y,cw,48,function(){curveIndex=n;setCurve(c.values,c.name);},c.name);
    })(i);
    box(g,16,280,w-32,57,12,palette.card,palette.edge);
    hit('edit_curve',16,280,w-32,57,function(){editValue(fieldOutInf,'Influência de saída (0,1 a 100)',.1,100);editValue(fieldOutVel,'Velocidade de saída (0 a 10)',0,10);editValue(fieldInInf,'Influência de entrada (0,1 a 100)',.1,100);editValue(fieldInVel,'Velocidade de entrada (0 a 10)',0,10);var values=currentCurveFields(true);if(values)curveValues=values;},'Clique para editar a curva');
    curveDrawing(g,curveValues,32,287,w-64,42,palette.accent);
    button(g,'copy_curve','Copiar curva','copy',16,344,cw,32,readCurve);
    button(g,'save_curve','Salvar curva','save',24+cw,344,cw,32,function(){editValue(curveName,'Nome da curva');saveCurve();});
    button(g,'saved','Curvas salvas · '+personalCurves.length,'curve',16,383,w-32,32,function(){
      if(!personalCurves.length){say('Salve uma curva para reutilizar.');return;}
      var names=[];for(var i=0;i<personalCurves.length;i++)names.push((i+1)+' · '+personalCurves[i].name);
      var pick=prompt(names.join('\n')+'\nDigite -1, -2... para excluir.','1');if(pick===null)return;var index=Number(pick);if(index<0&&personalCurves[-index-1]){curveSelect.selection.index=-index;deleteCurve();return;}var c=personalCurves[index-1];if(c)setCurve(c.values,c.name);
    });
    button(g,'apply_curve','Aplicar curva','curve',16,425,w-32,38,applyCurve,false,true);
  }
  function drawLayout(g,w){
    label(g,'Posicionar',16,65,17,palette.text,true);
    var cw=(w-40)/2;
    button(g,'anchor_mode','Âncora','anchor',16,102,cw,32,function(){layoutMode=0;},layoutMode===0);
    button(g,'align_mode','Alinhar','layers',24+cw,102,cw,32,function(){layoutMode=1;},layoutMode===1);
    var size=Math.min(62,(w-64)/3),left=(w-size*3-16)/2;
    var points=['topLeft','top','topRight','left','center','right','bottomLeft','bottom','bottomRight'];
    for(var i=0;i<9;i++)(function(n){var x=left+n%3*(size+8),y=154+Math.floor(n/3)*(size+8);
      box(g,x,y,size,size,12,palette.card,palette.edge);
      var ax=x+size*.25+(n%3)*size*.25,ay=y+size*.25+Math.floor(n/3)*size*.25;
      path(g,[[x+size*.25,y+size*.25],[x+size*.75,y+size*.25],[x+size*.75,y+size*.75],[x+size*.25,y+size*.75],[x+size*.25,y+size*.25]],palette.muted,1);
      box(g,ax-4,ay-4,8,8,2,palette.accent);
      hit('anchor_'+n,x,y,size,size,function(){if(layoutMode===0)setAnchor(points[n]);else alignLayers('grid'+Math.floor(n/3)+(n%3));},['Superior esquerdo','Topo','Superior direito','Esquerda','Centro','Direita','Inferior esquerdo','Base','Inferior direito'][n]);
    })(i);
    label(g,layoutMode===0?'Escolha o ponto de âncora.':'Alinhe a camada na composição.',16,368,12,palette.muted);
    button(g,'controller','Criar controlador nulo','anchor',16,397,w-32,34,makeMotionController);
    label(g,'O nulo move a camada animada.',16,442,11,palette.muted,false,w-32);
  }
  function drawLayers(g,w){
    if(projectMode){drawProject(g,w);return;}
    label(g,'Camadas',16,64,17,palette.text,true);
    label(g,'Ordem das camadas',16,97,12,palette.text,true);
    var cw=(w-40)/2;
    for(var n=0;n<2;n++)(function(k){var x=16+k*(cw+8);
      box(g,x,119,cw,74,12,direction.selection.index===k?palette.tint:palette.card,direction.selection.index===k?palette.accent:palette.edge);
      for(var i=0;i<3;i++)box(g,x+16+(k?2-i:i)*14,130+i*12,cw-65,8,3,palette.accent);
      emCenter(g,k?'De baixo para cima':'De cima para baixo',x,168,cw,18,11,palette.text,false);
      hit('direction_'+k,x,119,cw,74,function(){direction.selection.index=k;});
    })(n);
    button(g,'interval','Intervalo · '+step.text+' s',null,16,202,w-32,32,function(){editValue(step,'Intervalo entre camadas (segundos)',0,20);});
    button(g,'stagger','Escalonar seleção','stairs',16,242,w-32,36,stagger,false,true);
    label(g,'Ferramentas de produção',16,292,13,palette.text,true);
    button(g,'rename','Renomear com prefixo','text',16,316,w-32,32,function(){editValue(prefix,'Prefixo das camadas');rename();});
    button(g,'duplicate','Duplicar composição','copy',16,354,w-32,32,duplicateComposition);
    button(g,'null','Criar controlador nulo','anchor',16,392,w-32,32,makeMotionController);
    button(g,'project','Organizar projeto','layers',16,430,w-32,32,function(){projectMode=true;projectPlan=null;layout();});
  }
  function projectCategory(item){
    if(item instanceof CompItem)return 0;
    if(!(item instanceof FootageItem))return 5;
    var source=item.mainSource;
    if(source&&String(source)==='[object SolidSource]')return 4;
    if(source&&source.isStill)return 1;
    if(item.hasVideo)return 2;
    if(item.hasAudio)return 3;
    return 5;
  }
  function scanProject(){
    var plan={items:[],counts:[0,0,0,0,0,0]},project=app.project;
    for(var i=1;i<=project.numItems;i++){
      var item=project.item(i);if(item instanceof FolderItem)continue;
      if(organizeRootOnly&&item.parentFolder.id!==project.rootFolder.id)continue;
      var kind=projectCategory(item);plan.items.push({item:item,kind:kind});plan.counts[kind]++;
    }
    return plan;
  }
  function projectFolder(name,parent,created){
    for(var i=1;i<=app.project.numItems;i++){
      var f=app.project.item(i);if(f instanceof FolderItem&&f.name===name&&f.parentFolder.id===parent.id)return f;
    }
    var folder=app.project.items.addFolder(name);created.push(folder);folder.parentFolder=parent;return folder;
  }
  function organizeProject(){
    var plan=scanProject(),created=[],moved=[],folders=[],done=0;
    if(!plan.items.length){projectPlan=plan;say('Nenhum item para organizar neste escopo.');return;}
    app.beginUndoGroup('EdyMotion - organizar projeto');
    try{
      var root=projectFolder('EdyMotion - Projeto',app.project.rootFolder,created);
      for(var k=0;k<projectKinds.length;k++)if(plan.counts[k])folders[k]=projectFolder('0'+(k+1)+' - '+projectKinds[k],root,created);
      for(var i=0;i<plan.items.length;i++){
        var entry=plan.items[i],previous=entry.item.parentFolder;
        if(previous.id===folders[entry.kind].id)continue;
        moved.push({item:entry.item,parent:previous});entry.item.parentFolder=folders[entry.kind];done++;
      }
      projectPlan=scanProject();say(done?done+' itens organizados · Ctrl+Z desfaz':'Projeto já organizado.');
    }catch(error){
      var rollbackError=false;
      for(var j=moved.length-1;j>=0;j--)try{moved[j].item.parentFolder=moved[j].parent;}catch(ignore){rollbackError=true;}
      for(var n=created.length-1;n>=0;n--)try{if(!created[n].numItems)created[n].remove();}catch(ignore){rollbackError=true;}
      projectPlan=null;say('Falha: '+error.message+(rollbackError?' · use Ctrl+Z para reverter.':''));
    }finally{app.endUndoGroup();}
  }
  function drawProject(g,w){
    button(g,'project_back','Camadas','left',16,70,w-32,28,function(){projectMode=false;layout();});
    label(g,'Organizar projeto',16,112,18,palette.text,true);
    var cw=(w-40)/2;
    button(g,'scope_all','Todo o projeto',null,16,146,cw,30,function(){organizeRootOnly=false;projectPlan=null;dirty=true;},!organizeRootOnly);
    button(g,'scope_root','Só na raiz',null,24+cw,146,cw,30,function(){organizeRootOnly=true;projectPlan=null;dirty=true;},organizeRootOnly);
    for(var i=0;i<projectKinds.length;i++){
      var y=192+i*28;label(g,projectKinds[i],24,y,12,palette.text);
      label(g,projectPlan?projectPlan.counts[i]:'—',w-55,y,12,palette.accent,true,40);
    }
    label(g,'Destino: EdyMotion - Projeto',16,368,11,palette.muted,false,w-32);
    label(g,'Move itens no painel, sem mover arquivos.',16,387,10,palette.muted,false,w-32);
    button(g,'project_scan','Analisar',null,16,418,cw,34,function(){projectPlan=scanProject();dirty=true;});
    button(g,'project_apply','Organizar','layers',24+cw,418,cw,34,organizeProject,false,true);
  }
  var draw;
  function layout(){
    dirty=true;
    var w=Math.max(280,(ui.size.width||320)-12),h=Math.max(560,(ui.size.height||600)-12);
    canvas.bounds=[0,0,w,h];
    search.visible=duration.visible=strength.visible=category.visible=tab===0&&!countMode;
    countStart.visible=countEnd.visible=countDuration.visible=tab===0&&countMode;
    countStart.bounds=[16,186,w/2-4,216];countEnd.bounds=[w/2+4,186,w-16,216];
    countDuration.bounds=[16,248,w-16,278];
    countDuration.enabled=!countToEnd;category.enabled=current().section!==3;
    emSearchX=emFields(w);
    duration.bounds=[16,topFields(),w/2-4,topFields()+31];
    strength.bounds=[w/2+4,topFields(),w-16,topFields()+31];
  }
  function topFields(){return 363+emBrowseSize().shift;}
  category.onChange=function(){if(!category.selection)return;current().cat.selection.text=category.selection.text;fillList(current());restart();};
  search.onChanging=function(){fillList(current());restart();};
  search.onChange=search.onChanging;duration.onChange=strength.onChange=restart;
  countStart.onChange=countEnd.onChange=countDuration.onChange=restart;
  var oldPresets=[];
  function F(t,x,y,s,r,o){return {t:t,x:x||0,y:y||0,s:(s===undefined?1:s),r:r||0,o:(o===undefined?1:o)};}
  function addPreset(group,name,desc,frames){
    oldPresets.push({group:group,name:name,desc:desc,frames:frames});
  }
  // Coordenadas de posicao sao multiplos da distancia em pixels.
  // Escala e opacidade sao multiplicadores dos valores originais da camada.
  // Ordem 1: chegada / 2: saida; posicoes e animacoes sem recursos proprietarios.
  addPreset(1,'Subir suave','Entra de baixo com transparencia', [F(0,0,1,1,0,0),F(1,0,0)]);
  addPreset(1,'Descer suave','Entra de cima com transparencia', [F(0,0,-1,1,0,0),F(1,0,0)]);
  addPreset(1,'Esquerda suave','Desliza da esquerda',[F(0,-1,0,1,0,0),F(1,0,0)]);
  addPreset(1,'Direita suave','Desliza da direita',[F(0,1,0,1,0,0),F(1,0,0)]);
  addPreset(1,'Zoom delicado','Cresce e ganha opacidade',[F(0,0,0,.72,0,0),F(1,0,0)]);
  addPreset(1,'Diagonal veloz','Desliza em diagonal',[F(0,-.8,.8,1,0,0),F(.72,.08,-.07),F(1,0,0)]);

  addPreset(2,'Sair por cima','Desaparece subindo',[F(0,0,0),F(1,0,-1,1,0,0)]);
  addPreset(2,'Sair por baixo','Desaparece descendo',[F(0,0,0),F(1,0,1,1,0,0)]);
  addPreset(2,'Sair esquerda','Desliza para esquerda',[F(0,0,0),F(1,-1,0,1,0,0)]);
  addPreset(2,'Sair direita','Desliza para direita',[F(0,0,0),F(1,1,0,1,0,0)]);
  addPreset(2,'Zoom distante','Afasta e desaparece',[F(0,0,0),F(1,0,0,.45,0,0)]);
  addPreset(2,'Sumir ampliando','Aumenta e perde opacidade',[F(0,0,0),F(1,0,0,1.45,0,0)]);

  addPreset(3,'Pop classico','Aumenta com ultrapassagem suave',[F(0,0,0,.20,0,0),F(.56,0,0,1.17),F(.80,0,0,.96),F(1,0,0)]);
  addPreset(3,'Pop instantaneo','Entrada rapida com impacto',[F(0,0,0,.3,0,0),F(.72,0,0,1.09),F(1,0,0)]);
  addPreset(3,'Pop duplo','Dois ressaltos de escala',[F(0,0,0,.15,0,0),F(.38,0,0,1.23),F(.58,0,0,.88),F(.80,0,0,1.08),F(1,0,0)]);
  addPreset(3,'Pop elasticidade','Escala com tres amortecimentos',[F(0,0,0,.2,0,0),F(.40,0,0,1.28),F(.66,0,0,.89),F(.84,0,0,1.07),F(1,0,0)]);
  addPreset(3,'Pop lateral','Surge deslizando com aumento',[F(0,-.5,0,.45,0,0),F(.65,.07,0,1.13),F(1,0,0)]);
  addPreset(3,'Pop giratorio','Aparece com pequena rotacao',[F(0,0,0,.25,-35,0),F(.60,0,0,1.13,8),F(1,0,0)]);

  addPreset(4,'Pop encolher','Encolhe ate desaparecer',[F(0,0,0),F(.35,0,0,1.10),F(1,0,0,.12,0,0)]);
  addPreset(4,'Pop explodir','Amplia e desaparece',[F(0,0,0),F(.38,0,0,.93),F(1,0,0,1.72,0,0)]);
  addPreset(4,'Pop inverso','Diminui, cresce e some',[F(0,0,0),F(.42,0,0,.78),F(.7,0,0,1.16),F(1,0,0,0,0,0)]);
  addPreset(4,'Pop giratorio','Sai com pequena torcao',[F(0,0,0),F(.35,0,0,1.10,8),F(1,0,0,.1,65,0)]);
  addPreset(4,'Pop lateral','Desliza para fora encolhendo',[F(0,0,0),F(.4,.1,0,1.06),F(1,1,0,.28,0,0)]);
  addPreset(4,'Pop vibrante','Dois ressaltos antes da saida',[F(0,0,0),F(.24,0,0,1.14),F(.46,0,0,.91),F(.65,0,0,1.05),F(1,0,0,.1,0,0)]);

  addPreset(5,'Giro positivo 90','Giro de 90 graus ate repouso',[F(0,0,0,.70,90,0),F(.74,0,0,1.07,-5),F(1,0,0)]);
  addPreset(5,'Giro negativo 90','Giro negativo de 90 graus',[F(0,0,0,.70,-90,0),F(.74,0,0,1.07,5),F(1,0,0)]);
  addPreset(5,'Meia-volta','Gira 180 graus ao surgir',[F(0,0,0,.55,180,0),F(.78,0,0,1.05,-6),F(1,0,0)]);
  addPreset(5,'Torcao curta','Pequena rotacao com escala',[F(0,0,0,.65,-25,0),F(.60,0,0,1.11,8),F(1,0,0)]);
  addPreset(5,'Espiral curta','Entra de lado girando',[F(0,-.65,.4,.35,160,0),F(.7,.07,-.05,1.08,-8),F(1,0,0)]);
  addPreset(5,'Giro elastico','Giro com tres amortecimentos',[F(0,0,0,.55,-95,0),F(.48,0,0,1.10,17),F(.72,0,0,.97,-8),F(1,0,0)]);

  addPreset(6,'Giro positivo 90','Gira para fora em 90 graus',[F(0,0,0),F(.25,0,0,1.04,-6),F(1,0,0,.50,90,0)]);
  addPreset(6,'Giro negativo 90','Gira para fora em -90 graus',[F(0,0,0),F(.25,0,0,1.04,6),F(1,0,0,.50,-90,0)]);
  addPreset(6,'Meia-volta','Sai com giro de 180 graus',[F(0,0,0),F(1,0,0,.4,180,0)]);
  addPreset(6,'Torcao curta','Torcao pequena e desaparecimento',[F(0,0,0),F(.45,0,0,1.10,14),F(1,0,0,.3,-45,0)]);
  addPreset(6,'Espiral curta','Deslocamento diagonal com giro',[F(0,0,0),F(.30,0,0,1.09,10),F(1,.8,-.7,.25,150,0)]);
  addPreset(6,'Giro elastico','Oscilacao antes de girar e sair',[F(0,0,0),F(.23,0,0,1.06,-16),F(.47,0,0,.96,12),F(1,0,0,.45,-110,0)]);

  addPreset(7,'Quicar de baixo','Entrada com ressalto vertical',[F(0,0,1,1,0,0),F(.50,0,-.18),F(.72,0,.10),F(.88,0,-.04),F(1,0,0)]);
  addPreset(7,'Quicar de cima','Entrada caindo e ressaltando',[F(0,0,-1,1,0,0),F(.50,0,.18),F(.72,0,-.10),F(.88,0,.04),F(1,0,0)]);
  addPreset(7,'Quicar esquerda','Entrada lateral com oscilacao',[F(0,-1,0,1,0,0),F(.50,.18,0),F(.72,-.10,0),F(.88,.04,0),F(1,0,0)]);
  addPreset(7,'Quicar direita','Entrada lateral com oscilacao',[F(0,1,0,1,0,0),F(.50,-.18,0),F(.72,.10,0),F(.88,-.04,0),F(1,0,0)]);
  addPreset(7,'Quicar escala','Escala elastica de entrada',[F(0,0,0,.30,0,0),F(.44,0,0,1.25),F(.67,0,0,.87),F(.86,0,0,1.07),F(1,0,0)]);
  addPreset(7,'Quicar diagonal','Entrada diagonal com ressaltos',[F(0,-.8,.75,1,0,0),F(.50,.18,-.12),F(.72,-.08,.06),F(1,0,0)]);

  addPreset(8,'Quicar para baixo','Sai quicando para baixo',[F(0,0,0),F(.25,0,-.11),F(.48,0,.12),F(1,0,1,1,0,0)]);
  addPreset(8,'Quicar para cima','Sai quicando para cima',[F(0,0,0),F(.25,0,.11),F(.48,0,-.12),F(1,0,-1,1,0,0)]);
  addPreset(8,'Quicar esquerda','Oscila e sai pela esquerda',[F(0,0,0),F(.25,.11,0),F(.48,-.12,0),F(1,-1,0,1,0,0)]);
  addPreset(8,'Quicar direita','Oscila e sai pela direita',[F(0,0,0),F(.25,-.11,0),F(.48,.12,0),F(1,1,0,1,0,0)]);
  addPreset(8,'Quicar escala','Sai com ressaltos de escala',[F(0,0,0),F(.22,0,0,1.14),F(.42,0,0,.90),F(.64,0,0,1.07),F(1,0,0,.12,0,0)]);
  addPreset(8,'Quicar diagonal','Oscila e sai em diagonal',[F(0,0,0),F(.22,.08,-.10),F(.45,-.10,.07),F(1,.9,.85,1,0,0)]);


  var mkPresets=[];
  function addPair(category,name,indexIn,indexOut,aliases){
    mkPresets.push({category:category,name:name,kind:'dual',enter:indexIn<0?[]:oldPresets[indexIn].frames,
      exit:indexOut<0?[]:oldPresets[indexOut].frames,desc:indexIn<0?'Aparece ou desaparece suavemente':oldPresets[indexIn].desc,exitDesc:indexOut<0?'':oldPresets[indexOut].desc,aliases:aliases||''});
  }
  addPair('Esmaecer','Esmaecer',-1,-1,'fade fadein fadeout fade in fade out sumir aparecer transparencia opacidade desvanecer');
  // Corrige o par sem indices: opacidade pura em 0/100 e 100/0.
  mkPresets[0].enter=[F(0,0,0,1,0,0),F(1,0,0,1,0,1)];
  mkPresets[0].exit=[F(0,0,0,1,0,1),F(1,0,0,1,0,0)];
  var moves=['Subir','Descer','Deslizar esquerda','Deslizar direita','Zoom','Diagonal'];
  var pops=['Classico','Rapido','Duplo','Elastico','Lateral','Giratorio'];
  var twists=['Giro +90','Giro -90','Meia-volta','Torcao curta','Espiral','Giro elastico'];
  var bounces=['Baixo','Cima','Esquerda','Direita','Escala','Diagonal'];
  for(var k=0;k<6;k++){
    if(k===0||k>=4){addPair('Movimento',k===0?'Deslizar':moves[k],k,6+k,'slide deslizar subir descer esquerda direita entrada saida mover '+moves[k]);if(k===0)mkPresets[mkPresets.length-1].directional=true;}
    addPair('Pop-up',pops[k],12+k,18+k,'popup pop zoom crescimento escala '+pops[k]);
    addPair('Torcao',twists[k],24+k,30+k,'twister twist spin rotacao girar torcer '+twists[k]);
    if(k===0||k>=4){addPair('Bounce',k===0?'Quicar':bounces[k],36+k,42+k,'bounce quicar subir descer esquerda direita elasticidade salto pular '+bounces[k]);if(k===0){mkPresets[mkPresets.length-1].directional=true;mkPresets[mkPresets.length-1].exit=oldPresets[43].frames;}}
  }
  function addHighlight(name,frames,desc,aliases){mkPresets.push({category:'Destaques',name:name,kind:'highlight',frames:frames,desc:desc,aliases:aliases||''});}
  // Cada destaque retorna a posicao, escala, rotacao e opacidade de origem.
  addHighlight('Show Up',[F(0,0,0),F(.20,0,-.12,1.18,-3),F(.43,.06,0,1.11,3),F(.68,-.025,0,1.04,-1),F(1,0,0)],'Zoom e movimento, depois volta ao normal','to aqui olha chamar atencao look showup destaque zoom');
  addHighlight('Pulso',[F(0,0,0),F(.40,0,0,1.20),F(1,0,0)],'Aumenta e retorna ao tamanho','pulse respirar zoom destaque');
  addHighlight('Sacudir',[F(0,0,0),F(.18,-.17,0),F(.36,.16,0),F(.54,-.09,0),F(.72,.05,0),F(1,0,0)],'Vibracao lateral e retorno','shake tremer vibrar mexer atencao');
  addHighlight('Balancar',[F(0,0,0),F(.25,0,0,1,-11),F(.50,0,0,1,9),F(.76,0,0,1,-4),F(1,0,0)],'Oscila em rotacao e retorna','wiggle swing rotacao oscillacao');
  addHighlight('Enfatizar',[F(0,0,0),F(.20,0,-.08,1.12),F(.43,0,0,.94),F(.68,0,0,1.07),F(1,0,0)],'Salta e estabiliza','emphasis enfatizar aviso impacto alerta');
  addHighlight('Respirar',[F(0,0,0),F(.33,0,0,1.05),F(.66,0,0,1.10),F(1,0,0)],'Aumenta sutilmente e retorna','breath respirar pulsar suave');
  function norm(s){return String(s||'').toLowerCase().replace(/[áàâãä]/g,'a').replace(/[éèêë]/g,'e').replace(/[íìîï]/g,'i').replace(/[óòôõö]/g,'o').replace(/[úùûü]/g,'u').replace(/ç/g,'c').replace(/[^a-z0-9]+/g,' ').replace(/^ +| +$/g,'');}
  function editDistance(a,b){var m=a.length,n=b.length,d=[],i,j;if(!m)return n;if(!n)return m;
    for(i=0;i<=m;i++){d[i]=[];d[i][0]=i;}for(j=0;j<=n;j++)d[0][j]=j;
    for(i=1;i<=m;i++)for(j=1;j<=n;j++){var cost=a.charAt(i-1)===b.charAt(j-1)?0:1;
      d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+cost);
      if(i>1&&j>1&&a.charAt(i-1)===b.charAt(j-2)&&a.charAt(i-2)===b.charAt(j-1))d[i][j]=Math.min(d[i][j],d[i-2][j-2]+cost);
    }return d[m][n];}
  function matchTerm(term,p){var words=p.searchWords,full=words.join(' ');
    if(full.indexOf(term)>=0)return 0;
    var best=99,lim=term.length<=3?1:term.length<=6?2:3;
    for(var i=0;i<words.length;i++)if(words[i]&&Math.abs(term.length-words[i].length)<=lim){var distance=editDistance(term,words[i]);if(distance<=lim&&distance<best)best=distance;}
    return best;
  }
  function score(q,p){var words=norm(q).split(' '),total=0;
    for(var i=0;i<words.length;i++)if(words[i]){var m=matchTerm(words[i],p);if(m===99)return 99;total+=m;}
    return total;
  }
  function resolveDirection(p,st){
    if(!p||!p.directional)return p;
    var q={};for(var key in p)q[key]=p[key];
    function turn(frames){var result=[];for(var i=0;i<frames.length;i++){var f=frames[i],d=st.directionIndex||0;result.push(F(f.t,d===2?f.y:d===3?-f.y:0,d===0?f.y:d===1?-f.y:0,f.s,f.r,f.o));}return result;}
    q.enter=turn(p.enter);q.exit=turn(p.exit);return q;
  }
  function chosen(st){var i=st.selected;return i>=0&&i<st.visible.length?resolveDirection(emCatalog[st.visible[i]],st):null;}
  function fillList(st){emDemo=null;previewUntil=0;var type=st.cat.selection?st.cat.selection.text:'Todas',terms=st.search.text,items=[];
    if(type==='Torção')type='Torcao';if(type==='Quique')type='Bounce';
    for(var i=0;i<emCatalog.length;i++){var p=emCatalog[i];if(p.style&&!st.text)continue;
      if((st.section===3)!==(p.kind==='highlight'))continue;if(type!=='Todas'&&type!==p.category)continue;
      var s=terms?score(terms,p):0;if(s<99)items.push({idx:i,score:s,rank:terms&&norm(terms)===norm(emPresetName(p))?-200:type==='Todas'&&!terms?p.browseOrder:i});}
    items.sort(function(a,b){return a.score-b.score||a.rank-b.rank||a.idx-b.idx;});
    st.visible=[];st.offset=0;st.selected=0;
    for(var j=0;j<items.length;j++){st.visible.push(items[j].idx);}
    refreshTiles(st);
  }
  function refreshTiles(st){st.selected=Math.max(0,Math.min(st.selected,st.visible.length-1));}
  function describe(st){}
  function chosenMode(st){for(var i=0;i<st.radios.length;i++)if(st.radios[i].value)return i;return 0;}
  function within(p,beg,end,eps){if(!p||typeof p.setValueAtTime!=='function')return 'Propriedade nao animavel';
    try{if(p.expressionEnabled)return 'Expressao ativa';if(p.dimensionsSeparated)return 'Posicao separada';
      for(var k=1;k<=p.numKeys;k++){var kt=p.keyTime(k);if(kt>=beg-eps&&kt<=end+eps)return 'Ja existe quadro-chave no intervalo';}
    }catch(e){return 'Nao foi possivel verificar quadros-chave';}
    return '';
  }
  function channelsOf(frames){var found=[];for(var i=0;i<frames.length;i++){var f=frames[i];
    if((f.x||f.y)&&found.indexOf('position')<0)found.push('position');
    if(f.s!==1&&found.indexOf('scale')<0)found.push('scale');
    if(f.r&&found.indexOf('rotation')<0)found.push('rotation');
    if(f.o!==1&&found.indexOf('opacity')<0)found.push('opacity');
  }return found;}
  function animationSegments(layer,p,mode,co,dur){
    if(p.kind==='highlight')return [{begin:co.time,frames:p.frames,dir:'hl'}];
    var segments=[];
    if(mode!==1)segments.push({begin:Math.max(0,layer.inPoint),frames:p.enter,dir:'in'});
    if(mode!==0)segments.push({begin:Math.min(co.duration,layer.outPoint)-dur,frames:p.exit,dir:'out'});
    return segments;
  }
  function previewAt(co,begin){
    // Scrub only after applying, outside the animation undo group.
    if(begin!==null)co.time=begin;
  }
  function plans(layer,p,mode,co,dur){var out=[],eps=(co.frameDuration||1/30)*.2;
    if(layer.locked)return {error:'Camada bloqueada'};
    if(layer.threeDLayer)return {error:'Suporte apenas 2D'};
    var seq=animationSegments(layer,p,mode,co,dur);
    if(seq.length===2&&seq[0].begin+dur>=seq[1].begin-eps)return {error:'Entrada e saida se sobrepoem; reduza a duracao'};
    for(var s=0;s<seq.length;s++){
      var q=seq[s],end=q.begin+dur,cs=channelsOf(q.frames),props={},baseline={};
      if(q.begin<layer.inPoint-eps||end>layer.outPoint+eps||q.begin<0||end>co.duration+eps)return {error:'Intervalo fora da camada'};
      if(!cs.length)return {error:'Preset sem canais validos'};
      for(var j=0;j<cs.length;j++){
        var name=cs[j],prop=layer.transform?layer.transform[name]:null,err=within(prop,q.begin,end,eps);
        if(err)return {error:name+': '+err};
        var b=propAt(prop,q.begin);
        if((name==='position'||name==='scale')&&(!b||b.length<2))return {error:'Vetores invalidos: '+name};
        if((name==='rotation'||name==='opacity')&&typeof b!=='number')return {error:'Valor invalido: '+name};
        props[name]=prop;baseline[name]=b;
      }
      out.push({begin:q.begin,dur:dur,frames:q.frames,channels:cs,props:props,baseline:baseline});
    }
    return {jobs:out};
  }
  function writeFrames(j,force,co){var dist=Math.min(co.width,co.height)*.35,fr=j.frames;
    for(var k=0;k<j.channels.length;k++){
      var ch=j.channels[k],p=j.props[ch],base=j.baseline[ch],ts=[];
      for(var i=0;i<fr.length;i++){
        var f=fr[i],at=j.begin+f.t*j.dur,v;
        if(ch==='position')v=[base[0]+f.x*dist*force,base[1]+f.y*dist*force];
        else if(ch==='scale')v=[base[0]*(1+(f.s-1)*force),base[1]*(1+(f.s-1)*force)];
        else if(ch==='rotation')v=base+f.r*force;
        else v=Math.max(0,Math.min(100,base*(1+(f.o-1)*force)));
        if((ch==='position'||ch==='scale')&&base.length>2)v.push(base[2]);
        p.setValueAtTime(at,v);ts.push(at);
      }
      soften(p,ts);
    }
  }
  function soften(p,times){if(typeof KeyframeEase==='undefined'||typeof KeyframeInterpolationType==='undefined')return;
    for(var i=0;i<times.length;i++)try{var k=p.nearestKeyIndex(times[i]);if(Math.abs(p.keyTime(k)-times[i])>.0001)continue;
      var a=p.keyInTemporalEase(k),b=p.keyOutTemporalEase(k);if(!a||!b)continue;
      var x=[],y=[];for(var j=0;j<a.length;j++)x.push(new KeyframeEase(0,38));for(var l=0;l<b.length;l++)y.push(new KeyframeEase(0,38));
      p.setInterpolationTypeAtKey(k,KeyframeInterpolationType.BEZIER,KeyframeInterpolationType.BEZIER);p.setTemporalEaseAtKey(k,x,y);
    }catch(e){}
  }
  function applyObjects(st,p,dur,force){var co=context();if(!co)return;
    var done=0,first=null,skips=[],items=co.selectedLayers,mode=chosenMode(st),queue=[];
    for(var i=0;i<items.length;i++){
      var plan=plans(items[i],p,mode,co,dur);
      if(plan.error){skips.push(items[i].name+': '+plan.error);continue;}
      try{
        var before=[],seen={};
        for(var j=0;j<plan.jobs.length;j++)for(var c=0;c<plan.jobs[j].channels.length;c++){
          var channel=plan.jobs[j].channels[c];if(seen[channel])continue;seen[channel]=true;
          var prop=plan.jobs[j].props[channel];before.push({prop:prop,snapshot:emSnapshotProperty(prop)});
        }
        queue.push({layer:items[i],jobs:plan.jobs,before:before});
      }catch(snapshotError){skips.push(items[i].name+': '+snapshotError.message);}
    }
    if(!queue.length){say('Nao aplicado: '+(skips.length?skips[0]:'Nenhuma camada valida'));return;}
    app.beginUndoGroup('EdyMotion - '+p.name);
    try{for(var a=0;a<queue.length;a++){
      var entry=queue[a];
      try{
        for(var k=0;k<entry.jobs.length;k++)writeFrames(entry.jobs[k],force,co);
        if(typeof emRecordObject==='function')emRecordObject(entry.layer,p,st,entry.jobs,entry.before);
        done++;if(first===null||entry.jobs[0].begin<first)first=entry.jobs[0].begin;
      }catch(ex){
        var rollbackErrors=[];
        for(var r=entry.before.length-1;r>=0;r--)try{emRestoreProperty(entry.before[r].prop,entry.before[r].snapshot);}catch(restoreError){rollbackErrors.push(restoreError.message);}
        skips.push(entry.layer.name+': '+ex.message+(rollbackErrors.length?' · restauração incompleta, use Ctrl+Z: '+rollbackErrors.join('; '):' · alterações revertidas'));
      }
    }}finally{app.endUndoGroup();}
    previewAt(co,first);
    if(done)appliedFeedback(st,done,skips.length);else say('Falha ao aplicar: '+(skips[0]||'nenhuma camada compatível'));
    if(skips.length)canvas.helpTip=skips.join('\n');
  }
  function textGroup(layer){try{var t=layer.property('ADBE Text Properties');if(!t)return null;return t.property('ADBE Text Animators');}catch(e){return null;}}
  function findP(x,keys){for(var i=0;i<keys.length;i++){try{var p=x.property(keys[i]);if(p)return p;}catch(e){}}
    return null;}
  function textValue(channel,f,force){
    var scale=100*(1+(f.s-1)*force);
    if(channel==='position')return [f.x*55*force,f.y*55*force,0];
    if(channel==='scale')return [scale,scale,100];
    if(channel==='rotation')return f.r*force;
    return Math.max(0,Math.min(100,100*(1+(f.o-1)*force)));
  }
  function setTextEffect(animator,frames,force,begin,dur,isHighlight){
    var matches={position:'ADBE Text Position 3D',scale:'ADBE Text Scale 3D',rotation:'ADBE Text Rotation',opacity:'ADBE Text Opacity'};
    var channels=channelsOf(frames);
    for(var i=0;i<channels.length;i++){
      var channel=channels[i],prop=animator.property('ADBE Text Animator Properties').addProperty(matches[channel]),times=[];
      if(!prop)throw new Error('Animador nao aceita '+channel);
      for(var j=0;j<frames.length;j++){
        var at=begin+frames[j].t*dur;prop.setValueAtTime(at,textValue(channel,frames[j],force));times.push(at);
      }
      soften(prop,times);
    }
    // Fixed full range: property keyframes carry the complete motion, including overshoot.
    // The neutral first/last values of exit/entry avoid affecting the opposite segment.
    var selectors=findP(animator,['ADBE Text Selectors']);
    if(!selectors)throw new Error('Seletores de texto indisponiveis');
    var selector=findP(selectors,[1]);if(!selector)selector=selectors.addProperty('ADBE Text Selector');
    var start=findP(selector,['ADBE Text Percent Start','start']),end=findP(selector,['ADBE Text Percent End','end']);
    if(!start||!end)throw new Error('Faixa de texto indisponivel');
    start.setValue(0);end.setValue(100);
  }
  function emTextNamePrefix(p,dir){return 'EM '+p.name+' '+dir+' #';}
  function applyText(st,p,dur,force){var co=context();if(!co)return;
    var selected=co.selectedLayers,mode=chosenMode(st),good=0,first=null,skips=[],queue=[];
    for(var i=0;i<selected.length;i++){
      var layer=selected[i],g=textGroup(layer),segments=[];
      if(layer.locked||!g){skips.push(layer.name+': selecione uma camada de texto desbloqueada');continue;}
      segments=animationSegments(layer,p,mode,co,dur);
      var bad='';for(var j=0;j<segments.length;j++){
        var begin=segments[j].begin;
        if(begin<Math.max(0,layer.inPoint)||begin+dur>Math.min(co.duration,layer.outPoint)+.0001)bad='Duracao fora do intervalo da camada';
        for(var ai=1;ai<=g.numProperties;ai++)if(g.property(ai).name.indexOf(emTextNamePrefix(p,segments[j].dir))===0)bad='Preset já aplicado: remova na aba Editar antes de reaplicar';
      }
      if(segments.length===2&&segments[0].begin+dur>=segments[1].begin-0.001)bad='Entrada/saida se sobrepoem';
      if(bad)skips.push(layer.name+': '+bad);else queue.push({layer:layer,g:g,segments:segments});
    }
    if(!queue.length){say('Texto nao animado: '+(skips[0]||'sem camadas'));return;}
    app.beginUndoGroup('EdyMotion - texto - '+p.name);
    try{for(var k=0;k<queue.length;k++){
      var q=queue[k],created=[];
      try{
        for(var z=0;z<q.segments.length;z++){
          var segment=q.segments[z],anim=q.g.addProperty('ADBE Text Animator');
          if(!anim)throw new Error('Criacao do animador falhou');created.push(anim);
          anim.name=emTextNamePrefix(p,segment.dir)+Date.now()+'-'+k+'-'+z;
          var frames=segment.dir==='hl'?p.frames:segment.dir==='in'?p.enter:p.exit;
          setTextEffect(anim,frames,force,segment.begin,dur,segment.dir==='hl');
        }
        if(typeof emRecordText==='function')emRecordText(q.layer,p,st,created,q.segments,dur,force);
        good++;if(first===null||q.segments[0].begin<first)first=q.segments[0].begin;
      }catch(err){
        var rollbackFailed=false;
        for(var a=created.length-1;a>=0;a--)try{created[a].remove();}catch(ignore){rollbackFailed=true;}
        skips.push(q.layer.name+': '+err.message+(rollbackFailed?' · restauração incompleta, use Ctrl+Z':''));
      }
    }}finally{app.endUndoGroup();}
    previewAt(co,first);
    if(good)appliedFeedback(st,good,skips.length);else say('Falha ao aplicar: '+(skips[0]||'nenhum texto compatível'));
    if(skips.length)canvas.helpTip=skips.join('\n');
  }
  function applySelected(st){var p=chosen(st);if(!p){say('Escolha um preset na lista');return;}
    var dur=num(st.dur.text,.12,8),force=num(st.strength.text,10,200);
    if(dur===null||force===null){say('Duracao 0,12 a 8s; forca 10 a 200%');return;}
    if(p.style){
      if(!st.text){say('Selecione uma camada de texto.');return;}
      var result=emTextSequence({preset:p.style.preset,unit:p.style.unit,mode:['in','out','both'][chosenMode(st)],duration:dur,force:force/100});
      if(result)say(emPresetName(p)+' em '+result.count+(result.count===1?' texto.':' textos.')+' Remova em Mais › Texto em série.');
      return result;
    }
    if(st.text)applyText(st,p,dur,force/100);else applyObjects(st,p,dur,force/100);
  }
  function setAnchor(point){var co=context();if(!co)return;try{var r=app.run('layer.quickSetAnchor',{point:point});say('Ancora ajustada.');}catch(e){say('Falha ao ajustar ancora: '+e.message);}}
  function alignLayers(which){var co=context();if(!co)return;
    var isGrid=which.indexOf('grid')===0,x=isGrid?Number(which.charAt(4)):1,y=isGrid?Number(which.charAt(5)):1;
    // Compensa pelas bordas da camada no tempo atual, sem mexer nos keyframes.
    var done=0,skip=[];app.beginUndoGroup('EdyMotion - alinhar camadas');try{
      for(var i=0;i<co.selectedLayers.length;i++)try{
        var la=co.selectedLayers[i],po=la.transform.position;
        if(la.locked||la.parent||la.threeDLayer||po.numKeys>0||po.expressionEnabled||po.dimensionsSeparated){skip.push(la.name);continue;}
        var rect=la.sourceRectAtTime(co.time,false),sc=la.transform.scale.value,anc=la.transform.anchorPoint.value;
        var left=rect.left*sc[0]/100,top=rect.top*sc[1]/100,w=rect.width*sc[0]/100,h=rect.height*sc[1]/100;
        // Visual layer origin is position - anchor + rect offset (adjusted by scale).
        var ax=(anc[0]||0)*sc[0]/100,ay=(anc[1]||0)*sc[1]/100;
        var desiredX=x===0?0:x===1?co.width/2:co.width;
        var desiredY=y===0?0:y===1?co.height/2:co.height;
        po.setValue([desiredX+ax-left-(x===0?0:x===1?w/2:w),desiredY+ay-top-(y===0?0:y===1?h/2:h)]);done++;
      }catch(e){skip.push(la.name+': '+e.message);}
    }finally{app.endUndoGroup();}
    say('Alinhadas: '+done+' / '+co.selectedLayers.length+(skip.length?' | ignoradas: '+skip.length:''));
  }
  function duplicateComposition(){
    var comp=app.project.activeItem;
    if(!(comp instanceof CompItem)){say('Abra a composição que deseja duplicar.');return;}
    var copies={},created=[],result;
    function copyTree(source){
      if(copies[source.id])return copies[source.id];
      var copy=source.duplicate();
      if(!copy)throw new Error('Falha ao duplicar '+source.name);
      copies[source.id]=copy;
      created.push(copy);
      for(var i=1;i<=copy.numLayers;i++){
        var layer=copy.layer(i),nested=layer.source;
        if(!(nested instanceof CompItem))continue;
        var replacement=copyTree(nested),locked=layer.locked;
        try{if(locked)layer.locked=false;layer.replaceSource(replacement,false);}
        finally{if(locked)layer.locked=true;}
      }
      return copy;
    }
    app.beginUndoGroup('EdyMotion - Duplicar composição');
    try{result=copyTree(comp);}
    catch(error){
      for(var i=0;i<created.length;i++)created[i].remove();
      say('Falha ao duplicar: '+error.message);
    }finally{app.endUndoGroup();}
    if(result){result.openInViewer();say(created.length+' composição(ões) duplicada(s).');}
  }
  function rename(){var co=context();if(!co)return;var prefixValue=prefix.text;if(!prefixValue||prefixValue.length>40){say('Prefixo invalido');return;}
    var done=0;app.beginUndoGroup('EdyMotion - renomear');try{for(var i=0;i<co.selectedLayers.length;i++){var la=co.selectedLayers[i];
      if(!la.locked&&la.name.indexOf(prefixValue)!==0){la.name=prefixValue+la.name;done++;}}
    }finally{app.endUndoGroup();}say(done+' camada(s) renomeada(s).');
  }
  function stagger(){var co=context();if(!co)return;var dt=num(step.text,0,20);if(dt===null){say('Intervalo invalido');return;}
    var layers=[],selected=co.selectedLayers;
    for(var j=0;j<selected.length;j++)if(!selected[j].locked)layers.push(selected[j]);
    if(layers.length<2){say('Selecione duas camadas desbloqueadas.');return;}
    layers.sort(function(a,b){return a.index-b.index;});
    if(direction.selection&&direction.selection.index===1)layers.reverse();
    var start=layers[0].inPoint,done=0;
    app.beginUndoGroup('EdyMotion - escalonar');
    try{for(var i=0;i<layers.length;i++){
      var la=layers[i],target=start+i*dt;
      if(target<co.duration){la.startTime+=target-la.inPoint;done++;}
    }
    }finally{app.endUndoGroup();}say(done+' escalonada(s); '+(layers.length-done)+' fora da composição.');
  }
  function makeMotionController(){var co=context();if(!co)return;
    if(co.selectedLayers.length!==1){say('Selecione uma unica camada');return;}
    var layer=co.selectedLayers[0];if(layer.locked||layer.threeDLayer||layer.nullLayer){say('Requer camada 2D desbloqueada');return;}
    var parent=layer.parent||null,created=null;
    app.beginUndoGroup('EdyMotion - criar controlador nulo');try{
      created=co.layers.addNull();created.name='CTRL - '+layer.name;
      var piv=vcopy(propAt(layer.transform.position,co.time));
      created.transform.anchorPoint.setValue(piv);created.transform.position.setValue(piv);
      if(parent){if(typeof created.setParentWithJump==='function')created.setParentWithJump(parent);else created.parent=parent;}
      if(typeof layer.setParentWithJump!=='function')throw new Error('API para parentear sem salto indisponivel');layer.setParentWithJump(created);
      layer.selected=false;created.selected=true;say('Nulo criado: mova para deslocar animacao.');
    }catch(e){try{if(created&&layer.parent!==created)created.remove();}catch(er){}say('Falha ao criar controlador: '+e.message);}finally{app.endUndoGroup();}
  }
  // ---------------------------------------------------------- Curvas
  function currentCurveFields(strict){
    var f=[fieldOutInf,fieldOutVel,fieldInInf,fieldInVel],out=[];
    for(var i=0;i<4;i++){
      var max=(i%2===0)?90:20,min=(i%2===0)?0.1:0;
      var n=number(f[i].text,min,max);
      if(n===null){if(strict)say('Curva: influencia 0,1 a 90%; velocidade 0 a 20.');return null;}
      out.push(n);
    }
    return out;
  }
  function refreshCurve(){
    try{if(curveGraph&&curveGraph.notify)curveGraph.notify('onDraw');}catch(ignore){}
    try{if(curveGraph&&curveGraph.graphics&&curveGraph.graphics.invalidate)curveGraph.graphics.invalidate();}catch(ignore){}
  }
  function setCurve(vals,title){
    curveValues=vals.slice(0);
    fieldOutInf.text=String(vals[0]).replace('.',',');fieldOutVel.text=String(vals[1]).replace('.',',');
    fieldInInf.text=String(vals[2]).replace('.',',');fieldInVel.text=String(vals[3]).replace('.',',');
    refreshCurve();say('Curva: '+title+'. Clique em aplicar.');
  }
  function getKeyProps(){
    var co=app.project.activeItem;
    if(!(co instanceof CompItem)){say('Abra uma composicao.');return null;}
    var ps=co.selectedProperties||[];
    var found=[];
    for(var i=0;i<ps.length;i++){
      var p=ps[i];
      try{if(p.numKeys>0 && p.selectedKeys && p.selectedKeys.length && typeof p.setTemporalEaseAtKey==='function')found.push(p);}catch(ignore){}
    }
    if(!found.length){say('Selecione quadros-chave, nao apenas a camada.');return null;}
    return found;
  }
  function numericDifference(a,b,dim,spatial){
    if(typeof a==='number'&&typeof b==='number')return Math.abs(b-a);
    if(!(a instanceof Array)||!(b instanceof Array)||a.length!==b.length)return null;
    var j,sum=0;
    if(spatial){for(j=0;j<a.length;j++){
      if(typeof a[j]!=='number'||typeof b[j]!=='number')return null;
      sum+=Math.pow(b[j]-a[j],2);
    }return Math.sqrt(sum);}
    if(dim>=a.length||typeof a[dim]!=='number'||typeof b[dim]!=='number')return null;
    return Math.abs(b[dim]-a[dim]);
  }
  function speedOfSegment(p,i,j,dim,spatial){
    var dt=p.keyTime(j)-p.keyTime(i);
    if(!isFinite(dt)||dt<=0)return null;
    var diff=numericDifference(p.keyValue(i),p.keyValue(j),dim,spatial);
    return diff===null?null:diff/dt;
  }
  function easeFor(prop,key,which,arr,count){
    var target=[];var before=which==='in'?key-1:key,after=which==='in'?key:key+1;
    for(var d=0;d<count;d++){
      var avg=speedOfSegment(prop,before,after,d,count===1);
      if(avg===null)return null;
      var inf=which==='in'?arr[2]:arr[0],ratio=which==='in'?arr[3]:arr[1];
      target.push(new KeyframeEase(avg*ratio,inf));
    }
    return target;
  }
  function applyCurve(){
    var arr=currentCurveFields(true);if(!arr)return;
    var props=getKeyProps();if(!props)return;
    curveValues=arr;refreshCurve();
    var side=curveSide.selection?curveSide.selection.index:0;
    var changed=0,skipped=0,firstError='';
    app.beginUndoGroup('EdyMotion - ajustar curvas');
    try{
      for(var i=0;i<props.length;i++){
        var p=props[i],keys=p.selectedKeys;
        for(var j=0;j<keys.length;j++){
          var k=keys[j];
          try{
            var roving=false;
            try{if(typeof p.keyRoving==='function')roving=!!p.keyRoving(k);}catch(ignoreRoving){}
            if(roving){skipped++;continue;}
            if(p.numKeys<2){skipped++;continue;}
            var oldIn=p.keyInTemporalEase(k),oldOut=p.keyOutTemporalEase(k);
            if(!oldIn||!oldOut||!oldIn.length||!oldOut.length){skipped++;continue;}
            var doIn=(side===0||side===1)&&k>1;
            var doOut=(side===0||side===2)&&k<p.numKeys;
            var newIn=doIn?easeFor(p,k,'in',arr,oldIn.length):oldIn;
            var newOut=doOut?easeFor(p,k,'out',arr,oldOut.length):oldOut;
            if((doIn&&!newIn)||(doOut&&!newOut)||(!doIn&&!doOut)){skipped++;continue;}
            // Preserva o tipo de interpolacao do lado nao alterado.
            var inType=p.keyInInterpolationType(k),outType=p.keyOutInterpolationType(k);
            var bez=(typeof KeyframeInterpolationType!=='undefined')?KeyframeInterpolationType.BEZIER:null;
            if(bez===null){skipped++;continue;}
            if(typeof p.setInterpolationTypeAtKey==='function'){
              p.setInterpolationTypeAtKey(k,doIn?bez:inType,doOut?bez:outType);
            }
            p.setTemporalEaseAtKey(k,newIn,newOut);
            changed++;
          }catch(err){skipped++;if(!firstError)firstError=String(err.message||err);}
        }
      }
    }finally{app.endUndoGroup();}
    say('Curvas: '+changed+' | Ignoradas: '+skipped+(firstError?' (ver dica)':''));
    if(firstError)canvas.helpTip=firstError;
  }
  function readCurve(){
    var props=getKeyProps();if(!props)return;
    for(var i=0;i<props.length;i++){
      var p=props[i],keys=p.selectedKeys;
      for(var j=0;j<keys.length;j++){
        var k=keys[j];
        try{
          if(j+1>=keys.length||keys[j+1]!==k+1)continue;
          var a=p.keyOutTemporalEase(k),b=p.keyInTemporalEase(k+1);
          if(!a||!b||!a.length||!b.length)continue;
          var vOut=speedOfSegment(p,k,k+1,0,a.length===1);
          var vIn=speedOfSegment(p,k,k+1,0,b.length===1);
          if(vOut===null||vIn===null)continue;
          setCurve([a[0].influence,vOut>0?a[0].speed/vOut:0,b[0].influence,vIn>0?b[0].speed/vIn:0],'lida dos quadros');
          return;
        }catch(ignore){}
      }
    }
    say('Selecione dois quadros-chave consecutivos.');
  }
  function refreshPersonalList(){
    try{
      curveSelect.removeAll();curveSelect.add('item','CURVAS SALVAS');
      for(var i=0;i<personalCurves.length;i++)curveSelect.add('item',personalCurves[i].name);
      curveSelect.selection=0;
    }catch(ignore){}
  }
  function loadCurves(){
    try{
      if(app.settings.haveSetting('EdyMotion','curves')){
        var obj=JSON.parse(app.settings.getSetting('EdyMotion','curves'));
        if(obj instanceof Array){for(var i=0;i<obj.length&&i<20;i++){
          if(obj[i]&&typeof obj[i].name==='string'&&obj[i].values&&obj[i].values.length===4)
            personalCurves.push({name:obj[i].name,values:obj[i].values});
        }}
      }
    }catch(ignore){}
    refreshPersonalList();
  }
  function persistCurves(){
    try{app.settings.saveSetting('EdyMotion','curves',JSON.stringify(personalCurves));return true;}
    catch(err){say('Nao foi possivel salvar: '+err.message);return false;}
  }
  function saveCurve(){
    var arr=currentCurveFields(true);if(!arr)return;
    var name=String(curveName.text).replace(/^\s+|\s+$/g,'').substring(0,26);
    if(!name){say('Digite um nome para a curva.');return;}
    for(var i=0;i<personalCurves.length;i++)if(personalCurves[i].name===name){personalCurves[i].values=arr;persistCurves();refreshPersonalList();say('Curva atualizada: '+name);return;}
    if(personalCurves.length>=20){say('Limite de 20 curvas pessoais.');return;}
    personalCurves.push({name:name,values:arr});persistCurves();refreshPersonalList();say('Curva salva: '+name);
  }
  function deleteCurve(){
    var idx=curveSelect.selection?curveSelect.selection.index:0;
    if(idx<=0||idx>personalCurves.length){say('Escolha uma curva salva para excluir.');return;}
    var name=personalCurves[idx-1].name;
    personalCurves.splice(idx-1,1);persistCurves();refreshPersonalList();say('Excluida: '+name);
  }



/* EdyMotion — original 2D choreography for objects and whole text. MIT.
 * Each track uses normalized time. Keep at least .10 between cues so the
 * default 650 ms animation has room for each beat even on a 24 fps comp.
 */
(function(){
  function pair(category,name,desc,exitDesc,aliases,enter,exit){
    // Keep the resting state identical between the two ends of a layer.
    enter.push(F(1));
    exit.unshift(F(0));
    mkPresets.push({category:category,name:name,kind:'dual',desc:desc,exitDesc:exitDesc,
      aliases:aliases,enter:enter,exit:exit});
  }

  // Short accents for prices, calls to action, badges and event titles.
  pair('Impacto','Carimbo','Bate como um selo e assenta.','Levanta o selo com um giro curto.',
    'selo preço oferta promoção etiqueta stamp slam badge logo',
    [F(0,0,-.14,1.72,-15,0),F(.18,0,-.1,1.5,-12,.95),F(.35,0,.025,.91,2),F(.54,0,-.01,1.045,-1)],
    [F(.32,0,.018,.92,2),F(.66,-.035,-.07,1.32,-9,.96),F(1,-.08,-.2,1.67,-18,0)]);
  pair('Impacto','Estilingue','Recua e dispara para a frente.','Puxa para trás e dispara para fora.',
    'mola disparo lançamento esporte elástico sling snap launch',
    [F(0,-.65,.08,.76,-7,0),F(.23,-.83,.12,.68,-10),F(.57,.15,-.02,1.09,3),F(.78,-.04,0,.99,-1)],
    [F(.34,-.16,.03,.94,-5),F(.53,-.18,.03,.92,-6),F(.84,.72,-.11,1.05,3,.8),F(1,1,-.15,1.08,5,0)]);
  pair('Impacto','Freada','Chega rápido e inclina ao frear.','Acelera depois de uma breve inclinação.',
    'desconto anúncio derrapagem velocidade skid slide drift',
    [F(0,-1,0,1,0,0),F(.17,-.48,0,1,1),F(.39,.06,0,1,12),F(.65,-.018,0,1,-4)],
    [F(.24,0,0,1,-8),F(.56,.14,0,1,-6),F(.86,.73,0,1,-2,.9),F(1,1,0,1,0,0)]);
  pair('Impacto','Queda livre','Cai, toca o chão e dá um salto.','Salta uma vez e despenca.',
    'queda gravidade produto bola chão drop gravity bounce',
    [F(0,.15,-.97,1,-23,0),F(.22,.13,-.81,1,-19),F(.48,.04,0,.92,5),F(.66,.02,-.24,1.02,-3),F(.86,0,0,.97,1)],
    [F(.15,0,0,.94),F(.37,.03,-.2,1.02,4),F(.71,.08,.12,1,10),F(1,.16,.96,.92,25,0)]);
  pair('Impacto','Falha digital','Desloca e recupera o sinal.','Perde o sinal em saltos curtos.',
    'glitch erro digital interferência gamer festa sinal tv jitter',
    [F(0,.19,0,1,0,0),F(.13,.19,0,1,0,.64),F(.24,-.11,.04,1.08,0,.9),F(.39,-.11,.04,1.08,0,.48),
      F(.52,.055,-.02,.98),F(.68,-.025,0,1,0,.82),F(.79)],
    [F(.16,-.04,0,1.02),F(.3,.12,.02,1,0,.66),F(.43,.12,.02,1,0,.85),F(.55,-.09,0,.96,0,.42),
      F(.72,.19,-.045,1.1,0,.62),F(1,.19,-.045,1.1,0,0)]);
  pair('Impacto','Contratempo','Encaixa em duas batidas alternadas.','Sai no ritmo de duas batidas.',
    'dança música festa ritmo beat dance kinetic punch',
    [F(0,0,.14,.56,-15,0),F(.22,0,-.07,1.08,-10),F(.42,0,.025,.87,-7),F(.64,0,-.04,1.16,6),F(.8,0,0,.99,2)],
    [F(.18,0,-.05,1.11,-6),F(.35,0,.02,.9,5),F(.6,0,-.065,1.04,10),F(1,0,.18,.59,18,0)]);

  // Camera language expressed only through the layer's 2D transforms.
  pair('Câmera','Aproximação','Aproxima devagar enquanto revela.','Avança suavemente até desaparecer.',
    'zoom lento push in cinema foto documentário institucional',
    [F(0,0,0,.81,0,0),F(.33,0,0,.87,0,.86)],
    [F(.62,0,0,1.1,0,.94),F(1,0,0,1.19,0,0)]);
  pair('Câmera','Plano aberto','Abre o enquadramento a partir do detalhe.','Recua e dissolve a imagem.',
    'detalhe plano geral zoom out reveal produto close abertura',
    [F(0,-.22,.12,1.68,0,0),F(.24,-.16,.087,1.46,0,.98),F(.66,-.024,.013,1.08)],
    [F(.4,.02,-.012,.94),F(.72,.085,-.046,.79,0,.88),F(1,.14,-.076,.67,0,0)]);
  pair('Câmera','Panorâmica','Percorre a cena de lado até parar.','Retoma o movimento lateral da cena.',
    'pan horizontal paisagem foto editorial tour panorama',
    [F(0,-.42,0,1.19,0,0),F(.29,-.31,0,1.16)],
    [F(.68,.3,0,1.15),F(1,.42,0,1.19,0,0)]);
  pair('Câmera','Chicote','Cruza o quadro com um giro brusco.','Gira e acelera para fora do quadro.',
    'whip pan esporte corte velocidade reels transição dinâmica',
    [F(0,.95,-.24,1.42,26,0),F(.24,.12,-.07,1.14,8,.98),F(.47,-.05,.01,1.03,-3)],
    [F(.43,.04,.012,1.02,2),F(.73,-.13,-.055,1.13,-7),F(1,-.93,-.22,1.43,-28,0)]);
  pair('Câmera','Travelling','Avança da base até o centro da cena.','Passa acima do enquadramento.',
    'travelling profundidade voo dolly vertical drone perspectiva',
    [F(0,0,.54,.57,0,0),F(.42,0,.27,.74,0,.96),F(.78,0,.035,.94)],
    [F(.33,0,-.04,1.06),F(.66,0,-.18,1.29),F(1,0,-.53,1.68,0,0)]);
  pair('Câmera','Órbita','Contorna o centro e pousa em curva.','Sai em curva ao redor do centro.',
    'trajetória orbital curva circular rotação orbit arco cinema',
    [F(0,.5,.41,.72,34,0),F(.24,.56,-.06,.8,21,.9),F(.48,.27,-.28,.91,9),F(.73,.035,-.13,.98,2)],
    [F(.27,-.035,.13,1.02,-2),F(.52,-.27,.28,1.09,-9),F(.76,-.56,.06,1.2,-21,.9),F(1,-.5,-.41,1.28,-34,0)]);

  // Lighter entrances for titles, lower thirds and editorial layouts.
  pair('Fluido','Tarja','Revela uma legenda com deslocamento curto.','Recolhe a legenda para a esquerda.',
    'legenda assinatura institucional cargo nome lower third clean minimal',
    [F(0,-.28,0,1,0,0),F(.46,-.04,0,1,0,.96)],
    [F(.46,-.025,0,1,0,.97),F(1,-.28,0,1,0,0)]);
  pair('Fluido','Maré','Sobe em uma onda e se acomoda.','Desce seguindo uma onda.',
    'onda água flutuação suave onda wave float liquid',
    [F(0,-.34,.46,.93,-7,0),F(.3,-.26,.04,.96,-4,.92),F(.58,-.13,-.09,1,3)],
    [F(.36,.12,-.08,1,3),F(.67,.25,.055,.96,-4,.95),F(1,.34,.46,.93,-7,0)]);
  pair('Fluido','Arremesso','Faz um arco antes de pousar.','É lançado em arco para a direita.',
    'arco produto arremessar parábola lançamento throw toss',
    [F(0,-.76,.4,.72,-68,0),F(.28,-.54,-.12,.92,-40,.95),F(.51,-.33,-.26,1.04,-19),F(.85,-.055,.01,.98,1)],
    [F(.15,.055,.01,.98,-1),F(.49,.33,-.26,1.04,19),F(.72,.54,-.12,.92,40,.95),F(1,.76,.4,.72,68,0)]);
  pair('Fluido','Folha','Desce em zigue-zague como uma folha.','Flutua de um lado para outro ao cair.',
    'confete papel vento flutuar leve zigzag leaf confetti',
    [F(0,-.16,-.71,.87,-17,0),F(.29,.17,-.46,.94,13,.88),F(.59,-.08,-.22,.98,-8),F(.8,.024,-.07,1,2)],
    [F(.24,.08,.07,1,7),F(.52,-.17,.25,.98,-14),F(.79,.13,.5,.92,13,.77),F(1,-.05,.74,.86,-6,0)]);
  pair('Fluido','Pêndulo','Oscila como uma placa pendurada.','Ganha balanço antes de soltar.',
    'placa pendurar oscilação balanço swing pendulum sinal',
    [F(0,.44,-.24,1,-36,0),F(.28,-.2,-.05,1,16,.98),F(.53,.09,-.012,1,-7),F(.78,-.03,0,1,2)],
    [F(.27,-.07,-.01,1,6),F(.57,.24,-.07,1,-18),F(.84,-.39,-.13,1,27,.93),F(1,-.5,.21,1,33,0)]);
  pair('Fluido','Escadinha','Encaixa no lugar em dois degraus.','Sobe dois degraus até sair.',
    'passos degraus etapas infográfico blocos slide steps stairs',
    [F(0,-.38,.32,1,0,0),F(.19,-.18,.32,1,0,.74),F(.43,-.18,.14),F(.7,0,.14)],
    [F(.3,0,-.14),F(.57,.18,-.14),F(.81,.18,-.32,1,0,.74),F(1,.38,-.32,1,0,0)]);

  // Every accent returns all animated channels to their original values.
  addHighlight('Clique',[F(0),F(.22,0,.035,.84),F(.38,0,.035,.84),F(.59,0,-.01,1.075),F(1)],
    'Afunda ao pressionar e volta ao soltar.','botão clique comprar toque tap click cta');
  addHighlight('Sino',[F(0),F(.14,.035,0,1.06,-19),F(.31,-.032,0,1.05,16),F(.48,.022,0,1.03,-11),
    F(.65,-.013,0,1.01,7),F(.81,.006,0,1,-3),F(1)],
    'Toca como um sino e perde força.','alerta notificação campainha sino bell ring');
  addHighlight('Batimento',[F(0),F(.15,0,0,1.18),F(.31,0,0,.96),F(.49,0,0,1.11),F(.67,0,0,.99),F(1)],
    'Pulsa duas vezes, como um coração.','curtida duplo pulso coração like heartbeat beat');
  addHighlight('Levitar',[F(0),F(.33,-.03,-.18,1.04,-2),F(.63,.03,-.18,1.04,2),F(1)],
    'Flutua um instante sobre a posição inicial.','flutuar suspender produto levitação hover float');
  addHighlight('Abalo',[F(0),F(.11,.045,-.075,1.1,2),F(.23,-.083,.048,1.1,-3),F(.37,.057,.027,1.08,1),
    F(.52,-.032,-.025,1.05,-1),F(.71,.015,.009,1.02,.4),F(1)],
    'Simula um impacto na câmera.','câmera impacto tremor terremoto shake hit');
  addHighlight('Vitrine',[F(0),F(.23,0,0,1.29),F(.72,0,0,1.29),F(1)],
    'Amplia e segura para ler a oferta.','valor produto preço promoção zoom pausa hold');
  addHighlight('Pirueta',[F(0),F(.18,0,.05,.89,-10),F(.52,0,-.28,1.13,32),F(.82,0,.02,.95,-5),F(1)],
    'Salta com giro e pousa no lugar.','festa dança pulo acrobacia jump twist');
  addHighlight('Olhe aqui',[F(0),F(.16,-.04,0,.98),F(.35,.2,0,1.07),F(.52,.045),F(.69,.16,0,1.04),F(1)],
    'Aponta duas vezes para a direita.','seta chamar atenção indicação arraste link pointer nudge');
})();

/* EdyMotion numeric keyframe tools — by Edy Bastos — 11/2026. MIT. */
var emEaseClipboard=null;
function emNumericValue(value){
  if(typeof value==='number'&&isFinite(value))return value;
  if(value instanceof Array&&value.length>0&&value.length<=4){var a=[];for(var i=0;i<value.length;i++){if(typeof value[i]!=='number'||!isFinite(value[i]))throw Error('Valor de chave não numérico.');a.push(value[i]);}return a;}
  throw Error('Esta ferramenta aceita somente propriedades numéricas.');
}
function emCopyEase(eases,sign){var out=[];for(var i=0;i<eases.length;i++)out.push({speed:eases[i].speed*(sign===undefined?1:sign),influence:eases[i].influence});return out;}
function emEaseObjects(eases){var out=[];for(var i=0;i<eases.length;i++)out.push(new KeyframeEase(eases[i].speed,eases[i].influence));return out;}
function emSnapshotProperty(p){
  if(!p||typeof p.setValueAtTime!=='function')throw Error('Propriedade não animável.');
  if(p.numKeys>2500)throw Error('Limite de 2500 chaves por propriedade.');
  var snapshot={keys:[],spatial:!!p.isSpatial,value:null};
  if(!p.numKeys)snapshot.value=emNumericValue(p.valueAtTime(0,true));
  for(var i=1;i<=p.numKeys;i++){
    var key={time:p.keyTime(i),value:emNumericValue(p.keyValue(i)),inType:p.keyInInterpolationType(i),outType:p.keyOutInterpolationType(i),inEase:emCopyEase(p.keyInTemporalEase(i)),outEase:emCopyEase(p.keyOutTemporalEase(i)),continuous:p.keyTemporalContinuous(i),autoBezier:p.keyTemporalAutoBezier(i),roving:p.keyRoving(i),selected:p.keySelected(i)};
    if(snapshot.spatial){key.inTangent=p.keyInSpatialTangent(i);key.outTangent=p.keyOutSpatialTangent(i);key.spatialContinuous=p.keySpatialContinuous(i);key.spatialAutoBezier=p.keySpatialAutoBezier(i);}
    snapshot.keys.push(key);
  }
  return snapshot;
}
function emWriteKeyMetadata(p,index,key,spatial){
  p.setInterpolationTypeAtKey(index,key.inType,key.outType);
  p.setTemporalEaseAtKey(index,emEaseObjects(key.inEase),emEaseObjects(key.outEase));
  p.setTemporalContinuousAtKey(index,!!key.continuous);p.setTemporalAutoBezierAtKey(index,!!key.autoBezier);
  if(spatial){
    p.setSpatialTangentsAtKey(index,key.inTangent,key.outTangent);
    if(key.spatialAutoBezier)p.setSpatialAutoBezierAtKey(index,true);
    else p.setSpatialContinuousAtKey(index,!!key.spatialContinuous);
  }
  // Setting ease can promote LINEAR/HOLD to BEZIER; restore interpolation last.
  p.setInterpolationTypeAtKey(index,key.inType,key.outType);
}
function emRestoreProperty(p,snapshot){
  for(var i=p.numKeys;i>=1;i--)p.removeKey(i);
  if(!snapshot.keys.length){p.setValue(snapshot.value);return;}
  for(var k=0;k<snapshot.keys.length;k++)p.setValueAtTime(snapshot.keys[k].time,snapshot.keys[k].value);
  for(var j=0;j<snapshot.keys.length;j++)emWriteKeyMetadata(p,j+1,snapshot.keys[j],snapshot.spatial);
  // Roving can retime interior keys, so restore it after all values and metadata.
  for(var r=0;r<snapshot.keys.length;r++)if(snapshot.keys[r].roving)p.setRovingAtKey(r+1,true);
  for(var s=0;s<snapshot.keys.length;s++)if(snapshot.keys[s].selected)p.setSelectedAtKey(s+1,true);
}
function emCloneKey(key){var result={};for(var field in key){var value=key[field];if(value instanceof Array){result[field]=[];for(var i=0;i<value.length;i++){var v=value[i];result[field].push(v&&typeof v==='object'?{speed:v.speed,influence:v.influence}:v);}}else result[field]=value;}return result;}
function emKeyAction(action,amount){
  var allowed=['reverse','shift','alignStart','alignEnd','clone','copyEase','pasteEase'];
  if(allowed.indexOf(action)<0){say('Ação de chaves desconhecida.');return false;}
  var comp=app.project.activeItem;if(!(comp instanceof CompItem)){say('Abra uma composição.');return false;}
  var props=getKeyProps();if(!props||!props.length)return false;
  if(props.length>100){say('Selecione no máximo 100 propriedades.');return false;}
  if(action==='shift'){amount=Number(String(amount).replace(',','.'));if(!isFinite(amount)){say('Informe um deslocamento válido em segundos.');return false;}}
  var plans=[],globalStart=Infinity,globalEnd=-Infinity,epsilon=0.000001;
  try{
    for(var i=0;i<props.length;i++){
      var p=props[i];if(p.expression||p.expressionEnabled)throw Error('Remova a expressão antes de editar estas chaves.');
      if(p.dimensionsSeparated)throw Error('Selecione os eixos separados individualmente.');
      var owner=p.propertyGroup(p.propertyDepth);if(owner&&owner.locked)throw Error('Desbloqueie a camada antes de editar chaves.');
      var before=emSnapshotProperty(p),selected=[];
      for(var j=0;j<before.keys.length;j++){
        if(before.keys[j].roving)throw Error('Chaves móveis (roving) não são compatíveis com esta operação.');
        if(before.keys[j].selected){selected.push(before.keys[j]);globalStart=Math.min(globalStart,before.keys[j].time);globalEnd=Math.max(globalEnd,before.keys[j].time);}
      }
      if(selected.length)plans.push({prop:p,before:before,selected:selected});
    }
    if(!plans.length)throw Error('Selecione quadros-chave.');
    if(action==='copyEase'){
      var first=plans[0].selected[0];emEaseClipboard={spatial:plans[0].before.spatial,inType:first.inType,outType:first.outType,inEase:emCopyEase(first.inEase),outEase:emCopyEase(first.outEase),continuous:first.continuous,autoBezier:first.autoBezier};
      say('Curva copiada da primeira chave selecionada.');return true;
    }
    if(action==='pasteEase'&&!emEaseClipboard)throw Error('Copie uma curva primeiro.');
    var changed=0;
    for(var n=0;n<plans.length;n++){
      var plan=plans[n],original=plan.before.keys,next=[],delta=action==='alignStart'||action==='clone'?comp.time-globalStart:action==='alignEnd'?comp.time-globalEnd:amount;
      for(var u=0;u<original.length;u++){
        var old=original[u];
        if(!old.selected||action==='clone'){var keep=emCloneKey(old);if(action==='clone')keep.selected=false;next.push(keep);}
        if(!old.selected)continue;
        var key=emCloneKey(old);
        if(action==='pasteEase'){
          if(plan.before.spatial!==emEaseClipboard.spatial||key.inEase.length!==emEaseClipboard.inEase.length||key.outEase.length!==emEaseClipboard.outEase.length)throw Error('A curva copiada exige o mesmo tipo de propriedade.');
          key.inType=emEaseClipboard.inType;key.outType=emEaseClipboard.outType;key.inEase=emCopyEase(emEaseClipboard.inEase);key.outEase=emCopyEase(emEaseClipboard.outEase);key.continuous=emEaseClipboard.continuous;key.autoBezier=emEaseClipboard.autoBezier;
        }else if(action==='reverse'){
          key.time=globalStart+globalEnd-old.time;key.inType=old.outType;key.outType=old.inType;
          var sign=plan.before.spatial?1:-1;key.inEase=emCopyEase(old.outEase,sign);key.outEase=emCopyEase(old.inEase,sign);
          if(plan.before.spatial){key.inTangent=old.outTangent.slice(0);key.outTangent=old.inTangent.slice(0);}
        }else key.time=old.time+delta;
        if(!isFinite(key.time)||key.time<-epsilon||key.time>comp.duration+epsilon)throw Error('As chaves ficariam fora da composição.');
        key.time=Math.max(0,Math.min(comp.duration,key.time));next.push(key);changed++;
      }
      next.sort(function(a,b){return a.time-b.time;});
      for(var c=1;c<next.length;c++)if(Math.abs(next[c].time-next[c-1].time)<epsilon)throw Error('Há outra chave no tempo de destino.');
      plan.after={keys:next,spatial:plan.before.spatial,value:plan.before.value};
    }
  }catch(error){say('Não aplicado: '+error.message);return false;}
  app.beginUndoGroup('EdyMotion - chaves '+action);
  var written=[];
  try{
    for(var q=0;q<plans.length;q++){written.push(plans[q]);emRestoreProperty(plans[q].prop,plans[q].after);}
  }catch(writeError){
    var rollbackFailed=false;for(var b=written.length-1;b>=0;b--)try{emRestoreProperty(written[b].prop,written[b].before);}catch(restoreError){rollbackFailed=true;}
    say('Falha: '+writeError.message+(rollbackFailed?' · use Ctrl+Z para restaurar.':' · alterações revertidas.'));return false;
  }finally{app.endUndoGroup();}
  say(changed+' chaves atualizadas. Ctrl+Z desfaz.');return true;
}

// EdyMotion original editable content and personal media library.
// by Edy Bastos — 11/2026. MIT.
var emTemplateIds=['title','lowerThird','offer','callout','list','background'];
function emCreateTemplate(id,opts){
  opts=opts||{};var co=app.project.activeItem;
  if(!(co instanceof CompItem)){say('Abra uma composição para criar um elemento.');return null;}
  if(emTemplateIds.indexOf(id)<0){say('Modelo desconhecido.');return null;}
  var start=co.time,duration=opts.duration===undefined?Math.min(4,co.duration-start):Number(opts.duration);
  if(!isFinite(duration)||duration<Math.max(.4,co.frameDuration*4)||start<0||start+duration>co.duration+.000001){say('Duração fora dos limites da composição.');return null;}
  var color=opts.color===undefined?[1,.36,.08]:opts.color;
  if(!(color instanceof Array)||color.length!==3){say('Cor inválida.');return null;}
  for(var ci=0;ci<3;ci++)if(typeof color[ci]!=='number'||!isFinite(color[ci])||color[ci]<0||color[ci]>1){say('Cor inválida.');return null;}
  var title=String(opts.title===undefined?'Sua mensagem':opts.title).substring(0,240),subtitle=String(opts.subtitle===undefined?'Edite o texto na composição':opts.subtitle).substring(0,500);
  var layers=[],end=start+duration,w=co.width,h=co.height,u=Math.min(w/1920,h/1080),white=[.97,.98,1],ink=[.055,.065,.09],soft=[.72,.77,.84],token='EM '+id+' '+Date.now();
  function retain(layer,name){layers.push(layer);layer.name='EdyMotion · '+name;layer.inPoint=start;layer.outPoint=end;layer.comment=JSON.stringify({edymotion:1,template:id,group:token});return layer;}
  function shape(name,x,y,width,height,fill,round){
    var layer=retain(co.layers.addShape(),name),root=layer.property('ADBE Root Vectors Group'),group=root.addProperty('ADBE Vector Group');group.name=name;
    var contents=group.property('ADBE Vectors Group'),rect=contents.addProperty('ADBE Vector Shape - Rect');
    rect.property('ADBE Vector Rect Size').setValue([width,height]);
    if(round)rect.property('ADBE Vector Rect Roundness').setValue(round);
    contents.addProperty('ADBE Vector Graphic - Fill').property('ADBE Vector Fill Color').setValue(fill);
    layer.transform.position.setValue([x,y]);return layer;
  }
  function text(name,value,x,y,size,fill,maxWidth){
    var layer=retain(co.layers.addText(value),name),source=layer.property('ADBE Text Properties').property('ADBE Text Document'),doc=source.value;
    doc.fontSize=size;doc.fillColor=fill;doc.justification=ParagraphJustification.CENTER_JUSTIFY;source.setValue(doc);
    var rect=layer.sourceRectAtTime(start,false);layer.transform.anchorPoint.setValue([rect.left+rect.width/2,rect.top+rect.height/2]);layer.transform.position.setValue([x,y]);
    if(rect.width>maxWidth){var sc=maxWidth/rect.width*100;layer.transform.scale.setValue([sc,sc]);}return layer;
  }
  app.beginUndoGroup('EdyMotion - criar '+id);
  try{
    if(id==='title'){
      shape('Acento',w/2,h*.38,100*u,6*u,color,3*u);
      text('Título',title,w/2,h*.48,84*u,white,w*.82);
      text('Subtítulo',subtitle,w/2,h*.60,30*u,soft,w*.76);
    }else if(id==='lowerThird'){
      shape('Tarja',w*.30,h*.80,w*.48,h*.16,ink,14*u);
      shape('Acento',w*.065,h*.80,7*u,h*.12,color,2*u);
      text('Nome',title,w*.30,h*.775,46*u,white,w*.40);
      text('Cargo',subtitle,w*.30,h*.83,25*u,soft,w*.40);
    }else if(id==='offer'){
      shape('Cartão oferta',w/2,h/2,w*.65,h*.55,ink,32*u);
      shape('Faixa oferta',w/2,h*.30,w*.56,h*.085,color,12*u);
      text('Chamada',subtitle,w/2,h*.30,34*u,white,w*.50);
      text('Preço',title,w/2,h*.49,126*u,white,w*.56);
      text('Nota editável','OFERTA ESPECIAL',w/2,h*.67,26*u,color,w*.50);
    }else if(id==='callout'){
      shape('Linha',w*.38,h*.56,w*.20,4*u,color,2*u);
      shape('Marcador',w*.28,h*.56,16*u,16*u,color,8*u);
      shape('Etiqueta',w*.65,h*.48,w*.36,h*.22,ink,18*u);
      text('Destaque',title,w*.65,h*.45,42*u,white,w*.31);
      text('Detalhe',subtitle,w*.65,h*.52,24*u,soft,w*.31);
    }else if(id==='list'){
      text('Título da lista',title,w/2,h*.25,54*u,white,w*.80);
      var lines=subtitle.split(/\r?\n|\|/);while(lines.length<3)lines.push('Item '+(lines.length+1));
      for(var li=0;li<Math.min(4,lines.length);li++){
        var y=h*.42+li*h*.11;shape('Marcador '+(li+1),w*.17,y,12*u,12*u,color,6*u);
        text('Item '+(li+1),String(lines[li]).substring(0,120),w*.52,y,34*u,white,w*.62);
      }
    }else{
      shape('Fundo',w/2,h/2,w,h,ink,0);
      shape('Faixa principal',w*.80,h*.50,w*.25,h*1.6,color,40*u).transform.rotation.setValue(-24);
      shape('Faixa secundária',w*.90,h*.50,w*.08,h*1.6,[color[0]*.5,color[1]*.5,color[2]*.5],20*u).transform.rotation.setValue(-24);
      text('Título do fundo',title,w*.38,h*.46,68*u,white,w*.56);
      text('Descrição',subtitle,w*.38,h*.59,28*u,soft,w*.52);
    }
    var ramp=Math.min(.4,duration/4);
    for(var n=0;n<layers.length;n++){
      var layer=layers[n],p=layer.transform.opacity;
      p.setValueAtTime(start,0);p.setValueAtTime(start+ramp,100);p.setValueAtTime(end-ramp,100);p.setValueAtTime(end,0);
      for(var ki=1;ki<=p.numKeys;ki++)p.setInterpolationTypeAtKey(ki,KeyframeInterpolationType.LINEAR,KeyframeInterpolationType.LINEAR);
      if(id!=='background'){
        var pos=layer.transform.position,base=pos.value;
        pos.setValueAtTime(start,[base[0],base[1]+24*u]);pos.setValueAtTime(start+ramp,base);
      }
    }
    say('Elemento criado: '+layers.length+' camadas editáveis.');
    return {id:id,layers:layers,start:start,end:end};
  }catch(error){
    var failed=false;for(var j=layers.length-1;j>=0;j--)try{layers[j].remove();}catch(ignore){failed=true;}
    say('Falha ao criar elemento: '+error.message+(failed?' · use Ctrl+Z para reverter.':''));return null;
  }finally{app.endUndoGroup();}
}
var emMediaCache=null;
function emMediaPath(path){return String(path||'').replace(/\\/g,'/').replace(/\/+/g,'/');}
function emMediaAllowed(path){return /\.(png|jpe?g|gif|bmp|tiff?|webp|svg|exr|hdr|mp4|mov|avi|mkv|webm|m4v|mp3|wav|aiff?|aac|m4a|ogg|flac)$/i.test(path);}
function emMediaList(){
  if(emMediaCache===null){
    emMediaCache=[];
    try{
      if(app.settings.haveSetting('EdyMotion','mediaLibrary')){
        var parsed=JSON.parse(app.settings.getSetting('EdyMotion','mediaLibrary'));
        if(!(parsed instanceof Array)||parsed.length>500)throw Error('Formato inválido');
        for(var i=0;i<parsed.length;i++)if(parsed[i]&&typeof parsed[i].path==='string'&&emMediaAllowed(parsed[i].path))emMediaCache.push({path:parsed[i].path,name:String(parsed[i].name||new File(parsed[i].path).name)});
      }
    }catch(error){say('Não foi possível ler a biblioteca: '+error.message);}
  }
  return emMediaCache.slice(0);
}
function emMediaSave(items){app.settings.saveSetting('EdyMotion','mediaLibrary',JSON.stringify(items));emMediaCache=items;}
function emMediaFindItem(path){
  for(var i=1;i<=app.project.numItems;i++){var candidate=app.project.item(i);if(candidate instanceof FootageItem&&candidate.file&&emMediaPath(candidate.file.fsName).toLowerCase()===emMediaPath(path).toLowerCase())return candidate;}
  return null;
}
function emMediaAdd(path){
  try{
    path=emMediaPath(path);
    if(!/^(?:[a-z]:\/|\/)/i.test(path))throw Error('Use um caminho absoluto.');
    if(!emMediaAllowed(path))throw Error('Escolha uma imagem, vídeo ou áudio compatível.');
    var file=new File(path);
    var list=emMediaList();
    for(var i=0;i<list.length;i++)if(emMediaPath(list[i].path).toLowerCase()===path.toLowerCase()){say('Arquivo já está na biblioteca.');return i;}
    if(list.length>=500)throw Error('A biblioteca aceita até 500 itens.');
    var active=app.project.activeItem;app.beginUndoGroup('EdyMotion - adicionar à biblioteca');try{if(!emMediaFindItem(path))app.project.importFile(new ImportOptions(file));}finally{app.endUndoGroup();}
    if(active instanceof CompItem)active.openInViewer();
    list.push({path:path,name:file.name});emMediaSave(list);say('Arquivo importado no Projeto e adicionado à biblioteca.');return list.length-1;
  }catch(error){say('Biblioteca: '+error.message);return -1;}
}
function emMediaRemove(index){
  try{var list=emMediaList();if(Math.floor(index)!==index||index<0||index>=list.length)throw Error('Selecione um arquivo.');list.splice(index,1);emMediaSave(list);say('Item removido da biblioteca. O arquivo foi mantido.');return true;}
  catch(error){say('Biblioteca: '+error.message);return false;}
}
function emMediaImport(index){
  var list=emMediaList(),entry=list[index],co=app.project.activeItem,layer=null,item=null,created=false;
  if(!entry||Math.floor(index)!==index){say('Selecione um arquivo da biblioteca.');return null;}
  var file=new File(entry.path);
  if(co instanceof CompItem&&co.time>=co.duration-co.frameDuration){say('Posicione a agulha antes do fim da composição.');return null;}
  app.beginUndoGroup('EdyMotion - importar mídia');
  try{
    for(var i=1;i<=app.project.numItems;i++){
      var candidate=app.project.item(i);
      if(candidate instanceof FootageItem&&candidate.file&&emMediaPath(candidate.file.fsName).toLowerCase()===emMediaPath(file.fsName).toLowerCase()){item=candidate;break;}
    }
    if(!item){item=app.project.importFile(new ImportOptions(file));created=true;}
    if(co instanceof CompItem){
      layer=co.layers.add(item);layer.startTime=co.time;layer.inPoint=co.time;
      layer.outPoint=item.mainSource.isStill?co.duration:Math.min(co.duration,co.time+item.duration);
      if(layer.outPoint<=layer.inPoint)throw Error('A mídia não tem duração utilizável.');
    }
    say(layer?'Mídia inserida na agulha.':'Mídia importada no projeto.');return {item:item,layer:layer};
  }catch(error){
    if(layer)try{layer.remove();}catch(ignore){}
    if(created&&item)try{item.remove();}catch(ignore){}
    say('Falha ao importar mídia: '+error.message);return null;
  }finally{app.endUndoGroup();}
}

/* EdyMotion application records. Stored with the project, independent of panel sessions. */
var emRecordPattern=/\n?\[EdyMotion:v1\]([\s\S]*?)\[\/EdyMotion\]/;
function emRecords(layer){var m=String(layer.comment||'').match(emRecordPattern);if(!m)return [];var data=JSON.parse(m[1]);if(!(data instanceof Array)||data.length>40)throw Error('Registro EdyMotion inválido.');return data;}
function emSaveRecords(layer,records){var original=String(layer.comment||'').replace(emRecordPattern,'');var data=JSON.stringify(records);if(data.length>262144)throw Error('Limite de histórico desta camada atingido.');layer.comment=original+(records.length?'\n[EdyMotion:v1]'+data+'[/EdyMotion]':'');}
function emComparable(snapshot){var copy=JSON.parse(JSON.stringify(snapshot));for(var i=0;i<copy.keys.length;i++)delete copy.keys[i].selected;return JSON.stringify(copy);}
function emRecordObject(layer,p,st,jobs,before){
  var entries=[],seen={};
  for(var i=0;i<before.length;i++){
    var prop=before[i].prop,channel=null;
    for(var j=0;j<jobs.length;j++)for(var ch in jobs[j].props)if(jobs[j].props[ch].matchName===prop.matchName)channel=ch;
    if(!channel||seen[channel])continue;seen[channel]=true;
    entries.push({channel:channel,before:before[i].snapshot,after:emSnapshotProperty(prop)});
  }
  var records=emRecords(layer),segments=[];for(var k=0;k<jobs.length;k++)segments.push({begin:jobs[k].begin,dur:jobs[k].dur,dir:jobs[k].dir|| (chosenMode(st)===1?'out':k===1?'out':p.kind==='highlight'?'hl':'in')});
  records.push({name:p.name,kind:'object',entries:entries,segments:segments});emSaveRecords(layer,records);
}
function emRecordText(layer,p,st,animators,segments,dur,force){
  var entries=[],parts=[];
  for(var i=0;i<animators.length;i++){var g=animators[i].property('ADBE Text Animator Properties');for(var j=1;j<=g.numProperties;j++){var prop=g.property(j);entries.push({animator:animators[i].name,match:prop.matchName,after:emSnapshotProperty(prop)});}}
  for(var k=0;k<segments.length;k++)parts.push({begin:segments[k].begin,dur:dur,dir:segments[k].dir});
  var records=emRecords(layer);records.push({name:p.name,kind:'text',entries:entries,segments:parts});emSaveRecords(layer,records);
}
function emRecordProp(layer,record,entry){if(record.kind==='object')return layer.transform[entry.channel];var g=textGroup(layer),a=g&&g.property(entry.animator);return a&&a.property('ADBE Text Animator Properties').property(entry.match);}
function emValidateRecord(layer,record){
  if(layer.locked)throw Error('Desbloqueie '+layer.name+'.');
  for(var i=0;i<record.entries.length;i++){var e=record.entries[i],p=emRecordProp(layer,record,e);if(!p||p.expressionEnabled||emComparable(emSnapshotProperty(p))!==emComparable(e.after))throw Error('Animação alterada fora do EdyMotion em '+layer.name+'. Use as ferramentas de chaves.');}
}
function emRestoreText(layer,record){
  var g=textGroup(layer),seen={};for(var i=0;i<record.entries.length;i++){var e=record.entries[i];if(!seen[e.animator]){var old=g.property(e.animator);if(old)old.remove();var a=g.addProperty('ADBE Text Animator');a.name=e.animator;seen[e.animator]=a;}var prop=seen[e.animator].property('ADBE Text Animator Properties').addProperty(e.match);emRestoreProperty(prop,e.after);}
}
function emEditApplication(action,value){
  var co=context();if(!co)return false;var plans=[];
  try{
    var selected=co.selectedLayers;
    for(var n=0;n<selected.length;n++){
      var layer=selected[n],records=emRecords(layer);if(!records.length)throw Error('Nenhuma animação registrada em '+layer.name+'.');
      var record=records[records.length-1];emValidateRecord(layer,record);
      var revised=JSON.parse(JSON.stringify(record));
      if(action==='duration'){
        var d=num(value,co.frameDuration,Math.min(86400,co.duration));if(d===null)throw Error('Duração inválida.');
        for(var s=0;s<revised.segments.length;s++){var seg=revised.segments[s];seg.dur=d;if(seg.dir==='out')seg.begin=Math.min(co.duration,layer.outPoint)-d;if(seg.begin<Math.max(0,layer.inPoint)||seg.begin+d>Math.min(co.duration,layer.outPoint)+.000001)throw Error('Duração fora da camada.');}
        if(revised.segments.length>1&&revised.segments[0].begin+d>=revised.segments[1].begin)throw Error('Entrada e saída se sobrepõem.');
      }else if(action==='cursor'){
        var delta=co.time-record.segments[0].begin;
        for(var z=0;z<revised.segments.length;z++){revised.segments[z].begin+=delta;if(revised.segments[z].begin<Math.max(0,layer.inPoint)||revised.segments[z].begin+revised.segments[z].dur>Math.min(co.duration,layer.outPoint)+.000001)throw Error('Agulha não deixa espaço para a animação.');}
      }else if(action!=='remove')throw Error('Ação inválida.');
      if(action!=='remove')for(var e=0;e<revised.entries.length;e++){
        var entry=revised.entries[e],keys=entry.after.keys;
        for(var k=0;k<keys.length;k++){
          var existing=false;if(entry.before)for(var b=0;b<entry.before.keys.length;b++)if(Math.abs(entry.before.keys[b].time-keys[k].time)<.000001)existing=true;
          if(existing)continue;
          for(var j=0;j<record.segments.length;j++){var old=record.segments[j],next=revised.segments[j];if(keys[k].time>=old.begin-.000001&&keys[k].time<=old.begin+old.dur+.000001){var ratio=next.dur/old.dur;keys[k].time=next.begin+(keys[k].time-old.begin)*ratio;for(var x=0;x<keys[k].inEase.length;x++){keys[k].inEase[x].speed/=ratio;keys[k].outEase[x].speed/=ratio;}break;}}
        }
        keys.sort(function(a,b){return a.time-b.time;});for(var q=1;q<keys.length;q++)if(keys[q].time-keys[q-1].time<.000001)throw Error('Colisão com outra chave; ajuste a duração.');
      }
      plans.push({layer:layer,records:records,record:record,revised:revised,comment:layer.comment});
    }
  }catch(error){say('Não alterado: '+error.message);return false;}
  app.beginUndoGroup('EdyMotion - editar animação');var applied=[];
  try{
    for(var a=0;a<plans.length;a++){
      var plan=plans[a];applied.push(plan);
      if(action==='remove'){
        if(plan.record.kind==='object')for(var r=0;r<plan.record.entries.length;r++)emRestoreProperty(emRecordProp(plan.layer,plan.record,plan.record.entries[r]),plan.record.entries[r].before);
        else{var removed={};for(var t=0;t<plan.record.entries.length;t++){var name=plan.record.entries[t].animator;if(!removed[name]){textGroup(plan.layer).property(name).remove();removed[name]=true;}}}
        plan.records.pop();
      }else{
        for(var u=0;u<plan.revised.entries.length;u++){var en=plan.revised.entries[u],pr=emRecordProp(plan.layer,plan.record,en);emRestoreProperty(pr,en.after);en.after=emSnapshotProperty(pr);}
        plan.records[plan.records.length-1]=plan.revised;
      }
      emSaveRecords(plan.layer,plan.records);
    }
    say((action==='remove'?'Animação removida de ':'Animação atualizada em ')+plans.length+' camada(s).');return true;
  }catch(error){
    var rollback='';for(var z=applied.length-1;z>=0;z--)try{var oldPlan=applied[z];if(action==='remove'&&oldPlan.record.kind==='text')emRestoreText(oldPlan.layer,oldPlan.record);else for(var y=0;y<oldPlan.record.entries.length;y++){var original=oldPlan.record.entries[y];emRestoreProperty(emRecordProp(oldPlan.layer,oldPlan.record,original),original.after);}oldPlan.layer.comment=oldPlan.comment;}catch(fail){rollback=' Use Ctrl+Z para restaurar.';}
    say('Falha: '+error.message+rollback);return false;
  }finally{app.endUndoGroup();}
}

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

/* Original, non-destructive cut-cover transitions for EffectCraft. */
function emCreateTransition(opts){
  opts=opts||{};var co=app.project.activeItem;if(!(co instanceof CompItem)){say('Abra uma composição.');return false;}
  var kind=opts.kind||'wipe',direction=opts.direction||'left',duration=Number(opts.duration),center=co.time,color=opts.color||[0,0,0],selected=co.selectedLayers;
  try{
    if(['wipe','flash','dip'].indexOf(kind)<0||['left','right','up','down'].indexOf(direction)<0)throw Error('Transição inválida.');
    if(!isFinite(duration)||duration<co.frameDuration*4||duration>co.duration)throw Error('Duração mínima: quatro frames.');
    if(!(color instanceof Array)||color.length!==3)throw Error('Cor inválida.');for(var ci=0;ci<3;ci++)if(typeof color[ci]!=='number'||!isFinite(color[ci])||color[ci]<0||color[ci]>1)throw Error('Cor inválida.');
    if(opts.at!=='cursor'){
      if(selected.length!==2)throw Error('Selecione os dois clipes ou escolha Na agulha.');
      var a=selected[0],b=selected[1];if(a.inPoint>b.inPoint){var temp=a;a=b;b=temp;}
      if(!a.hasVideo||!b.hasVideo||a.inPoint===b.inPoint||a.outPoint<b.inPoint-co.frameDuration*.1)throw Error('Selecione clipes visuais consecutivos, sem espaço entre eles.');
      center=b.inPoint;
      if(a.inPoint>center-duration/2||a.outPoint<center||b.outPoint<center+duration/2)throw Error('A transição excede o tempo disponível nos clipes.');
    }
    if(center-duration/2<0||center+duration/2>co.duration)throw Error('A transição não cabe nesta posição.');
  }catch(error){say('Não aplicado: '+error.message);return false;}
  var layer=null;app.beginUndoGroup('EdyMotion - transição');
  try{
    layer=co.layers.addShape();layer.name='EdyMotion · '+(kind==='wipe'?'Cortina':kind==='flash'?'Flash':'Escurecer');
    var begin=center-duration/2,end=center+duration/2,hold=co.frameDuration/2;
    layer.inPoint=begin;layer.outPoint=end;var vectors=layer.property('ADBE Root Vectors Group'),group=vectors.addProperty('ADBE Vector Group').property('ADBE Vectors Group');
    group.addProperty('ADBE Vector Shape - Rect').property('ADBE Vector Rect Size').setValue([co.width+4,co.height+4]);
    var fill=kind==='flash'?[1,1,1]:kind==='dip'?[0,0,0]:color;group.addProperty('ADBE Vector Graphic - Fill').property('ADBE Vector Fill Color').setValue(fill);
    layer.transform.position.setValue([co.width/2,co.height/2]);
    if(kind==='wipe'){
      var dx=direction==='left'?-(co.width+4):direction==='right'?co.width+4:0,dy=direction==='up'?-(co.height+4):direction==='down'?co.height+4:0;
      var pos=layer.transform.position;pos.setValueAtTime(begin,[co.width/2-dx,co.height/2-dy]);pos.setValueAtTime(center-hold,[co.width/2,co.height/2]);pos.setValueAtTime(center+hold,[co.width/2,co.height/2]);pos.setValueAtTime(end,[co.width/2+dx,co.height/2+dy]);
    }else{
      var opacity=layer.transform.opacity;opacity.setValueAtTime(begin,0);opacity.setValueAtTime(center-hold,100);opacity.setValueAtTime(center+hold,100);opacity.setValueAtTime(end,0);
    }
    layer.comment=JSON.stringify({edymotionTransition:1,kind:kind,direction:direction,center:center,duration:duration});
    say('Transição criada em camada editável. Ctrl+Z desfaz.');return layer;
  }catch(error){if(layer)try{layer.remove();}catch(ignore){}say('Falha: '+error.message);return false;}finally{app.endUndoGroup();}
}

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


/* Isolated preview. Hover never edits selection, the playhead or any layer. */
var emDemo=null;
function emWatch(r){
  emDemo=null;
  if(!r||!r.preset||emPage!==0||countMode)return;
  previewUntil=0;
  emDemo={id:r.id,preset:r.preset,section:current().section,st:current(),start:Date.now()};
  emScheduleFrame(true);
}
function emDemoPhase(st,elapsed){
  var both=st.section===2,span=Math.max(480,Math.min(1900,(num(duration.text,.12,8)||.65)*1000));
  var cycle=span*(both?2:1)+(both?550:390),t=elapsed%cycle;
  var exit=st.section===1||(both&&t>=span+320);
  if(both&&exit)t-=span+320;
  if(st.section===1)t=Math.max(0,t-220);
  return {exit:exit,t:Math.min(1,t/span),progress:elapsed%cycle/cycle,finished:elapsed>=cycle*2};
}
function emPaintShape(g,cx,cy,v,size,tone){
  var a=v.r*Math.PI/180,c=Math.cos(a),s=Math.sin(a),radius=size*v.s;
  function point(x,y){return [cx+radius*(x*c-y*s),cy+radius*(x*s+y*c)];}
  var corners=[[-.94,-.57],[-.79,-.74],[.38,-.74],[.99,-.10],[.99,.10],[.38,.74],[-.79,.74],[-.94,.57]];
  var fill=tone.slice();fill[3]=Math.min(1,Math.max(0,v.o));
  g.newPath();
  for(var i=0;i<corners.length;i++){
    var pt=point(corners[i][0],corners[i][1]);if(i)g.lineTo(pt[0],pt[1]);else g.moveTo(pt[0],pt[1]);
  }
  g.closePath();g.fillPath(g.newBrush(g.BrushType.SOLID_COLOR,fill));
  var ink=palette.bg.slice();ink[3]=fill[3];
  path(g,[point(-.54,-.36),point(-.54,.36)],ink,Math.max(.6,Math.abs(radius)*.11));
  path(g,[point(-.29,-.36),point(-.29,.36)],ink,Math.max(.6,Math.abs(radius)*.11));
  path(g,[point(.42,-.09),point(.42,.09)],ink,Math.max(.6,Math.abs(radius)*.20));
}
// Stroke letters let the same glyphs rotate, scale and skew inside a ScriptUI canvas.
var emLetters={
  A:[[[0,8],[3,0],[6,8]],[[1,5],[5,5]]],C:[[[6,1],[5,0],[1,0],[0,1],[0,7],[1,8],[5,8],[6,7]]],
  E:[[[6,0],[0,0],[0,8],[6,8]],[[0,4],[5,4]]],I:[[[3,0],[3,8]]],
  M:[[[0,8],[0,0],[3,4],[6,0],[6,8]]],N:[[[0,8],[0,0],[6,8],[6,0]]],
  O:[[[1,0],[5,0],[6,1],[6,7],[5,8],[1,8],[0,7],[0,1],[1,0]]],R:[[[0,8],[0,0],[5,0],[6,1],[6,3],[5,4],[0,4]],[[3,4],[6,8]]],
  S:[[[6,0],[1,0],[0,1],[0,3],[1,4],[5,4],[6,5],[6,7],[5,8],[0,8]]],T:[[[0,0],[6,0]],[[3,0],[3,8]]],
  U:[[[0,0],[0,7],[1,8],[5,8],[6,7],[6,0]]]
};
// Clip individual strokes to the thumbnail, including at 200% intensity.
function emClipLine(g,line,col,width,bounds){
  var inside=true;
  for(var j=0;j<line.length;j++){var p=line[j];if(p[0]<bounds[0]||p[0]>bounds[2]||p[1]<bounds[1]||p[1]>bounds[3]){inside=false;break;}}
  if(inside){path(g,line,col,width);return;}
  for(var i=1;i<line.length;i++){
    var a=line[i-1],b=line[i],lo=0,hi=1;
    for(var dim=0;dim<2;dim++){
      var delta=b[dim]-a[dim];
      if(!delta){if(a[dim]<bounds[dim]||a[dim]>bounds[dim+2])hi=-1;continue;}
      var t0=(bounds[dim]-a[dim])/delta,t1=(bounds[dim+2]-a[dim])/delta;
      lo=Math.max(lo,Math.min(t0,t1));hi=Math.min(hi,Math.max(t0,t1));
    }
    if(lo<hi)path(g,[[a[0]+lo*(b[0]-a[0]),a[1]+lo*(b[1]-a[1])],[a[0]+hi*(b[0]-a[0]),a[1]+hi*(b[1]-a[1])]],col,width);
  }
}
function emGlyph(g,ch,v,cx,cy,offset,unit,tone,bounds){
  if(v.o<=.01)return;
  var form=emLetters[v.shift?'EMOTIONS'.charAt(Math.abs(v.shift)%8):ch],a=v.r*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
  var col=tone.slice(),opacity=Math.min(1,v.o),slant=Math.tan((v.skew||0)*Math.PI/180);
  var blur=Math.min(4,(v.blur||0)*.19),ghosts=blur>.25?1:0;
  for(var k=0;k<form.length;k++){
    var segment=form[k],points=[];
    for(var j=0;j<segment.length;j++){
      var dy=(segment[j][1]-4)*unit*(v.sy===undefined?v.s:v.sy),dx=(segment[j][0]-3+offset)*unit*v.s+dy*slant;
      points.push([cx+dx*c-dy*s,cy+dy*c+dx*s]);
    }
    for(var f=-ghosts;f<=ghosts;f++){
      col[3]=opacity*(f ? .21 : 1-blur*.16);
      var line=points;
      if(f){line=[];for(var l=0;l<points.length;l++)line.push([points[l][0]+blur*f,points[l][1]]);}
      emClipLine(g,line,col,Math.min(4,Math.max(.6,unit*Math.abs(v.s)*1.22)),bounds);
    }
  }
}
function emPaintDemo(g,p,st,phase,x,y,w,h){
  var tone=emTone(p),cx=x+w/2,cy=y+(h-4)/2;
  var force=(num(strength.text,10,200)||100)/100,style=p.style;
  var v=style?null:sample(p.kind==='highlight'?p.frames:phase.exit?p.exit:p.enter,phase.t);
  if(!st.text){
    var r=Math.min(23,(h-6)*.32),scale=Math.max(1,Math.abs(v.s));
    var factor=Math.min(1,(h-5)/(r*2.5*scale));
    var extent=Math.abs(v.s)*r*factor*1.21,dx=Math.max(0,w/2-extent),dy=Math.max(0,(h-4)/2-extent);
        emPaintShape(g,cx+Math.max(-dx,Math.min(dx,v.x*w*.235)),cy+Math.max(-dy,Math.min(dy,v.y*h*.227)),v,r*factor,tone);return;
  }
  var words=style&&style.unit==='words',str=words?'A SUA MARCA':'MOTION';
  var unit=Math.min(words?1.8:2.35,(w-20)/(str.length*9),h*.038);
  var ix=0,wordIdx=0,bounds=[x+2,y+2,x+w-2,y+h-5];
  while(ix<str.length){
    var last=words?str.indexOf(' ',ix):ix+1;if(last<0)last=str.length;
    var value=style?emTypeSample(style,words?wordIdx:ix,words?3:str.length,phase.t,phase.exit,force):v;
    var center=style?(ix+last-1)/2:(str.length-1)/2;
    var kern=!words&&style?(ix<3?1.5:ix>3?-1.5:0):0;
    var ox=cx+((center-(str.length-1)/2)*9+kern)*unit+value.x*unit*9,oy=cy+value.y*unit*9;
    for(var n=ix;n<last;n++)emGlyph(g,str.charAt(n),value,ox,oy,(n-center)*9+(!words&&!style?(n<3?1.5:n>3?-1.5:0):0),unit,tone,bounds);
    ix=words?last+1:last;wordIdx++;
  }
}
function emDrawStage(g,st,selected,x,y,w,h){
  var demo=emDemo,manual=previewing();
  if(demo&&(hover!==demo.id||st!==demo.st||st.section!==demo.section||st.visible[st.offset+Number(demo.id.slice(7))]!==emCatalog.indexOf(demo.preset)))demo=emDemo=null;
  var phase=emDemoPhase(st,Date.now()-(demo?demo.start:previewStart));
  if(demo&&phase.finished)demo=emDemo=null;
  var p=demo?demo.preset:manual?selected:null;
  var over=emHover('preview'),shade=p?emTone(p):palette.accent;
  box(g,x,y,w,h,13,emMix(palette.bg,palette.card,.44),emMix(palette.edge,shade,over*.8));
  if(p){
    emActiveFrame=true;emScheduleFrame(true);
    emPaintDemo(g,resolveDirection(p,st),st,phase,x+5,y+2,w-10,h-5);
    var barW=w-26;
    box(g,x+13,y+h-6,barW,2,1,palette.edge);
    box(g,x+13,y+h-6,Math.max(2,barW*phase.progress),2,1,shade);
    if(manual)icon(g,'pause',x+7,y+7,12,palette.muted);
  }else{
    var middle=y+h/2,number=st.visible.length?'   ·   '+(1+st.offset/6)+' / '+Math.ceil(st.visible.length/6):'';
    emCenter(g,selected?'Ver prévia'+number:'Sem prévia',x+12,middle-20,w-12,18,12,palette.text,true);
    if(selected)icon(g,'play',x+w/2-emWidth(g,'Ver prévia'+number,12,true)/2-14,middle-18,14,palette.accent);
    emCenter(g,selected?'Passe o mouse nos presets':'Ajuste os filtros para ver opções',x,middle+2,w,15,10.5,palette.muted,false);
  }
  hit('preview',x,y,w,h,function(){if(selected)togglePreview();else say('Escolha um preset.');},'Ver prévia');
}


/* EdyMotion workspace: browse / edit / create / personal library / tools. */
var emPage=0,emTool=0,emLibraryMode=0,emFavoriteOnly=false,emFavorites=[],emSaved=[];
function emLoadSetting(key,fallback){try{return JSON.parse(app.settings.getSetting('EdyMotion',key));}catch(e){return fallback;}}
function emPersist(key,data){app.settings.saveSetting('EdyMotion',key,JSON.stringify(data));}
emFavorites=emLoadSetting('favorites',[]);emSaved=emLoadSetting('recipes',[]);
if(!(emFavorites instanceof Array))emFavorites=[];if(!(emSaved instanceof Array))emSaved=[];
var emEditDuration=ui.add('edittext',undefined,'1',{name:'em_edit_duration'});
var emTitle=ui.add('edittext',undefined,'Sua mensagem',{name:'em_title'});
var emSubtitle=ui.add('edittext',undefined,'Seu detalhe aqui',{name:'em_subtitle'});
var emTemplateDuration=ui.add('edittext',undefined,'4',{name:'em_template_duration'});
var emTemplateColor=ui.add('edittext',undefined,'FF6614',{name:'em_template_color'});
var emTemplate=ui.add('dropdownlist',undefined,['Título','Tarja de identificação','Oferta','Chamada','Lista','Fundo'],{name:'em_template'});emTemplate.selection=0;
var emLibraryCount=0;
var emLibrary=ui.add('listbox',undefined,[],{name:'em_library'});
var emShift=ui.add('edittext',undefined,'0,1',{name:'em_shift'});
var emSeriesUnit=ui.add('dropdownlist',undefined,['Por letras','Por palavras'],{name:'em_series_unit'});emSeriesUnit.selection=0;
var emSeriesLabels=[];
for(var emS=0;emS<emTypeStyles.length;emS++)emSeriesLabels.push(emPresetName(emCatalog[emTypeFirst+emS]));
var emSeriesPreset=ui.add('dropdownlist',undefined,emSeriesLabels,{name:'em_series_preset'});emSeriesPreset.selection=0;
var emSeriesMode=ui.add('dropdownlist',undefined,['Entrada','Saída','Ambos'],{name:'em_series_mode'});emSeriesMode.selection=0;
var emSpecialDuration=ui.add('edittext',undefined,'1',{name:'em_special_duration'});
var emTransitionKind=ui.add('dropdownlist',undefined,['Cortina','Flash branco','Escurecer'],{name:'em_transition_kind'});emTransitionKind.selection=0;
var emTransitionDir=ui.add('dropdownlist',undefined,['Para esquerda','Para direita','Para cima','Para baixo'],{name:'em_transition_dir'});emTransitionDir.selection=0;
var emTransitionAt=ui.add('dropdownlist',undefined,['No corte entre dois clipes','Na agulha'],{name:'em_transition_at'});emTransitionAt.selection=0;
emTransitionKind.onChange=function(){layout();dirty=true;};
var emTransitionColor=ui.add('edittext',undefined,'FF6614',{name:'em_transition_color'});
var emExtraFields=[emEditDuration,emTitle,emSubtitle,emTemplateDuration,emTemplateColor,emTemplate,emLibrary,emShift,emSeriesUnit,emSeriesPreset,emSeriesMode,emSpecialDuration,emTransitionKind,emTransitionDir,emTransitionAt,emTransitionColor];
function emPresetKey(p){return p.category+'/'+p.name;}
var emFillOriginal=fillList;
fillList=function(st){emFillOriginal(st);if(emFavoriteOnly){var list=[];for(var i=0;i<st.visible.length;i++)if(emFavorites.indexOf(emPresetKey(emCatalog[st.visible[i]]))>=0)list.push(st.visible[i]);st.visible=list;st.selected=0;st.offset=0;}};
function emToggleFavorite(){var p=chosen(current());if(!p){say('Escolha uma animação.');return;}var key=emPresetKey(p),i=emFavorites.indexOf(key);if(i>=0)emFavorites.splice(i,1);else emFavorites.push(key);emPersist('favorites',emFavorites);if(emFavoriteOnly){fillList(current());previewUntil=0;}say(i<0?'Adicionado aos favoritos.':'Removido dos favoritos.');}
function emSaveRecipe(){var st=current(),p=chosen(st);if(!p){say('Escolha uma animação.');return;}var name=prompt('Nome do seu preset',emPresetName(p));if(name===null||!String(name).replace(/\s/g,''))return;if(emSaved.length>=100){say('Limite de 100 presets pessoais.');return;}emSaved.push({name:String(name).slice(0,60),preset:emPresetKey(p),text:textMode,section:st.section,duration:duration.text,strength:strength.text,direction:st.directionIndex});emPersist('recipes',emSaved);say('Preset salvo na sua biblioteca.');}
function emRefreshLibrary(){emLibrary.removeAll();var list=emLibraryMode?emMediaList():emSaved;for(var i=0;i<list.length;i++)emLibrary.add('item',list[i].name||list[i].path);emLibraryCount=list.length;emLibrary.visible=emPage===3&&emLibraryCount>0;if(list.length)emLibrary.selection=0;dirty=true;}
function emUseLibrary(){var i=emLibrary.selection?emLibrary.selection.index:-1;if(i<0){say('Selecione um item da biblioteca.');return;}if(emLibraryMode){emMediaImport(i);return;}var recipe=emSaved[i];emFavoriteOnly=false;search.text='';emNavigate(0);animateMode(recipe.text?1:0);setSection(current(),recipe.section);duration.text=recipe.duration;strength.text=recipe.strength;current().directionIndex=recipe.direction;var st=current();for(var j=0;j<st.visible.length;j++)if(emPresetKey(emCatalog[st.visible[j]])===recipe.preset){st.selected=j;st.offset=Math.floor(j/6)*6;break;}layout();say('Preset carregado. Selecione a camada e aplique.');}
function emNavigate(page,tool){emDemo=null;emPage=page;emTool=tool||0;projectMode=emPage===4&&emTool===4;tab=emPage===0?0:emPage===4&&emTool>0&&emTool<5?(emTool===4?3:emTool):-1;previewUntil=0;if(page===3)emRefreshLibrary();layout();emToastUntil=0;selectionStamp=0;lastSelection='';if(page===0||page===1||page===4)selection();if(page===2){message=app.project.activeItem instanceof CompItem?"Edite os campos e crie seu elemento.":"Abra uma composição para criar.";messageKind="hint";}if(page===3){message="Seus presets e arquivos de mídia.";messageKind="hint";}dirty=true;}
var emOldLayout=layout;
layout=function(){emOldLayout();var w=canvas.size.width;
  for(var i=0;i<emExtraFields.length;i++)emExtraFields[i].visible=false;
  if(emPage!==0)search.visible=duration.visible=strength.visible=category.visible=countStart.visible=countEnd.visible=countDuration.visible=false;
  emEditDuration.visible=emPage===1;emEditDuration.bounds=[16,240,w-16,274];
  emTemplate.visible=emTitle.visible=emSubtitle.visible=emTemplateDuration.visible=emTemplateColor.visible=emPage===2;
  emTemplate.bounds=[16,108,w-16,140];emTitle.bounds=[16,174,w-16,208];emSubtitle.bounds=[16,242,w-16,276];emTemplateDuration.bounds=[16,310,w/2-4,344];emTemplateColor.bounds=[w/2+4,310,w-16,344];
  emLibrary.visible=emPage===3&&emLibraryCount>0;emLibrary.bounds=[16,150,w-16,350];emShift.visible=emPage===4&&emTool===5;emShift.bounds=[16,332,w-16,364];
  emSeriesUnit.visible=emSeriesPreset.visible=emSeriesMode.visible=emPage===4&&emTool===6;
  emTransitionKind.visible=emTransitionDir.visible=emTransitionAt.visible=emTransitionColor.visible=emPage===4&&emTool===7;
  emSpecialDuration.visible=emPage===4&&(emTool===6||emTool===7);emTransitionDir.enabled=emTransitionColor.enabled=emTransitionKind.selection.index===0;
  emSeriesUnit.bounds=emTransitionKind.bounds=[16,154,w-16,184];emSeriesPreset.bounds=emTransitionDir.bounds=[16,206,w-16,236];emSeriesMode.bounds=emTransitionAt.bounds=[16,258,w-16,288];emSpecialDuration.bounds=[16,310,emTool===7?w/2-4:w-16,340];emTransitionColor.bounds=[w/2+4,310,w-16,340];
};
function emDrawEdit(g,w){
  label(g,'Ajuste sem reaplicar',16,66,17,palette.text,true);
  var co=app.project.activeItem,rec=null,count=0;try{if(co instanceof CompItem){count=co.selectedLayers.length;if(count){var all=emRecords(co.selectedLayers[0]);rec=all.length?all[all.length-1]:null;}}}catch(e){}
  var seq=count?emSequenceGroup(co.selectedLayers[0]):null,sequence=null;
  for(var n=seq?seq.numProperties:0;n>0;n--){
    var nm=seq.property(n).name;if(nm.indexOf(emSequencePrefix)!==0)continue;
    sequence=emTypeFind(nm.slice(emSequencePrefix.length).split(':')[2]);if(sequence)break;
  }
  var sequenceOnly=!!sequence&&!rec;
  if(emEditDuration.visible===sequenceOnly)emEditDuration.visible=!sequenceOnly;
  if(sequenceOnly){
    box(g,16,119,w-32,72,10,palette.card,palette.edge);
    var seqName=emSeriesLabels[emTypeStyles.indexOf(sequence)];
    label(g,seqName+' · Texto em série',28,134,13,palette.text,true,w-56);
    label(g,'Ajuste as chaves do seletor na timeline.',28,160,11,palette.muted,false,w-56);
    button(g,'series_open','Abrir Texto em série','text',16,290,w-32,36,function(){emSeriesPreset.selection=emTypeStyles.indexOf(sequence);emSeriesUnit.selection=sequence.unit==='words'?1:0;emNavigate(4,6);},false,true);
    button(g,'series_remove','Remover sequências','reset',16,340,w-32,34,emRemoveTextSequences);return;
  }
  box(g,16,119,w-32,72,10,palette.card,palette.edge);label(g,rec?emDisplayName(rec.name):'Selecione a camada animada',28,134,12,palette.text,true,w-56);label(g,rec?count+(count===1?' camada':' camadas')+' · última aplicação':'Aplique um preset na aba Animar.',28,160,11,palette.muted,false,w-56);
  label(g,'Nova duração (segundos)',16,216,12,palette.muted);
  button(g,'retime','Atualizar duração','curve',16,290,w-32,34,function(){emEditApplication('duration',emEditDuration.text);},false,true);
  button(g,'to_cursor','Mover início para a agulha','arrow',16,334,w-32,34,function(){emEditApplication('cursor');});
  button(g,'remove_animation','Remover última animação','reset',16,378,w-32,34,function(){emEditApplication('remove');});
  if(sequence)button(g,'series_open','Abrir Texto em série','text',16,423,w-32,30,function(){emNavigate(4,6);});
  else label(g,'Suas edições manuais ficam protegidas.',16,436,11,palette.muted,false,w-32);
}
function emDrawCreate(g,w){
  label(g,'Elementos editáveis',16,66,17,palette.text,true);
  label(g,'Texto principal',16,152,12,palette.muted);label(g,'Detalhe ou itens separados por |',16,220,12,palette.muted);
  label(g,'Duração (s)',16,288,11,palette.muted);label(g,'Cor (HEX)',w/2+4,288,11,palette.muted);
  label(g,'O elemento começa na agulha.',16,366,11,palette.muted,false,w-32);
  button(g,'create_template','Criar elemento','star',16,408,w-32,38,function(){var hex=String(emTemplateColor.text).replace('#','');if(!/^[0-9a-fA-F]{6}$/.test(hex)){say('Use seis dígitos na cor HEX.');return;}var color=[parseInt(hex.slice(0,2),16)/255,parseInt(hex.slice(2,4),16)/255,parseInt(hex.slice(4,6),16)/255];emCreateTemplate(['title','lowerThird','offer','callout','list','background'][emTemplate.selection.index],{title:emTitle.text,subtitle:emSubtitle.text,duration:Number(emTemplateDuration.text.replace(',','.')),color:color});},false,true);
}
function emAddFile(){
  var path=prompt('Cole o caminho completo da imagem, vídeo ou áudio','');
  if(path){emMediaAdd(path);emRefreshLibrary();}
}
function emDrawLibrary(g,w){
  label(g,'Sua biblioteca',16,66,17,palette.text,true);
  emTabs(g,'library',[['library_recipes','Presets'],['library_files','Arquivos']],emLibraryMode,16,103,w-32,34,function(n){
    emLibraryMode=n;emRefreshLibrary();
  },false);
  if(!emLibraryCount){
    box(g,16,158,w-32,181,12,palette.card);
    box(g,w/2-21,182,42,42,12,palette.tint);
    icon(g,emLibraryMode?'layers':'save',w/2-11,192,22,palette.accent);
    emCenter(g,emLibraryMode?'Nenhum arquivo adicionado':'Nenhum preset salvo',16,234,w-32,23,13,palette.text,true);
    emCenter(g,emLibraryMode?'Adicione uma imagem, um vídeo':'Em Animar, escolha um preset e use',18,266,w-36,17,11,palette.muted,false);
    emCenter(g,emLibraryMode?'ou um áudio do seu computador.':'o ícone de salvar no canto superior.',18,284,w-36,17,11,palette.muted,false);
    if(emLibraryMode)button(g,'library_add','Adicionar arquivo','plus',16,360,w-32,36,emAddFile,false,true);
    else button(g,'library_explore','Explorar presets','play',16,360,w-32,36,function(){emNavigate(0);if(countMode)animateMode(0);},false,true);
    return;
  }
  button(g,'library_use',emLibraryMode?'Importar selecionado':'Carregar preset','play',16,362,w-32,34,emUseLibrary,false,true);
  if(emLibraryMode)button(g,'library_add','Adicionar arquivo','plus',16,404,w-32,30,emAddFile);
  else emCenter(g,'Use o ícone de salvar em Animar.',16,404,w-32,30,11,palette.muted,false);
  button(g,'library_remove','Remover da lista',null,16,441,w-32,27,function(){
    var i=emLibrary.selection?emLibrary.selection.index:-1;if(i<0)return;
    if(emLibraryMode)emMediaRemove(i);else{emSaved.splice(i,1);emPersist('recipes',emSaved);}
    emRefreshLibrary();
  });
}

function emDrawTools(g,w){
  if(emTool===6||emTool===7){emDrawSpecial(g,w);return;}
  if(emTool===1){drawCurves(g,w);return;}if(emTool===2){drawLayout(g,w);return;}if(emTool===3||emTool===4){drawLayers(g,w);for(var h=0;h<hits.length;h++){if(hits[h].id==='project')hits[h].fn=function(){emNavigate(4,4);};if(hits[h].id==='project_back')hits[h].fn=function(){emNavigate(4,3);};}return;}
  if(emTool===5){
    label(g,'Keyframes',16,66,17,palette.text,true);label(g,'Escolha uma ação para as chaves.',16,112,12,palette.muted);
    var actions=[['Inverter','reverse'],['Clonar na agulha','clone'],['Início na agulha','alignStart'],['Fim na agulha','alignEnd'],['Copiar curva','copyEase'],['Colar curva','pasteEase']],cw=(w-40)/2;
    for(var i=0;i<actions.length;i++)(function(n){button(g,'key_'+actions[n][1],actions[n][0],null,16+n%2*(cw+8),146+Math.floor(n/2)*48,cw,38,function(){emKeyAction(actions[n][1]);});})(i);
    label(g,'Deslocamento em segundos (+ / −)',16,310,11,palette.muted);
    button(g,'key_shift','Deslocar selecionadas','arrow',16,380,w-32,38,function(){emKeyAction('shift',emShift.text);},false,true);return;
  }
  label(g,'Ferramentas',16,60,17,palette.text,true);
  var list=[
    ['Curvas','curve','Ajuste a velocidade entre chaves'],
    ['Posicionar','anchor','Mude a âncora ou alinhe camadas'],
    ['Camadas','stairs','Escalone, renomeie ou duplique'],
    ['Projeto','layers','Organize os arquivos em pastas'],
    ['Keyframes','copy','Inverta, copie ou mova chaves'],
    ['Texto em série','text','Anime letras ou palavras'],
    ['Transições','arrow','Crie uma passagem entre clipes']
  ];
  var extra=Math.min(10,Math.max(0,Math.floor((canvas.size.height-560)/7)));
  for(var j=0;j<list.length;j++)(function(n){
    var y=94+n*(46+extra),item=list[n],id='tool_'+(n+1),hot=emHover(id),mid=Math.round(y+21+extra/2);
    box(g,16,y,w-32,42+extra,9,emMix(palette.card,palette.accent,hot*.08),hot?emMix(palette.card,palette.accent,hot*.7):null);
    icon(g,item[1],27,mid-9,18,palette.accent);
    label(g,item[0],55,mid-16,12,palette.text,true,w-94);
    label(g,item[2],55,mid+1,10.5,palette.muted,false,w-94);
    icon(g,'right',w-40+2*hot,mid-7,14,hot?palette.accent:palette.muted);
    hit(id,16,y,w-32,42+extra,function(){emNavigate(4,n+1);},item[2]);
  })(j);
  button(g,'motion_pref',emMotionOn?'Movimento dos menus · ligado':'Movimento dos menus · reduzido',null,16,429+7*extra,w-32,31,emSwitchMotion,emMotionOn);
}
draw=function(){
  drawCount++;theme();emActiveFrame=false;
  var g=canvas.graphics,w=canvas.size.width,h=canvas.size.height;hits=[];
  box(g,0,0,w,h,0,palette.bg);emHeader(g,w);
  if(emPage===0)drawAnimate(g,w,h);
  else if(emPage===1)emDrawEdit(g,w);
  else if(emPage===2)emDrawCreate(g,w);
  else if(emPage===3)emDrawLibrary(g,w);
  else emDrawTools(g,w);
  emNotice(g,w,h);emNav(g,w,h);
};

canvas.onDraw=draw;

function emDrawSpecial(g,w){
 var series=emTool===6;label(g,series?'Texto em série':'Transições de corte',16,66,17,palette.text,true);
 label(g,series?'Selecione uma camada de texto.':'Camada de transição independente.',16,112,11,palette.muted,false,w-32);
 label(g,series?'Dividir texto':'Tipo de transição',16,134,11,palette.muted);
 label(g,series?'Movimento':'Direção da cortina',16,186,11,palette.muted);
 label(g,series?'Quando animar':'Posição',16,238,11,palette.muted);
 label(g,'Duração (s)',16,290,11,palette.muted);if(!series)label(g,'Cor da cortina',w/2+4,290,11,palette.muted);
 if(series){button(g,'series_apply','Aplicar sequência','text',16,366,w-32,38,function(){emTextSequence({unit:emSeriesUnit.selection.index?'words':'characters',preset:emTypeStyles[emSeriesPreset.selection.index].preset,mode:['in','out','both'][emSeriesMode.selection.index],duration:Number(emSpecialDuration.text.replace(',','.'))});},false,true);
 button(g,'series_remove','Remover sequências','reset',16,416,w-32,32,emRemoveTextSequences);}
 else{label(g,'No corte: selecione os dois clipes.',16,356,11,palette.muted,false,w-32);button(g,'transition_apply','Criar transição','arrow',16,396,w-32,38,function(){var hex=String(emTransitionColor.text).replace('#','');if(!/^[0-9a-f]{6}$/i.test(hex)){say('Use seis dígitos na cor HEX.');return;}emCreateTransition({kind:['wipe','flash','dip'][emTransitionKind.selection.index],direction:['left','right','up','down'][emTransitionDir.selection.index],at:emTransitionAt.selection.index?'cursor':'cut',duration:Number(emSpecialDuration.text.replace(',','.')),color:[parseInt(hex.slice(0,2),16)/255,parseInt(hex.slice(2,4),16)/255,parseInt(hex.slice(4,6),16)/255]});},false,true);}
}

  if(!globalThis.__EdyMotionInstances)globalThis.__EdyMotionInstances={};
  var instanceId='em'+Date.now()+'_'+Math.floor(Math.random()*1000000);
  var emTaskCode='globalThis.__EdyMotionInstances["'+instanceId+'"]&&globalThis.__EdyMotionInstances["'+instanceId+'"]()';
  function emStopFrames(){
    if(emMotionTask!==null){app.cancelTask(emMotionTask);emMotionTask=null;}
  }
  globalThis.__EdyMotionInstances[instanceId]=function(){
    theme();
    if(emPage===0||emPage===1||emPage===4)selection();
    var playing=previewing();
    if(previewUntil&&!playing){previewUntil=0;dirty=true;}
    if(emToastUntil&&Date.now()>=emToastUntil){emToastUntil=0;if(emHoverTip)dirty=true;}
    if(dirty||playing||emMotionTask!==null){dirty=false;canvas.notify('onDraw');}
    if(!emActiveFrame)emStopFrames();
  };
  emBindEvents();
  category.helpTip='Filtrar os presets por categoria';
  emTemplateColor.helpTip=emTransitionColor.helpTip='Cor em seis dígitos, como FF6614';
  countStart.helpTip='Número inicial';countEnd.helpTip='Número final';
  fillList(objState);fillList(textState);loadCurves();theme();layout();
  ui.onResize=ui.onResizing=layout;
  var task=app.scheduleTask(emTaskCode,120,true);
  ui.onClose=function(){emStopFrames();app.cancelTask(task);delete globalThis.__EdyMotionInstances[instanceId];};
  if(ui instanceof Window)ui.show();else ui.layout.layout(true);
  layout();
})(this);
