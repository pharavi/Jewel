// Software triangle rasterizer for browsers without an accelerated graphics context.
// Interpolate reciprocal depth and texture coordinates in screen space.
export class SoftwareRenderer {
 constructor(T,canvas){this.T=T;this.ctx=canvas.getContext('2d',{alpha:false});this.canvas=canvas;this.cache=new WeakMap();this.textures=new WeakMap();this.v=new T.Vector3();this.mat=new T.Matrix4();this.ratio=1}
 setPixelRatio(r){this.ratio=r}
 setSize(w,h){const limit=this.ratio<=1?480:640,k=Math.min(1,limit/Math.max(w,h));this.w=this.canvas.width=Math.max(1,Math.round(w*k));this.h=this.canvas.height=Math.max(1,Math.round(h*k));this.frame=this.ctx.createImageData(this.w,this.h);this.pix=new Uint32Array(this.frame.data.buffer);this.z=new Float32Array(this.w*this.h)}
 texture(map){if(!map?.image)return null;if(this.textures.has(map))return this.textures.get(map);const c=document.createElement('canvas');c.width=Math.min(512,map.image.width);c.height=Math.min(512,map.image.height);const cx=c.getContext('2d');cx.drawImage(map.image,0,0,c.width,c.height);const tex={bytes:cx.getImageData(0,0,c.width,c.height).data,w:c.width,h:c.height,flip:map.flipY};this.textures.set(map,tex);return tex}
 render(scene,camera){scene.updateMatrixWorld();const w=this.w,h=this.h;this.f=h*.5/Math.tan(camera.fov*Math.PI/360);this.z.fill(0);
 for(let y=0;y<h;y++){const t=Math.min(1,Math.max(0,.2+y/h*.82-camera.rotation.x*.55));this.pix.fill(0xff000000|((185-t*21)<<16)|((177+t*28)<<8)|(118+t*116),w*y,w*(y+1))}
 scene.traverseVisible(m=>{if(!m.isMesh||m.material.isShaderMaterial||m.material.transparent)return;
 let cached=this.cache.get(m);const g=m.geometry,p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv,N=p.count;
 if(!cached){const col=m.material.color.clone().convertLinearToSRGB();cached={verts:new Float32Array(N*6),rgb:[col.r,col.g,col.b],tex:this.texture(m.material.map)};this.cache.set(m,cached)}
 const a=cached.verts;this.mat.multiplyMatrices(camera.matrixWorldInverse,m.matrixWorld);const M=this.mat.elements;const P=p.array;let bones=m.isSkinnedMesh;if(bones)m.skeleton.update();
 for(let i=0,j=0;i<N;i++,j+=6){let x=P[i*3],y=P[i*3+1],z=P[i*3+2];if(bones){this.v.set(x,y,z);m.applyBoneTransform(i,this.v);x=this.v.x;y=this.v.y;z=this.v.z}a[j]=M[0]*x+M[4]*y+M[8]*z+M[12];a[j+1]=M[1]*x+M[5]*y+M[9]*z+M[13];a[j+2]=-(M[2]*x+M[6]*y+M[10]*z+M[14]);a[j+3]=uv?.getX(i)||0;a[j+4]=uv?.getY(i)||0;a[j+5]=n?Math.max(.54,.78+.26*n.getY(i)-.12*n.getX(i)-.12*n.getZ(i)):.9}
 const idx=g.index?.array,count=idx?idx.length:N;for(let i=0;i<count;i+=3){let j=(idx?idx[i]:i)*6,k=(idx?idx[i+1]:i+1)*6,l=(idx?idx[i+2]:i+2)*6;const near=.08,d0=a[j+2],d1=a[k+2],d2=a[l+2];if(d0<near&&d1<near&&d2<near)continue;if(d0>=near&&d1>=near&&d2>=near){this.tri(a,j,a,k,a,l,cached);continue}
 let points=[],previous=l;for(const v of [j,k,l]){let dp=a[previous+2],dv=a[v+2];if((dv>=near)!==(dp>=near)){const t=(near-dp)/(dv-dp),pt=[];for(let q=0;q<6;q++)pt.push(a[previous+q]+(a[v+q]-a[previous+q])*t);points.push(pt)}if(dv>=near)points.push(a.subarray(v,v+6));previous=v}for(let s=1;s<points.length-1;s++)this.tri(points[0],0,points[s],0,points[s+1],0,cached)}
 });this.ctx.putImageData(this.frame,0,0)}
 tri(A,a,B,b,C,c,material){const w=this.w,h=this.h,f=this.f,da=1/A[a+2],db=1/B[b+2],dc=1/C[c+2];const ax=w*.5+A[a]*f*da,ay=h*.5-A[a+1]*f*da,bx=w*.5+B[b]*f*db,by=h*.5-B[b+1]*f*db,cx=w*.5+C[c]*f*dc,cy=h*.5-C[c+1]*f*dc;
 const x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),x1=Math.min(w-1,Math.floor(Math.max(ax,bx,cx))),y0=Math.max(0,Math.ceil(Math.min(ay,by,cy))),y1=Math.min(h-1,Math.floor(Math.max(ay,by,cy)));if(x1<x0||y1<y0)return;const D=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);if(Math.abs(D)<.015)return;const sx=(by-cy)/D,sy=(cx-bx)/D,tx=(cy-ay)/D,ty=(ax-cx)/D;const [r,g,bl]=material.rgb,tex=material.tex;
 const u0=A[a+3]*da,u1=B[b+3]*db,u2=C[c+3]*dc,v0=A[a+4]*da,v1=B[b+4]*db,v2=C[c+4]*dc;
 const shade=(A[a+5]+B[b+5]+C[c+5])/3;
 for(let y=y0;y<=y1;y++){let s=sx*(x0-cx)+sy*(y-cy),t=tx*(x0-cx)+ty*(y-cy);for(let x=x0,ix=y*w+x;x<=x1;x++,ix++,s+=sx,t+=tx){const k=1-s-t;if(s<-.00001||t<-.00001||k<-.00001)continue;const d=s*da+t*db+k*dc;if(d<=this.z[ix])continue;this.z[ix]=d;let red=255,green=255,blue=255;if(tex){const u=(u0*s+u1*t+u2*k)/d,v=(v0*s+v1*t+v2*k)/d;const j=(Math.min(tex.h-1,Math.floor((tex.flip?1-(v-Math.floor(v)):v-Math.floor(v))*tex.h))*tex.w+Math.floor((u-Math.floor(u))*tex.w))*4;red=tex.bytes[j];green=tex.bytes[j+1];blue=tex.bytes[j+2]}this.pix[ix]=0xff000000|(Math.min(255,blue*bl*shade)<<16)|(Math.min(255,green*g*shade)<<8)|Math.min(255,red*r*shade)}}}
}
