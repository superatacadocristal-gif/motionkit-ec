// Exercise the same hover, paging, selection and Apply callbacks as the real panel.
(function(){
  var checks=0,co=app.project.items.addComp('EdyMotion • navegador',640,360,1,7,30);
  co.openInViewer();
  function check(value,label){if(!value)throw Error('Navegador / '+label);checks++;}
  function find(id){for(var i=0;i<hits.length;i++)if(hits[i].id===id)return hits[i];throw Error('Controle ausente '+id);}
  function click(id){var r=find(id);emHandleClick({clientX:r.x+2,clientY:r.y+2});}
  function point(r){emSetHover(emPoint({clientX:r.x+5,clientY:r.y+5}));draw();}
  var tick=globalThis.__EdyMotionInstances[instanceId],prefs=emMotionOn;
  ui.size=[292,572];emNavigate(0);search.text='';duration.text='.65';strength.text='100';animateMode(0);setSection(current(),0);layout();draw();
  var obj=co.layers.addSolid([.3,.6,.2],'Item',60,40,1);obj.selected=true;obj.inPoint=1;obj.outPoint=6;co.time=3;
  var before=chosen(current()),another=find('preset_1');
  point(another);check(emDemo&&emDemo.preset===another.preset&&emMotionTask!==null,'prévia automática');
  check(chosen(current()).name===before.name&&co.time===3&&obj.transform.position.numKeys===0&&!emRecords(obj).length,'sem mudança na camada ou seleção');
  point(find('preset_2'));check(emDemo.preset===find('preset_2').preset,'troca ao passar o mouse');
  check(!!find('preset_5')&&!!find('apply'),'a grade não desaparece');
  emSetHover(null);emHoverStart-=300;tick();check(!emDemo&&!previewing()&&emMotionTask===null,'sair encerra a prévia');
  emMotionOn=false;point(find('preset_3'));check(!!emDemo&&emMotionTask!==null,'modo reduzido mantém prévia');
  emDemo.start-=12000;tick();check(!emDemo&&emMotionTask===null,'fim do ciclo em repouso');
  emSetHover(null);emMotionOn=prefs;point(find('preset_4'));click('next');
  check(!emDemo&&current().offset===6,'virar página interrompe a prévia');
  click('previous');click('preset_0');var chosenName=chosen(current()).name;point(find('preset_2'));click('apply');
  check(emRecords(obj).length===1&&emRecords(obj)[0].name===chosenName,'aplica o selecionado e não o demonstrado');
  check(emEditApplication('remove')&&!emRecords(obj).length,'remoção de preset novo');obj.remove();
  var seen={},counts=[],glyphs={},total=0;
  for(var t=0;t<2;t++){
    animateMode(t);var st=current();counts[t]=0;
    for(var sec=0;sec<=3;sec+=3){
      setSection(st,sec);counts[t]+=st.visible.length;
      for(var j=0;j<st.visible.length;j++){
        var p=emCatalog[st.visible[j]],key=emPresetKey(p),name=emPresetName(p);
        check(!p.style||!!t,'separação entre objetos e texto '+key);
        check(!seen[t+'/'+key],'ID estável '+key);seen[t+'/'+key]=true;
        check(emFit(canvas.graphics,name,10,false,79)===name,'rótulo cortado '+name);
        check(!!icons[emSymbol(p)],'ícone '+name);glyphs[emSymbol(p)]=true;
        if(t||!p.style)total++;
      }
    }
    setSection(st,0);
    var options=t?['Letras','Palavras']:['Impacto','Câmera','Fluido'];
    for(var c=0;c<options.length;c++){
      category.selection=c+1;category.onChange();
      check(st.visible.length>0&&chosen(st).category===options[c],'filtro '+options[c]);
    }
  }
  check(counts[0]===51&&counts[1]===67,'contagem por aba');
  check(emTypeFirst===51&&emCatalog.length===67,'67 famílias únicas');
  setSection(textState,0);draw();
  var layer=co.layers.addText('SÓ NESTA QUINTA');layer.selected=true;layer.inPoint=1;layer.outPoint=6;
  for(var k=0;k<emTypeStyles.length;k++){
    var type=emCatalog[emTypeFirst+k],unit=type.style.unit;
    search.text=emPresetName(type);search.onChanging();draw();
    check(chosen(textState)===type,'busca exata '+search.text);
    point(find('preset_0'));check(emDemo&&emDemo.preset.style.unit===unit,'prévia '+search.text);
    click('preset_0');co.time=4;click('apply');
    check(emSequenceGroup(layer).numProperties>0&&co.time===1,'aplicação por clique '+search.text+' · '+message);
    click('page_1');check(!emEditDuration.visible&&find('series_remove'),'Editar reconhece a sequência');
    click('series_remove');check(emSequenceGroup(layer).numProperties===0,'remoção em Editar');
    click('page_0');
  }
  search.text='';setSection(textState,2);draw();var oldFavorites=emFavorites.slice(0);
  emFavorites=[emPresetKey(emCatalog[emTypeFirst+1])];click('favorites_only');
  check(textState.visible.length===1&&chosen(textState).style===emTypeStyles[1],'favoritos da tipografia');
  emFavorites=oldFavorites;click('favorites_only');click('preset_1');click('apply');
  check(emSequenceGroup(layer).numProperties===4,'seletores de entrada e saída com ressalto');
  check(emRemoveTextSequences(),'limpeza final');layer.remove();
  emSetHover(null);emStopFrames();
  writeLn('Browser checks: '+checks);
})();
