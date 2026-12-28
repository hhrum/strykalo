;(()=>{
 const source=document.querySelector('canvas'),out=document.createElement('canvas')
 out.width=768;out.height=576
 const gl=out.getContext('webgl',{alpha:false,antialias:false})
 if(!gl)return
 const prog=gl.createProgram()
 function attach(type,code){
  const shader=gl.createShader(type);gl.shaderSource(shader,code);gl.compileShader(shader)
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
  gl.attachShader(prog,shader)
 }
 attach(gl.VERTEX_SHADER,`attribute vec2 p;varying vec2 uv;
 void main(){gl_Position=vec4(p,0.,1.);uv=vec2(p.x,-p.y)*.5+.5;}`)
 attach(gl.FRAGMENT_SHADER,`precision highp float;
 varying vec2 uv;
 uniform sampler2D frame;
 uniform float clock, strength;
 float noise(vec2 p){
  vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
 }
 void main(){
  float s=strength;
  vec2 p=uv*2.-1.;
  vec2 xy=p*(1.+s*vec2(.047,.065)*p.yx*p.yx);
  float tick=floor(clock*24.);
  float y=floor(uv.y*576.);
  float roll=fract(uv.y-clock*.095);
  float band=exp(-pow(abs(roll-.5)*22.,2.));
  float row=noise(vec2(y,tick))-.5;
  float grain=noise(floor(gl_FragCoord.xy)+tick*13.)-.5;
  vec2 q=xy*.5+.5;
  q.x+=s*(row*(.48+band*1.6)+.19*sin(clock*4.+uv.y*42.))/768.;
  vec2 dx=vec2(1./768.,0.);
  vec2 shift=dx*s*(.62+dot(p,p)*.83);
  vec3 rgb=vec3(texture2D(frame,q+shift).r,texture2D(frame,q).g,texture2D(frame,q-shift).b);
  vec3 bleed=texture2D(frame,q-2.6*dx).rgb;
  rgb=mix(rgb,bleed,.09*s)+max(bleed-.56,0.)*.15*s;
  float scan=cos(3.14159265*q.y*576.);
  vec3 mask=cos(2.0943951*gl_FragCoord.x+vec3(0.,2.0944,4.1888));
  rgb*=1.+s*(.14*scan+.04*mask+.045-.10*dot(p,p)-.09*band);
  rgb+=s*(.074*grain+.022*row+vec3(.024,.022,.018));
  rgb*=mix(vec3(1.),vec3(1.035,1.,.945),s);
  vec2 edge=abs(xy)-vec2(.95);
  float d=length(max(edge,0.))+min(max(edge.x,edge.y),0.)-.05;
  rgb*=1.-smoothstep(-.018,.001,d);
  gl_FragColor=vec4(rgb,1.);
 }`)
 gl.linkProgram(prog)
 if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog))
 gl.useProgram(prog)
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
 const p=gl.getAttribLocation(prog,'p');gl.enableVertexAttribArray(p);gl.vertexAttribPointer(p,2,gl.FLOAT,false,0,0)
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
 for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE)
 for(const key of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,key,gl.LINEAR)
 out.style.cssText='position:fixed;inset:0;margin:auto;pointer-events:none;image-rendering:auto;display:none'
 out.setAttribute('aria-hidden','true')
 out.addEventListener('webglcontextlost',()=>out.remove())
 document.body.append(out)
 const time=gl.getUniformLocation(prog,'clock'),amount=gl.getUniformLocation(prog,'strength')
 let level=null
 const crtRender=(s,t)=>{
  out.style.display=s?'block':'none'
  if(!s)return source
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source)
  gl.uniform1f(time,t);gl.uniform1f(amount,s);gl.drawArrays(gl.TRIANGLES,0,3)
  return out
 }
 window.addEventListener('keydown',e=>{if(e.code==='KeyC'&&!e.repeat)level=level===null?0:level===0?.55:level===.55?1:null})
 function init(){
  if(!window.game?.events)return requestAnimationFrame(init)
  game.events.on('postrender',()=>{
   const scene=route[index][0]
   const intensity=['Cover','Slide','End'].includes(scene)?1:.55
   crtRender(level??intensity,performance.now()/1000)
  })
 }
 init()
})()
