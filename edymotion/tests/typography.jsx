// Verify the actual EffectCraft animator stack and the thumbnail endpoints independently.
(function(){
  var checks=0,seen={},co=app.project.items.addComp('EdyMotion typography',640,360,1,8,30);
  co.openInViewer();
  function check(ok,label){if(!ok)throw Error('Typography / '+label);checks++;}
  for(var i=0;i<emTypeStyles.length;i++){
    var style=emTypeStyles[i],id=style.preset;
    check(!seen[id]&&style.name.length<=13,id+' identificador ou rótulo');seen[id]=true;
    var text='AÇÃO 50% OFF',layer=co.layers.addText(text);layer.inPoint=1;layer.outPoint=7;layer.selected=true;co.time=4;
    var opts={preset:id,unit:style.unit,mode:'both',duration:.75,force:i%2 ? .7 : 1.4};
    var applied=emTextSequence(opts),size=style.pulse?2:1;
    check(applied&&applied.animators.length===size*2,id+' / '+message);
    check(emSequenceSource(layer).value.text===text,id+' mantém o texto original');
    for(var n=0;n<applied.animators.length;n++){
      var anim=applied.animators[n],sel=anim.property('ADBE Text Selectors').property(1);
      var exit=n>=size,pulse=n%size===1,adv=sel.property('advanced');
      var path=style.width?'ADBE Text Percent Offset':exit?'ADBE Text Percent End':'ADBE Text Percent Start';
      var prop=sel.property(path),begin=exit?6.25:1;
      check(adv.property('basedOn').value===(style.unit==='words'?3:1)&&adv.property('shape').value===(pulse?4:style.width?(exit?3:2):1),id+' seletor '+n);
      check(prop.numKeys===2&&prop.keyTime(1)===begin&&prop.keyTime(2)===begin+.75&&prop.keyValue(1)<=0&&prop.keyValue(2)>=100,id+' limites '+n);
      if(!pulse){
        var props=anim.property('ADBE Text Animator Properties');
        check(props.property('ADBE Text Opacity').value===0&&(!style.width||props.numProperties>=2||style.pulse),id+' propriedades '+n);
        var hidden=emTypeSample(style,2,5,exit?1:0,exit,opts.force),neutral=emTypeSample(style,2,5,exit?0:1,exit,opts.force);
        check(hidden.o===0&&neutral.o===1&&neutral.s===1&&neutral.r===0&&neutral.y===0&&neutral.x===0,id+' limites da prévia '+n);
      }
    }
    check(!emTextSequence(opts)&&emSequenceGroup(layer).numProperties===size*2,id+' bloqueia duplicação');
    check(emRemoveTextSequences()&&emSequenceGroup(layer).numProperties===0,id+' remove todos os seletores');
    layer.remove();
  }
  var extra=co.layers.addText('Teste');extra.selected=true;
  check(!emTextSequence({preset:'unknown'})&&!emTextSequence({force:2.1})&&emSequenceGroup(extra).numProperties===0,'rejeita opções inválidas');
  extra.remove();
  writeLn('Typography checks: '+checks);
})();
