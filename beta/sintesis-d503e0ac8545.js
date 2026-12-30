// Síntesis determinista para el juego y el hilo auxiliar. Misma función
// en el HTML autónomo y en la descarga local con los recursos separados.
function muestras131(tipo,tren=trenes131[tipo],hz=hz131){
 const n=hz*2,solape=960,datos=new Float32Array(n+solape)
 let seed=87371
 for(const letra of tipo)seed=(Math.imul(seed,257)+letra.charCodeAt(0))>>>0
 function azar(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/2147483648-1}
 const ciclo=Math.PI*2/hz
 if(tren?.[0]){
  // Pulsos de escape a régimen de referencia. Los bicilíndricos alternan
  // encendidos a 270° y 450°. El resto conserva el orden de cada bancada.
  const [cil,ralenti,,,caja]=tren
  const eventos=cil*Math.round(ralenti/60),periodo=n/eventos
  const carcasa=new Float32Array(1260)
  for(let i=0;i<carcasa.length;i++){
   const fase=i*ciclo,ataque=1-Math.exp(-i*.023)
   carcasa[i]=ataque*(Math.sin(fase*caja)*Math.exp(-i*.0028)+
    .54*Math.sin(fase*caja*2.15+.37)*Math.exp(-i*.004)+
    .26*Math.sin(fase*(caja*3.1+57))*Math.exp(-i*.011))
  }
  for(let k=0;k<eventos;k++){
   const ini=Math.round(periodo*(k+(cil===2&&k%2?-.25:0)+azar()*.015))
   const carga=(1+azar()*.095)*(k%cil===0?1.12:.94)
   let soplo=0
   for(let i=0;i<carcasa.length;i++){
    soplo+=(azar()-soplo)*.23
    datos[(ini+n+i)%n]+=carga*(carcasa[i]+soplo*(tipo==='diesel'?.67:.31)*Math.max(0,1-i/515))
   }
  }
 }else{
  // Cascada de tres bandas de ruido, granos de contacto amortiguados
  // y dos modos resonantes de goma alimentados por la pérdida de adherencia.
  let grave=0,medio=0,agudo=0,bloque=0,transitorio=0,q=0,j=0,u=0,v=0,coef=0,coef2=0
  const goma=tipo==='goma',piedra=tipo==='grano',caja=tipo==='engranaje'
  for(let i=0;i<datos.length;i++){
   const a=azar()
   grave+=(a-grave)*.048;medio+=(a-medio)*.19;agudo+=(a-agudo)*.57
   bloque+=(azar()*.48-bloque)*.014
   if(goma){
    if(!(i%48)){
     const f=887+105*Math.sin(i*.00041)+54*Math.sin(i*.0023)+bloque*279
     coef=1.978*Math.cos(f*ciclo);coef2=1.956*Math.cos((f*1.52+187)*ciclo)
    }
    const r=coef*q-.978121*j+(agudo-medio),s=coef2*u-.956484*v+(a-agudo)
    j=q;q=r;v=u;u=s
    datos[i]=(q*.30+u*.44+.23*medio)*(.82+1.6*bloque+.16*Math.sin(i*.0034))
   }else if(caja){
    const t=i*ciclo,fase=t*363+.3*Math.sin(t*23)
    datos[i]=.38*Math.sin(fase)+.21*Math.sin(fase*2.03)+.14*Math.sin(t*391)+.54*(agudo-grave)
   }else{
    if(azar()>(piedra?.976:.994))transitorio=1
    transitorio*=piedra?.946:.98
    if(piedra)datos[i]=(agudo-grave)*(.12+transitorio*2)+grave*.48
    else if(tipo==='viento')datos[i]=grave*.84+medio*.27+agudo*.1
    else if(tipo==='contacto')datos[i]=(medio-grave)*.78+(a-agudo)*.17+grave+.18*transitorio*agudo
    else datos[i]=medio+.12*agudo+grave*.62+transitorio*agudo*.75
   }
  }
  for(let i=0;i<solape;i++){
   const w=i/solape
   datos[i]=datos[i]*Math.sin(w*Math.PI/2)+datos[n+i]*Math.cos(w*Math.PI/2)
  }
 }
 let dc=0,max=0
 for(let i=0;i<n;i++)dc+=datos[i]/n
 for(let i=0;i<n;i++)max=Math.max(max,Math.abs(datos[i]-dc))
 const amp=.94/Math.max(.001,max)
 for(let i=0;i<n;i++)datos[i]=(datos[i]-dc)*amp
 return datos.subarray(0,n)
}
function ondaMotor60(f,anterior,hz=hz131){
 const [cil,ralenti]=f.tren,n=hz*2,y=new Float32Array(n)
 let seed=13947
 for(const a of f.id)seed=(Math.imul(seed,257)+a.charCodeAt(0))>>>0
 const azar=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2147483648-1}
 const omega=2*Math.PI/hz,industrial=f.industrial
 if(cil){
  const ciclo=cil*Math.max(1,Math.round(ralenti/60)),intervalo=n/ciclo
  const resonancia=f.resonancia
  const dura=Math.min(1536,Math.ceil(intervalo*3.1)),p=new Float32Array(dura)
  const eco=industrial?.33:.24,aspereza=industrial?.78:cil<=2?.57:.42
  for(let j=0;j<dura;j++){
   const t=j/hz,fase=omega*j*resonancia
   const entrada=(1-Math.exp(-j*.082))*(1-j/dura)
   p[j]=entrada*(Math.sin(fase+.23*Math.sin(fase))*Math.exp(-t*92)+
    eco*Math.sin(fase*2.7+.26)*Math.exp(-t*235)+.13*Math.sin(fase*4.65)*Math.exp(-t*481))
  }
  for(let i=0;i<ciclo;i++){
   const decalaje=cil===2&&i%2?-.25:cil===8?[0,.08,-.13,.05][i%4]:cil===3?.036*(i%3-1):0
   const k=Math.round(intervalo*(i+decalaje+.019*azar()))
   const pulso=(1+azar()*.103)*(i%cil===0?1.12:i%2?.92:1)
   let soplo=0
   for(let j=0;j<dura;j++){
    soplo+=(azar()-soplo)*.18
    const env=Math.max(0,1-j/(industrial?575:424))
    y[(n+k+j)%n]+=pulso*(p[j]+soplo*env*aspereza)
   }
  }
  const peso=industrial?.46:.39
  for(let i=0;i<n;i++)y[i]+=anterior[i]*peso
 }else{
  // Ondulación del inversor y engrane en el mismo bucle. En reposo,
  // sin demanda, la ganancia de la tracción eléctrica es cero.
  const a=f.resonancia,b=Math.round(a*2.08),d=Math.round(a*.5)
  for(let i=0;i<n;i++){
   const u=omega*i
   y[i]=.34*Math.sin(u*a+.62*Math.sin(17*u))+.16*Math.sin(u*b)+.16*Math.sin(u*d)+.71*anterior[i]
  }
 }
 let dc=0,potencia=0,pico=0
 for(let j=0;j<n;j++)dc+=y[j]/n
 for(let j=0;j<n;j++){y[j]-=dc;pico=Math.max(pico,Math.abs(y[j]));potencia+=y[j]*y[j]}
 const ajuste=Math.min(.91/Math.max(.001,pico),.195/Math.max(.001,Math.sqrt(potencia/n)))
 for(let j=0;j<n;j++)y[j]*=ajuste
 return y
}
// No se carga código procedente de mensajes. Los parámetros proceden de
// las fichas del juego. Solo se devuelven canales mono de dos segundos.
if(typeof WorkerGlobalScope!=='undefined'&&self instanceof WorkerGlobalScope){
 self.onmessage=({data:{tipo,tren,hz,f}})=>{
  const base=muestras131(tipo,tren,hz)
  const voz=f&&ondaMotor60(f,base,hz)
  self.postMessage({base,voz},voz?[base.buffer,voz.buffer]:[base.buffer])
 }
}
