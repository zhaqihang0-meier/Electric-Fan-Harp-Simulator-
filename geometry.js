// Model coordinates use the DWG's 20-unit radius, positive Y up.
// P is inferred from the regular spacing, not a fractional number of holes.
// Low disc = 和音2 (mounted); high disc = 和音1 (laser cutter).
const lowOctave=[9,9.5,10,32/3,34/3,12,12.75,13.5,14.25,15,16,17]
const middleOctave=lowOctave.map(n=>n*2)
function harmonyDesign(periods,duty,phase,height){
  return {periods,holes:periods.map(Math.floor),first:5.7,pitch:14.1,height,
    radius:170,bore:8,duty,phase}
}
const designs = {
  dwg: {holes:[24,27,30,32,36,40,45,48], first:8, pitch:12, height:.8, radius:20, bore:.2},
  // Ø340 mm, 2 mm outer margin and gaps, eight 11.5 mm lanes.
  book: {holes:[18,24,27,30,32,36,40,48], first:62*20/170, pitch:108*20/170,
         height:11.5/13.5, radius:170, bore:8},
  chord1:harmonyDesign([...middleOctave,36,38,40,43,45,48,51,54,57,60,64,68],.5,0,.68),
  chord2:harmonyDesign([...lowOctave,...middleOctave],1/3,-87,.74)
}
const tau = Math.PI*2
const fmt = n=>+n.toFixed(8)
function tracks(holes,duty,design=designs.dwg,uniform=new Set()){
  const pitch=design.pitch/holes.length
  return holes.map((n,i)=>{
    const inner=design.first+i*pitch
    const offset=design===designs.dwg && holes.length===8 ? [0,0,0,2,0,1,0,0][i]/3 : 0
    const periods=design.periods && !uniform.has(i) && design.holes[i]===n ? design.periods[i] : n
    const phase=design.periods?(design.phase+15*i)*tau/360:0
    return {inner,outer:inner+design.height*pitch,n,offset,duty,pitch,periods,phase}
  })
}
function slots(rings,visit){
  for(const {inner,outer,n,offset,duty,periods,phase} of rings){
    const step=tau/periods
    for(let j=0;j<n;j++){
      // Wrap the leftover angle into the first slot. The last web stays intact.
      const a=phase+step*(j+offset)
      visit(inner,outer,j===0?a-step*(periods-n):a,a+step*duty)
    }
  }
}
// All mounting dimensions and coordinates are millimetres, Y positive upwards.
function mountPattern(distance,diameter){
  const x=distance*Math.sqrt(3)/2
  return [[0,distance],[x,-distance/2],[-x,-distance/2]]
    .map(([cx,cy])=>({x:cx,y:cy,r:diameter/2}))
}
function mountError(distance,diameter,bore,innerRadius){
  if(!(distance>0 && diameter>0))return t('positive')
  if(distance<=(bore+diameter)/2)return t('hub')
  if(distance*Math.sqrt(3)<=diameter)return t('overlap')
  if(distance+diameter/2>=innerRadius)return t('slots')
  return ''
}
function contour(rings,R,D,mounts=[]){
  let path=''
  const point=(r,a)=>fmt(r*Math.cos(a))+' '+fmt(-r*Math.sin(a))
  slots(rings,(i,o,a,b)=>{
    const large=+(b-a>Math.PI)
    path+='M'+point(i,a)+'L'+point(o,a)+'A'+o+' '+o+' 0 '+large+' 0 '+point(o,b)+'L'+point(i,b)+'A'+i+' '+i+' 0 '+large+' 1 '+point(i,a)+'Z'
  })
  const extra=mounts.map(({x,y,r})=>
    `<circle cx="${fmt(x*20/R)}" cy="${fmt(-y*20/R)}" r="${fmt(r*20/R)}"/>`).join('')
  return '<svg xmlns="http://www.w3.org/2000/svg" width="'+2*R+'mm" height="'+2*R+'mm" viewBox="-20 -20 40 40" fill="none" stroke="black" stroke-width=".022"><circle r="20"/><circle r="'+fmt(D*10/R)+'"/>'+extra+'<path d="'+path+'"/></svg>'
}
function dxf(rings,R,D,mounts=[]){
  // Store the model-space view too. AutoCAD can otherwise open at an
  // unrelated scale, even when all entities have valid coordinates.
  const seed=(258+mounts.length+rings.reduce((sum,r)=>sum+r.n,0)).toString(16).toUpperCase()
  const data=[
    0,'SECTION',2,'HEADER',9,'$ACADVER',1,'AC1015',9,'$HANDSEED',5,seed,
    9,'$INSUNITS',70,4,9,'$MEASUREMENT',70,1,9,'$TILEMODE',70,1,
    9,'$EXTMIN',10,-R,20,-R,30,0,9,'$EXTMAX',10,R,20,R,30,0,
    9,'$LIMMIN',10,-R,20,-R,9,'$LIMMAX',10,R,20,R,0,'ENDSEC',
    0,'SECTION',2,'TABLES',
    0,'TABLE',2,'VPORT',5,'8',330,'0',100,'AcDbSymbolTable',70,1,
    0,'VPORT',5,'2F',330,'8',100,'AcDbSymbolTableRecord',100,'AcDbViewportTableRecord',
    2,'*Active',70,0,10,0,20,0,11,1,21,1,12,0,22,0,13,0,23,0,
    14,1,24,1,15,10,25,10,16,0,26,0,36,1,17,0,27,0,37,0,
    40,fmt(2.3*R),41,1.34,42,50,43,0,44,0,50,0,51,0,
    71,0,72,1000,73,1,74,3,75,0,76,0,77,0,78,0,281,0,65,1,
    110,0,120,0,130,0,111,1,121,0,131,0,112,0,122,1,132,0,79,0,146,0,
    0,'ENDTAB',...cadTables
  ]
  let handle=256
  function entity(type,layer,subclass){
    data.push(0,type,5,(handle++).toString(16).toUpperCase(),330,'17',100,'AcDbEntity',8,layer,100,subclass)
  }
  for(const {x,y,r} of [{x:0,y:0,r:R},{x:0,y:0,r:D/2},...mounts]){
    entity('CIRCLE','0','AcDbCircle')
    data.push(10,fmt(x),20,fmt(y),30,0,40,fmt(r))
  }
  slots(rings,(i,o,a,b)=>{
    // Closed polyline with exact circular bulges on the outer and inner edges.
    entity('LWPOLYLINE','0','AcDbPolyline')
    data.push(90,4,70,1)
    const bulge=Math.tan((b-a)/4)
    for(const [r,t,k] of [[i,a,0],[o,a,bulge],[o,b,0],[i,b,-bulge]]){
      data.push(10,fmt(R*r*Math.cos(t)/20),20,fmt(R*r*Math.sin(t)/20),42,fmt(k))
    }
  })
  return [...data,...cadObjects,''].join('\r\n')
}

// Standard R2000 tables, space blocks and layout dictionaries from an empty
// millimetre drawing (ezdxf 1.4.5). Model space owner 17, viewport 2F.
const cadTables=[
  [0,"TABLE",2,"LTYPE",5,"2",330,"0",100,"AcDbSymbolTable",70,"3"],
  [0,"LTYPE",5,"24",330,"2",100,"AcDbSymbolTableRecord",100,"AcDbLinetypeTableRecord",2,"ByBlock",70,"0",3,"",72,"65",73,"0",40,"0.0"],
  [0,"LTYPE",5,"25",330,"2",100,"AcDbSymbolTableRecord",100,"AcDbLinetypeTableRecord",2,"ByLayer",70,"0",3,"",72,"65",73,"0",40,"0.0"],
  [0,"LTYPE",5,"26",330,"2",100,"AcDbSymbolTableRecord",100,"AcDbLinetypeTableRecord",2,"Continuous",70,"0",3,"",72,"65",73,"0",40,"0.0"],
  [0,"ENDTAB"],
  [0,"TABLE",2,"LAYER",5,"1",330,"0",100,"AcDbSymbolTable",70,"2"],
  [0,"LAYER",5,"27",330,"1",100,"AcDbSymbolTableRecord",100,"AcDbLayerTableRecord",2,"0",70,"0",62,"7",6,"Continuous",370,"-3",390,"13"],
  [0,"LAYER",5,"28",330,"1",100,"AcDbSymbolTableRecord",100,"AcDbLayerTableRecord",2,"Defpoints",70,"0",62,"7",6,"Continuous",290,"0",370,"-3",390,"13"],
  [0,"ENDTAB"],
  [0,"TABLE",2,"STYLE",5,"5",330,"0",100,"AcDbSymbolTable",70,"1"],
  [0,"STYLE",5,"29",330,"5",100,"AcDbSymbolTableRecord",100,"AcDbTextStyleTableRecord",2,"Standard",70,"0",40,"0.0",41,"1.0",50,"0.0",71,"0",42,"2.5",3,"txt",4,""],
  [0,"ENDTAB"],
  [0,"TABLE",2,"VIEW",5,"7",330,"0",100,"AcDbSymbolTable",70,"0"],
  [0,"ENDTAB"],
  [0,"TABLE",2,"UCS",5,"6",330,"0",100,"AcDbSymbolTable",70,"0"],
  [0,"ENDTAB"],
  [0,"TABLE",2,"APPID",5,"3",330,"0",100,"AcDbSymbolTable",70,"3"],
  [0,"APPID",5,"2A",330,"3",100,"AcDbSymbolTableRecord",100,"AcDbRegAppTableRecord",2,"ACAD",70,"0"],
  [0,"APPID",5,"30",330,"3",100,"AcDbSymbolTableRecord",100,"AcDbRegAppTableRecord",2,"HATCHBACKGROUNDCOLOR",70,"0"],
  [0,"APPID",5,"31",330,"3",100,"AcDbSymbolTableRecord",100,"AcDbRegAppTableRecord",2,"EZDXF",70,"0"],
  [0,"ENDTAB"],
  [0,"TABLE",2,"DIMSTYLE",5,"4",330,"0",100,"AcDbSymbolTable",70,"1",100,"AcDbDimStyleTable"],
  [0,"DIMSTYLE",105,"2B",330,"4",100,"AcDbSymbolTableRecord",100,"AcDbDimStyleTableRecord",2,"Standard",70,"0",3,"",4,"",40,"1.0",41,"2.5",42,"0.625",43,"3.75",44,"1.25",45,"0.0",46,"0.0",47,"0.0",48,"0.0",140,"2.5",141,"2.5",142,"0.0",143,"0.03937007874",144,"1.0",145,"0.0",146,"1.0",147,"0.625",148,"0.0",71,"0",72,"0",73,"0",74,"0",75,"0",76,"0",77,"1",78,"8",79,"3",170,"0",171,"3",172,"1",173,"0",174,"0",175,"0",176,"0",177,"0",178,"0",179,"2",271,"2",272,"2",273,"2",274,"3",275,"0",276,"0",277,"2",278,"44",279,"0",280,"0",281,"0",282,"0",283,"0",284,"8",285,"0",286,"0",288,"0",289,"3",371,"-2",372,"-2"],
  [0,"ENDTAB"],
  [0,"TABLE",2,"BLOCK_RECORD",5,"9",330,"0",100,"AcDbSymbolTable",70,"2"],
  [0,"BLOCK_RECORD",5,"17",330,"9",100,"AcDbSymbolTableRecord",100,"AcDbBlockTableRecord",2,"*Model_Space",340,"1A"],
  [0,"BLOCK_RECORD",5,"1B",330,"9",100,"AcDbSymbolTableRecord",100,"AcDbBlockTableRecord",2,"*Paper_Space",340,"1E"],
  [0,"ENDTAB"],
  [0,"ENDSEC"],
  [0,"SECTION",2,"BLOCKS"],
  [0,"BLOCK",5,"18",330,"17",100,"AcDbEntity",8,"0",100,"AcDbBlockBegin",2,"*Model_Space",70,"0",10,"0.0",20,"0.0",30,"0.0",3,"*Model_Space",1,""],
  [0,"ENDBLK",5,"19",330,"17",100,"AcDbEntity",8,"0",100,"AcDbBlockEnd"],
  [0,"BLOCK",5,"1C",330,"1B",100,"AcDbEntity",8,"0",100,"AcDbBlockBegin",2,"*Paper_Space",70,"0",10,"0.0",20,"0.0",30,"0.0",3,"*Paper_Space",1,""],
  [0,"ENDBLK",5,"1D",330,"1B",100,"AcDbEntity",8,"0",100,"AcDbBlockEnd"],
  [0,"ENDSEC"],
  [0,"SECTION",2,"ENTITIES"]
].flat()
const cadObjects=[
  [0,"ENDSEC"],
  [0,"SECTION",2,"OBJECTS"],
  [0,"DICTIONARY",5,"A",330,"0",100,"AcDbDictionary",281,"1",3,"ACAD_COLOR",350,"B",3,"ACAD_GROUP",350,"C",3,"ACAD_LAYOUT",350,"D",3,"ACAD_MATERIAL",350,"E",3,"ACAD_MLEADERSTYLE",350,"F",3,"ACAD_MLINESTYLE",350,"10",3,"ACAD_PLOTSETTINGS",350,"11",3,"ACAD_PLOTSTYLENAME",350,"12",3,"ACAD_SCALELIST",350,"14",3,"ACAD_TABLESTYLE",350,"15",3,"ACAD_VISUALSTYLE",350,"16",3,"EZDXF_META",350,"2D"],
  [0,"DICTIONARY",5,"B",330,"A",100,"AcDbDictionary",281,"1"],
  [0,"DICTIONARY",5,"C",330,"A",100,"AcDbDictionary",281,"1"],
  [0,"DICTIONARY",5,"D",330,"A",100,"AcDbDictionary",281,"1",3,"Model",350,"1A",3,"Layout1",350,"1E"],
  [0,"DICTIONARY",5,"E",330,"A",100,"AcDbDictionary",281,"1",3,"ByBlock",350,"1F",3,"ByLayer",350,"20",3,"Global",350,"21"],
  [0,"DICTIONARY",5,"F",330,"A",100,"AcDbDictionary",281,"1",3,"Standard",350,"2C"],
  [0,"DICTIONARY",5,"10",330,"A",100,"AcDbDictionary",281,"1",3,"Standard",350,"22"],
  [0,"DICTIONARY",5,"11",330,"A",100,"AcDbDictionary",281,"1"],
  [0,"ACDBDICTIONARYWDFLT",5,"12",330,"A",100,"AcDbDictionary",281,"1",3,"Normal",350,"13",100,"AcDbDictionaryWithDefault",340,"13"],
  [0,"ACDBPLACEHOLDER",5,"13",330,"12"],
  [0,"DICTIONARY",5,"14",330,"A",100,"AcDbDictionary",281,"1"],
  [0,"DICTIONARY",5,"15",330,"A",100,"AcDbDictionary",281,"1"],
  [0,"DICTIONARY",5,"16",330,"A",100,"AcDbDictionary",281,"1"],
  [0,"LAYOUT",5,"1A",330,"D",100,"AcDbPlotSettings",1,"",4,"A3",6,"",40,"7.5",41,"20.0",42,"7.5",43,"20.0",44,"420.0",45,"297.0",46,"0.0",47,"0.0",48,"0.0",49,"0.0",140,"0.0",141,"0.0",142,"1.0",143,"1.0",70,"1024",72,"1",73,"0",74,"5",7,"",75,"16",76,"0",77,"2",78,"300",147,"1.0",148,"0.0",149,"0.0",100,"AcDbLayout",1,"Model",70,"1",71,"0",10,"0.0",20,"0.0",11,"420.0",21,"297.0",12,"0.0",22,"0.0",32,"0.0",14,"1e+20",24,"1e+20",34,"1e+20",15,"-1e+20",25,"-1e+20",35,"-1e+20",146,"0.0",13,"0.0",23,"0.0",33,"0.0",16,"1.0",26,"0.0",36,"0.0",17,"0.0",27,"1.0",37,"0.0",76,"1",330,"17"],
  [0,"LAYOUT",5,"1E",330,"D",100,"AcDbPlotSettings",1,"",4,"A3",6,"",40,"7.5",41,"20.0",42,"7.5",43,"20.0",44,"420.0",45,"297.0",46,"0.0",47,"0.0",48,"0.0",49,"0.0",140,"0.0",141,"0.0",142,"1.0",143,"1.0",70,"0",72,"1",73,"0",74,"5",7,"",75,"16",76,"0",77,"2",78,"300",147,"1.0",148,"0.0",149,"0.0",100,"AcDbLayout",1,"Layout1",70,"1",71,"1",10,"0.0",20,"0.0",11,"420.0",21,"297.0",12,"0.0",22,"0.0",32,"0.0",14,"1e+20",24,"1e+20",34,"1e+20",15,"-1e+20",25,"-1e+20",35,"-1e+20",146,"0.0",13,"0.0",23,"0.0",33,"0.0",16,"1.0",26,"0.0",36,"0.0",17,"0.0",27,"1.0",37,"0.0",76,"1",330,"1B"],
  [0,"MATERIAL",5,"1F",102,"{ACAD_REACTORS",330,"E",102,"}",330,"E",100,"AcDbMaterial",1,"ByBlock",2,"",70,"0",40,"1.0",71,"1",41,"1.0",91,"-1023410177",42,"1.0",72,"1",3,"",73,"1",74,"1",75,"1",44,"0.5",73,"0",45,"1.0",46,"1.0",77,"1",4,"",78,"1",79,"1",170,"1",48,"1.0",171,"1",6,"",172,"1",173,"1",174,"1",140,"1.0",141,"1.0",175,"1",7,"",176,"1",177,"1",178,"1",143,"1.0",179,"1",8,"",270,"1",271,"1",272,"1",145,"1.0",146,"1.0",273,"1",9,"",274,"1",275,"1",276,"1",42,"1.0",72,"1",3,"",73,"1",74,"1",75,"1",94,"63"],
  [0,"MATERIAL",5,"20",102,"{ACAD_REACTORS",330,"E",102,"}",330,"E",100,"AcDbMaterial",1,"ByLayer",2,"",70,"0",40,"1.0",71,"1",41,"1.0",91,"-1023410177",42,"1.0",72,"1",3,"",73,"1",74,"1",75,"1",44,"0.5",73,"0",45,"1.0",46,"1.0",77,"1",4,"",78,"1",79,"1",170,"1",48,"1.0",171,"1",6,"",172,"1",173,"1",174,"1",140,"1.0",141,"1.0",175,"1",7,"",176,"1",177,"1",178,"1",143,"1.0",179,"1",8,"",270,"1",271,"1",272,"1",145,"1.0",146,"1.0",273,"1",9,"",274,"1",275,"1",276,"1",42,"1.0",72,"1",3,"",73,"1",74,"1",75,"1",94,"63"],
  [0,"MATERIAL",5,"21",102,"{ACAD_REACTORS",330,"E",102,"}",330,"E",100,"AcDbMaterial",1,"Global",2,"",70,"0",40,"1.0",71,"1",41,"1.0",91,"-1023410177",42,"1.0",72,"1",3,"",73,"1",74,"1",75,"1",44,"0.5",73,"0",45,"1.0",46,"1.0",77,"1",4,"",78,"1",79,"1",170,"1",48,"1.0",171,"1",6,"",172,"1",173,"1",174,"1",140,"1.0",141,"1.0",175,"1",7,"",176,"1",177,"1",178,"1",143,"1.0",179,"1",8,"",270,"1",271,"1",272,"1",145,"1.0",146,"1.0",273,"1",9,"",274,"1",275,"1",276,"1",42,"1.0",72,"1",3,"",73,"1",74,"1",75,"1",94,"63"],
  [0,"MLINESTYLE",5,"22",102,"{ACAD_REACTORS",330,"10",102,"}",330,"10",100,"AcDbMlineStyle",2,"Standard",70,"0",3,"",62,"256",51,"90.0",52,"90.0",71,"2",49,"0.5",62,"256",6,"BYLAYER",49,"-0.5",62,"256",6,"BYLAYER"],
  [0,"MLEADERSTYLE",5,"2C",102,"{ACAD_REACTORS",330,"F",102,"}",330,"F",100,"AcDbMLeaderStyle",179,"2",170,"2",171,"1",172,"0",90,"2",40,"0.0",41,"0.0",173,"1",91,"-1056964608",92,"-2",290,"1",42,"2.0",291,"1",43,"8.0",3,"Standard",44,"4.0",300,"",342,"29",174,"1",175,"1",176,"0",178,"1",93,"-1056964608",45,"4.0",292,"0",297,"0",46,"4.0",94,"-1056964608",47,"1.0",49,"1.0",140,"1.0",294,"1",141,"0.0",177,"0",142,"1.0",295,"0",296,"0",143,"3.75",271,"0",272,"9",273,"9"],
  [0,"DICTIONARY",5,"2D",330,"A",100,"AcDbDictionary",280,"1",281,"1",3,"CREATED_BY_EZDXF",350,"2E",3,"WRITTEN_BY_EZDXF",350,"32"],
  [0,"DICTIONARYVAR",5,"2E",330,"2D",100,"DictionaryVariables",280,"0",1,"1.4.5"],
  [0,"DICTIONARYVAR",5,"32",330,"2D",100,"DictionaryVariables",280,"0",1,"1.4.5"],
  [0,"ENDSEC"],
  [0,"EOF"]
].flat()
