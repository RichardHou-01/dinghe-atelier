#pragma once
#include "jewels.h"
struct Set{
 float hf=5, distance=20, focus=0, dof=0;
 float time=0,u=0,exposure=1,fade=1, floor=0,flare=1, noir=0, twinkle=0,contrast=1;
 float wine=0,glow=1,bgx=.3,bgy=.6, vrot=0;
 Mat rig;
 int shot=0;
 V keydir={.2f,.7f,.8f};
}S;
float strip(float x,float a,float b,float f){return step(a-f,a+f,x)*step(b+f,b-f,x);}
V env(V d){
 // Flagged overhead diffusers, two long stripboxes, cool bounce and warm edge light
 V v=S.rig*d;
 float x=v.x,y=v.y,z=v.z;
 float p=.90f*x+.436f*y,q=-.436f*x+.90f*y;
 float l= .009f + .046f*sq(max(0.f,y+.16f)) +.025f*sq(max(0.f,-z));
 float cool=.02f,w=0.f, flash=0.f;
 float narrow=S.noir;
 if(y>.48f){
  float a=y+.19f*x+.058f*z;
  float spot=strip(a,.735f,1.03f,.035f)*step(-.85f,-.2f,x);
  cool+=spot*(.38f+2.6f*sq(clamp01(4*(a-.74f))))+.66f*step(.45f,.89f,y)*step(.01f,-.24f,x);
  if(x<-.09f)l+=strip(y+.145f*z,.625f,.67f,.013f)*step(-.09f,-.18f,x)*3.5f;
  l+=strip(a,.765f,.78f,.006f)*step(.17f,.23f,z)*1.5f;
 }
 if(x<-.3f){
  float a=x+.23f*z;
  float b=strip(a,-1.07f,-.72f,.036f)*step(-.67f,-.48f,y);
  cool+=(.22f+.88f*sq(2.6f*(a+1.07f)))*b;
  w+=strip(a,-.701f,-.669f,.011f)*step(.63f,.57f,y)*2.3f;
  if(z<.07f)l+=strip(y-.18f*z,-.18f,-.061f,.021f)*3.6f;
 }
 if(x>.36f){
  float a=x-.21f*y;
  w+=strip(a,.649f,.889f,.017f)*(.48f+2.75f*sq((.905f-a)*4))*step(-.81f,-.66f,y);
  l+=strip(a,.922f,.952f,.008f)*3.3f;
  if(z>.0f) cool+=4.9f*strip(z+.3f*y,.322f,.351f,.012f)*step(.22f,.27f,-y);
 }
 if(y<-.08f){
  float a=-y-.31f*z;
  float b=step(.32f,.78f,a);
  w+=b*(.25f+.66f*sq(x))+.013f;
  l+=.52f*strip(a,.72f,.89f,.035f)+.86f*strip(a,.64f,.676f,.012f);
  w+=strip(y+.04f*x,-.23f,-.205f,.006f)*step(.2f,.29f,z)*4.7f;
 }
 if(z>0){
  float a=p-.19f*z;
  if (q>-.54f){
   cool+=strip(a,-.56f,-.25f,.018f)*step(.12f,.48f,z)*step(-.51f,-.41f,q)*(.23f+.96f*sq((a+.56f)*3.23f));
   l+=strip(a,.18f,.237f,.013f)*step(.30f,.38f,z)*3.4f;
   w+=strip(a,.255f,.268f,.005f)*step(.3f,.33f,z)*1.7f;
  }
  if(z>.84f)l+=step(.84f,.98f,z)*.115f;
 }else{
  float a=-z+.09f*x;
  cool+=strip(a,.644f,.90f,.044f)*(.4f+2.35f*sq((a-.64f)*3.8f));
  l+=strip(a,.923f,.949f,.007f)*3.97f;
  l+=strip(q,.105f,.124f,.006f)*6.2f;
 }
 float t=clamp01(.49f+x*.17f+.27f*y-.21f*z);
 float dim=1.f-narrow*(.982f-.31f*step(.39f,.65f,-z));
 V base=(mono(l)+ice*cool+warm*w)*((.61f+.55f*t)*dim);
 // Polished jewelry reflects grazing snoots and two small pin lights
 float a1=v.dot({-.537f,.781f,.319f}), a2=v.dot({.462f,-.422f,.780f}),a3=v.dot({.802f,.558f,-.213f});
 flash=pow4(clamp01((a1-.972f)*35.714f))*16.f+pow4(clamp01((a2-.976f)*41.667f))*11.f
       +pow4(clamp01((a3-.983f)*58.82f))*19.f;
 float rim=strip(q+.42f*x,.21f,.244f,.011f)*step(.28f,.35f,-z)*4.3f;
 return base+mono(flash*(1.f-.85f*narrow))+(ice*rim+warm*strip(x+.2f*z,-.05f,-.022f,.008f)*step(-.56f,-.6f,z)*3.6f);
}
inline float f0(float ci){return .1325f+.8675f*pow5(clamp01(1-ci));}
inline V hue(int m){return m==GOLD?gold:m==SILVER?silver:V{.12f,.052f,.018f};}
inline V stoneColor(const Stone &g,V pos,V d0,V normal){
 V p=g.f.m.inv(pos-g.f.p),d=g.f.m.inv(d0),n=g.f.m.inv(normal);
 float ci=clamp01(-n.dot(d)),f=f0(ci);
 V result=env(d0+normal*(2*ci))*f;
 // Bright, internally reflected pavilion facets. Trace each wavelength until exit at critical angle.
 const float ior=2.158f;
 V rd=d*(1/ior)+n*(ci/ior-sqrtf(1-(1-ci*ci)/(ior*ior)));
 float weight=1-f;
 V dir=rd,pt=p; float fall=1;
 const V tint=hue(g.finish);
 auto exitlight=[&](V r,V hit){
  V ray=g.f.m*r;
  V c=env(ray);
  if(g.mounted>0){
   float f=step(.06f,-.49f,r.z)*g.mounted;
   c=mix(c,(c*.21f+env(g.f.m*V{r.x,r.y,-r.z})*.41f)*tint,f);
   float occl=step(-.4f,.23f,r.z)*step(.48f,-.02f,r.z);
   float k=hit.x*r.x+hit.y*r.y;
   float mask=step(.16f,.52f,k);
   c*=1-.27f*occl*mask*g.mounted;
  }
  return c;
 };
 // Analytic refraction derivative along the same sequence of faces, adapted at grazing facets.
 V der=(-d+n*(-ci))*(1/(ior*ior));
 der+=n*((ci*ci-1.f)/(ior*ior*ior*sqrtf(1-(1-ci*ci)/(ior*ior))));
 for(int j=0;j<12&&weight>.017f;j++){
  float t;int id=cut.next(pt,dir,t);
  V m=cut.n[id];pt+=dir*t;
  float ct=m.dot(dir),to=1-ior*ior*(1-ct*ct);
  if(to>0){
   float out=sqrtf(to),rf=f0(out);
   V r=dir*ior+m*(out-ior*ct);
   V rgb=exitlight(r,pt);
   if(j<7 && weight>.1f){
    float dc=m.dot(der);
    float dd=(-ior*(1-ct*ct)+ior*ior*ct*dc)/max(.14f,out);
    V change=(dir+der*ior+m*(dd-ct-ior*dc))*.012f;
    V a=exitlight((r-change).unit(),pt),b=exitlight((r+change*1.27f).unit(),pt);
    rgb.x=mix(rgb.x,a.x,.63f);rgb.z=mix(rgb.z,b.z,.67f);
   }
   result+=rgb*(weight*(1-rf));
   weight*=rf;
  }
  dir=dir-m*(2*ct);
  der=der-m*(2*m.dot(der));
  weight*=.981f;
 }
 if(weight>.03f)result+=ice*(weight*.07f);
 return result;
}
inline V metalColor(V pos,V d,V n,int mat){
 float nd=clamp01(-n.dot(d));
 V dir=d+n*(2*nd);
 V tone=mix(hue(mat),mono(1.f),pow5(1-nd));
 V a=env(dir);
 RayHit sec;
 if(cast(sec,pos+n*.00046f,dir,3.7f)){
  auto id=mesh.t[sec.prim];
  V nn=normal(sec);
  float k=clamp01(-nn.dot(dir));
  V d2=dir+nn*(2*k);
  V b=env(d2);
  if(id.mat==STONE){
   auto &g=stones[id.part];
   V alt=env(g.f.m*V{.537f,-.721f,.434f});
   b=b*(.24f+.43f*pow5(1-k))+alt*.16f+env((d2+nn*.54f).unit())*.25f;
  }else b*=hue(id.mat)*.77f;
  a=mix(b,a,.035f+.54f*step(1.6f,3.7f,sec.tfar));
  a*=.48f+.52f*step(.0f,.39f,sec.tfar);
 }
 return a*tone+tone*(.012f*(1-.7f*S.noir));
}
inline V shade(const RayHit& h,V pos){
 V n=normal(h);
 auto id=mesh.t[h.prim];
 V a;
 if(id.mat==STONE)a=stoneColor(stones[id.part],pos,h.d,n);
 else a=metalColor(pos,h.d,n,id.mat);
 float u=pos.x/S.hf, y=pos.y/S.hf;
 float q=u*.94f+y*.3f;
 float wave=(1.64f*S.u-.82f)-q;
 float b=1/(1+wave*wave*33);
 float sweep=1+.32f*b;
 if(S.shot==0){float v=.59f*sinf(tau*S.u-1.13f)-q; sweep=.44f+.73f/(1+v*v*28.f);}
 if(S.shot==3) sweep=.45f+.85f*b+.25f*step(.11f,.8f,y+u);
 if(S.shot>=4 && S.shot<=6){
   if(id.mat==GOLD)a*=V{1.0f,.86f,.73f};
   if(id.mat==STONE && stones[id.part].finish==GOLD)a*=V{1.01f,.957f,.893f};
   if(S.shot==6)sweep=.81f+.65f*gauss(7.2f*(u+y*.32f-S.u+.11f));
  }
  return a*(sweep*S.exposure);
}
