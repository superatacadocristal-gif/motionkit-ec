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

