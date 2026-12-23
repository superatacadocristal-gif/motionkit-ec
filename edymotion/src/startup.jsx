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
