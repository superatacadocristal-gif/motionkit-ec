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
