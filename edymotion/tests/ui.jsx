// Exercise the live navigation callbacks using the same control rectangles as the panel.
(function(){
  var checks=0, width, height, screen;
  var presets=[search,category,duration,strength], counter=[countStart,countEnd,countDuration];
  var create=[emTemplate,emTitle,emSubtitle,emTemplateDuration,emTemplateColor];
  var series=[emSeriesUnit,emSeriesPreset,emSeriesMode,emSpecialDuration];
  var cuts=[emTransitionKind,emTransitionDir,emTransitionAt,emTransitionColor,emSpecialDuration];
  var fields=presets.concat(counter,emExtraFields);
  function check(ok,why){
    if(!ok)throw Error('UI '+width+'×'+height+' / '+screen+' / '+why);
    checks++;
  }
  function find(id){
    for(var i=0;i<hits.length;i++)if(hits[i].id===id)return hits[i];
    throw Error('UI '+screen+' / controle ausente: '+id);
  }
  function click(id){find(id).fn();draw();}
  function inspect(name,expected,action){
    screen=name;
    check(canvas.size.width===width&&canvas.size.height===height,'área útil mudou durante a navegação');
    for(var n=0;n<5;n++)find('page_'+n);
    find(action);
    var rects=hits.slice(0);
    for(var j=0;j<fields.length;j++){
      var f=fields[j],label=f.name||('campo '+j);
      if(!!f.visible!==(expected.indexOf(f)>=0))throw Error('UI '+screen+' / visibilidade de '+label);
      if(!f.visible)continue;
      var b=f.bounds;
      rects.push({id:label,x:b[0],y:b[1],w:b[2]-b[0],h:b[3]-b[1]});
    }
    checks++;
    for(var a=0;a<rects.length;a++){
      var r=rects[a];
      if(!(r.x>=0&&r.y>=0&&r.w>0&&r.h>0&&r.x+r.w<=width+.01&&r.y+r.h<=height+.01))
        throw Error('UI '+screen+' / fora da área: '+r.id);
      for(var k=0;k<a;k++){
        var q=rects[k];
        if(Math.min(r.x+r.w,q.x+q.w)-Math.max(r.x,q.x)>.5 &&
           Math.min(r.y+r.h,q.y+q.h)-Math.max(r.y,q.y)>.5)
          throw Error('UI '+screen+' / sobreposição: '+r.id+' + '+q.id);
      }
    }
    checks++;
  }
  search.text='';emFavoriteOnly=false;
  for(var size=0;size<2;size++){
    width=size?380:280;height=size?700:560;
    ui.size=[width+12,height+12];emNavigate(0);layout();draw();
    for(var m=0;m<2;m++){
      click(m?'texts':'objects');
      for(var s=0;s<4;s++){click('section_'+s);inspect((m?'Texto ':'Objeto ')+s,presets,'apply');}
      click('section_0');search.text='deslizar';fillList(current());draw();click('preset_0');inspect('Direções',presets,'direction_3');search.text='';fillList(current());draw();
    }
    click('counter');inspect('Contador',counter,'apply_counter');
    click('page_1');inspect('Editar',[emEditDuration],'retime');
    click('page_2');inspect('Criar',create,'create_template');
    click('page_3');click('library_recipes');var saved=emSaved;
    emSaved=[];emRefreshLibrary();draw();inspect('Biblioteca vazia',[],'library_explore');
    emSaved=[{name:'Teste'}];emRefreshLibrary();draw();inspect('Presets pessoais',[emLibrary],'library_use');emSaved=saved;
    click('library_files');inspect('Mídia',emLibraryCount?[emLibrary]:[],'library_add');
    click('page_4');inspect('Mais',[],'tool_7');
    var actions=['','apply_curve','anchor_4','stagger','project_apply','key_shift','series_apply','transition_apply'];
    for(var t=1;t<=7;t++){
      click('tool_'+t);inspect('Ferramenta '+t,t===5?[emShift]:t===6?series:t===7?cuts:[],actions[t]);
      if(t===2){click('align_mode');inspect('Alinhar',[],'anchor_4');click('anchor_mode');}
      if(t===4){click('scope_root');inspect('Só na raiz',[],'project_scan');click('scope_all');}
      click('tools_back');find('tool_'+t);
    }
    click('page_0');click('objects');inspect('Retorno a Animar',presets,'apply');
  }
  emMotionOn=true;emSlide={};emNavigate(0);draw();
  var target=find('page_4');
  emHandleClick({clientX:target.x+1,clientY:target.y+1});
  check(emPage===4&&emSlide.nav.to===4&&emMotionTask!==null,'clique inicia transição');
  emSlide.nav.start=Date.now()-80;
  var at=emSlideTo('nav',4);
  check(at>0&&at<4,'indicador em movimento');
  emSlide.nav.start-=250;globalThis.__EdyMotionInstances[instanceId]();
  check(emMotionTask===null&&emSlide.nav.from===4,'timer encerrado');
  emSetHover(find('tool_1'));draw();
  check(emHoverTip.indexOf('velocidade')>=0&&emMotionTask!==null,'dica de ferramenta');
  emHoverStart-=200;globalThis.__EdyMotionInstances[instanceId]();
  check(emMotionTask===null,'hover em repouso');
  emSetHover(null);emHoverStart-=200;globalThis.__EdyMotionInstances[instanceId]();
  click('motion_pref');target=find('page_0');emHandleClick({clientX:target.x+1,clientY:target.y+1});
  check(!emMotionOn&&emSlide.nav.from===0&&emMotionTask===null,'modo reduzido');
  click('preview');check(previewing(),'prévia no modo reduzido');click('preview');
  emSwitchMotion();
  click('section_0');click('next');
  var st=current(),idx=st.selected;
  check(idx===st.offset&&idx===6,'a página mantém o preset selecionado visível');
  var fav=emFavorites.slice(0);click('favorite');
  check(st.selected===idx,'favoritar preserva seleção');
  emFavorites=fav;emPersist('favorites',fav);
  check(find('save_recipe').tip.indexOf('Salvar')>=0,'atalho de salvar identificado');
  search.text='salto diagonal';fillList(st);
  check(st.visible.length>0&&emPresetName(chosen(st))==='Salto diagonal','busca pelo nome exibido');
  draw();check(find('preset_0').tip.indexOf('Salto diagonal')===0,'nome do cartão e da dica');
  search.text='';fillList(st);

  writeLn('UI checks: '+checks);
})();
