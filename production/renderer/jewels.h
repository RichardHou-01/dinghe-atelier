#pragma once
#include "base.h"
enum {SILVER=0,GOLD=1,BLACK=2,STONE=3};
struct Stone{
 Pose f;
 int finish;
 float mounted;
};
vector<Stone> stones;
constexpr int FAC=96;
struct Cut {
 int count=0;
 alignas(64) float nx[FAC],ny[FAC],nz[FAC],w[FAC];
 V n[FAC]; vector<V> verts[FAC];
 void add(V q,float d){
  n[count]=q.unit();
  nx[count]=n[count].x;ny[count]=n[count].y;nz[count]=n[count].z;
  w[count++]=d/q.len();
 }
 void pl(float a,float slope,float r,float z,float up){
  add({cosf(a)*slope,sinf(a)*slope,up},slope*r+z*up);
 }
 void setup(){
  pl(0,0,0,.324f,1);
  for(int k=0;k<8;k++){
   float a=k*pi/4;
   pl(a,.697f,1,.021f,1);
   pl(a+pi/8,.402f,.522f,.324f,1);
   pl(a,.86f,1,-.021f,-1);
   for(int s:{-1,1}){
    pl(a+s*pi/16,.794f,.980785f,.021f,1);
    pl(a+s*pi/16,.888f,.980785f,-.021f,-1);
   }
  }
  for(int i=0;i<32;i++){
   float a=tau*(i+.5f)/32;
   add({cosf(a),sinf(a),0},.994f);
  }
  // Intersect the cutting planes to build the actual polygonal faces.
  for(int i=0;i<count;i++){
   V u=n[i].cross(abs(n[i].x)<.85f?V{1,0,0}:V{0,1,0}).unit(), v=n[i].cross(u),o=n[i]*w[i];
   vector<V> f={o+u*5+v*5,o-u*5+v*5,o-u*5-v*5,o+u*5-v*5};
   for(int j=0;j<count && f.size();j++)if(j!=i){
    vector<V> g;
    for(size_t k=0;k<f.size();k++){
     V a=f[k],b=f[(k+1)%f.size()];
     float sa=n[j].dot(a)-w[j],sb=n[j].dot(b)-w[j];
     if(sa<=0)g.push_back(a);
     if((sa<=0)!=(sb<=0))g.push_back(mix(a,b,sa/(sa-sb)));
    }
    swap(g,f);
   }
   for(V p:f)if(verts[i].empty()||(p-verts[i].back()).len()>1.e-5f)verts[i].push_back(p);
  }
  for(int j=count;j<FAC;j++){nx[j]=ny[j]=nz[j]=0.f;w[j]=100;}
 }
 // The innermost operation of the spectral tracer is a closest exit from a convex polyhedron.
 inline int next(V p,V d,float &t)const{
  __m512 px=_mm512_set1_ps(p.x),py=_mm512_set1_ps(p.y),pz=_mm512_set1_ps(p.z);
  __m512 dx=_mm512_set1_ps(d.x),dy=_mm512_set1_ps(d.y),dz=_mm512_set1_ps(d.z),zero=_mm512_set1_ps(1.e-7f);
  __m512 far=_mm512_set1_ps(99.f);
  __m512i ids=_mm512_setzero_si512();
  #pragma GCC unroll 6
  for(int i=0;i<FAC;i+=16){
   __m512 x=_mm512_load_ps(nx+i),y=_mm512_load_ps(ny+i),z=_mm512_load_ps(nz+i);
   __m512 den=x*dx+y*dy+z*dz;
   __m512 num=_mm512_load_ps(w+i)-(x*px+y*py+z*pz);
   __m512 a=_mm512_rcp14_ps(den);
   __m512 out=num*a;
   __mmask16 hit= _mm512_cmp_ps_mask(den,zero,_CMP_GT_OQ) & _mm512_cmp_ps_mask(out,far,_CMP_LT_OQ);
   far=_mm512_mask_mov_ps(far,hit,out);
   ids=_mm512_mask_set1_epi32(ids,hit,i);
  }
  float m=_mm512_reduce_min_ps(far);
  int id=__builtin_ctz((unsigned)_mm512_cmp_ps_mask(far,_mm512_set1_ps(m),_CMP_EQ_OQ)|0x10000u);
  alignas(64) int tmp[16];_mm512_store_si512(tmp,ids);int k=tmp[id]+id;
  t=max(0.f,(w[k]-p.dot(n[k]))/d.dot(n[k]));
  return k;
 }
}cut;
void stone(Pose f,int metal=0,float mounted=1){
 int id=stones.size();stones.push_back({f,metal,mounted});
 for(int i=0;i<cut.count;i++){
  unsigned a=mesh.v.size();
  V n=f.m*cut.n[i];
  for(V p:cut.verts[i])mesh.vert(f.at(p),n);
  for(int k=2;k<(int)cut.verts[i].size();k++)mesh.tri(a,a+k-1,a+k,STONE,id);
 }
}
int lod=2;
struct Section{float r,z,nr,nz,shift=0;};
// Turned profiles and bent claw tips
void lathe(Pose base,vector<Section> sections,int mat,int sides, float ex=1,float ey=1){
 int b=mesh.v.size();
 for(int j=0;j<(int)sections.size();j++){
  auto [r,z,nr,nz,shift]=sections[j];
  for(int i=0;i<sides;i++){
   float a=tau*i/sides,c=cosf(a),s=sinf(a);
   mesh.vert(base.at({r*c*ex+shift,r*s*ey,z}),base.m*V{nr*c/ex,nr*s/ey,nz}.unit());
   if(j){int l=b+j*sides+i,k=b+j*sides+(i+1)%sides;
    mesh.quad(l-sides,k-sides,k,l,mat);}
  }
 }
}
void box(Pose f,V dim,float bevel,int mat,int seg=3){
 int b=mesh.v.size();
 V d=dim-mono(bevel);
 // Minkowski sum of an inner box and sphere with planar sides, curved shoulders and corners
 for(int ax=0;ax<3;ax++)for(int sign:{-1,1}){
  int j=(ax+1)%3,k=(ax+2)%3;V norm;norm[ax]=sign;
  for(int i:{-1,1})for(int h:{-1,1}){
   V p=norm*dim[ax];p[j]=d[j]*i;p[k]=d[k]*h;
   mesh.vert(f.at(p),f.m*norm);
  }
  mesh.quad(b,b+1,b+3,b+2,mat);b+=4;
 }
 for(int ax=0;ax<3;ax++)for(int sy:{-1,1})for(int sz:{-1,1}){
  int j=(ax+1)%3,k=(ax+2)%3;
  for(int i=0;i<=seg;i++){
   V n,o;n[j]=sy*cosf(i*pi*.5/seg);n[k]=sz*sinf(i*pi*.5/seg);
   o[j]=sy*d[j];o[k]=sz*d[k];
   for(int sx:{-1,1}){
    o[ax]=sx*d[ax];mesh.vert(f.at(o+n*bevel),f.m*n);
   }
   if(i)mesh.quad(b-2,b-1,b+1,b,mat);
   b+=2;
  }
 }
 for(int sx:{-1,1})for(int sy:{-1,1})for(int sz:{-1,1}){
  V o{d.x*sx,d.y*sy,d.z*sz};
  for(int i=0;i<=seg;i++)for(int j=0;j<=seg;j++){
   float a=i*pi*.5f/seg,t=j*pi*.5f/seg;V n{sx*cosf(a)*cosf(t),sy*cosf(a)*sinf(t),sz*sinf(a)};
   mesh.vert(f.at(o+n*bevel),f.m*n);
   if(i&&j)mesh.quad(b-seg-2,b-seg-1,b,b-1,mat);
   b++;
  }
 }
}
void setting(Pose base,int mat=GOLD,float close=1,bool solo=false){
 int k=lod==2?32:lod==1?20:12;
 if(lod){
 lathe(base,{{.71f,-.44f,-.95f,.3f},{.71f,-.405f,-.96f,.3f},{.895f,-.184f,-.67f,.72f},
  {.92f,-.155f,-.44f,.91f},{.947f,-.15f,.06f,1},{.977f,-.16f,.65f,.78f},{.988f,-.186f,.997f,.09f},
  {.974f,-.221f,.965f,-.255f},{.918f,-.34f,.86f,-.49f},{.90f,-.359f,.62f,-.78f},{.875f,-.37f,.1f,-1},{.704f,-.39f,-.1f,-1}},mat,k*2);
 }
 lathe(base,{{.56f,-.97f,-1,0},{.56f,-.655f,-1,.2f},{.63f,-.605f,-.52f,.8f},
  {.786f,-.585f,.12f,1},{.847f,-.597f,.69f,.72f},{.873f,-.63f,1,.1f},
  {.884f,-.919f,1,-.12f},{.875f,-.96f,.79f,-.66f},{.83f,-.987f,.28f,-.96f},{.64f,-.987f,-.17f,-.99f},{.56f,-.97f,-.94f,-.28f}},mat,k);
 float bend=.16f*(1-close);
 for(int ax:{-1,1})for(int ay:{-1,1}){
  float a=atan2f(ay,ax);
  // the lower stem is swept into the gallery and leans back as the crown settles
  float w=.102f;
  Pose root=base*Pose{{cosf(a)*1.057f,sinf(a)*1.057f,0},RZ(a)};
  vector<Section> q={{.08f,-.936f,.42f,-.93f,-.19f},{.132f,-.867f,.88f,-.49f,-.162f},
    {.149f,-.642f,.98f,-.19f,-.131f},{.141f,-.362f,.97f,-.232f,-.062f},
    {.119f,-.145f,.989f,-.16f,-.013f+.19f*bend},
    {.101f,-.036f,1,0,.016f+.46f*bend},{.097f,.04f,1,.04f,.013f+.75f*bend},
    {.1f,.097f,.98f,.17f,.003f+bend},{w,.137f,.985f,.215f,-.022f+bend}};
  for(int j=1;j<=(lod==2?7:4);j++){
   float a=(pi*.5f)*j/(lod==2?7:4);
   q.push_back({w*cosf(a),.137f+.099f*sinf(a),cosf(a),sinf(a),-.022f-.035f*sinf(a)+bend});
  }
  if(!lod)q={q[0],q[3],q[6],q[8],q[10],q.back()};
  lathe(root,q,mat,lod==2?20:lod==1?14:8,1.12f,1);
 }
 if(solo)return;
 // articulated link, flanking shoulders and a transverse pin
 box(base*Pose{{1.005f,0,-.709f},{}},{.37f,.335f,.184f},.075f,mat,lod+1);
 if(lod){
  for(float y:{-.417f,.417f})box(base*Pose{{-.907f,y,-.713f},{}},{.25f,.089f,.156f},.061f,mat,lod+1);
  lathe(base*Pose{{-1.01f,0,-.713f},RX(pi/2)},{{.001f,-.524f,0,-1},{.06f,-.517f,.55f,-.83f},{.079f,-.49f,1,0},{.079f,.49f,1,0},{.06f,.517f,.55f,.83f},{.001f,.524f,0,1}},mat,12);
 }
}
void clasp(Pose f,int m){
 box(f*Pose{{0,0,-.348f},{}},{1.935f,.99f,.615f},.165f,m,4);
 box(f*Pose{{-1.98f,0,-.35f},{}},{.093f,.948f,.574f},.073f,m,3);
 box(f*Pose{{1.884f,.0f,-.355f},{}},{.152f,.953f,.561f},.086f,m,3);
 box(f*Pose{{1.59f,1.104f,-.36f},{}},{.205f,.185f,.145f},.115f,m,3);
 box(f*Pose{{.33f,1.052f,-.32f},RZ(.04f)},{1.389f,.073f,.077f},.062f,m,3);
 box(f*Pose{{-.902f,1.132f,-.32f},RZ(.5f)},{.34f,.085f,.096f},.067f,m,3);
}
void link(Pose f,int j,int mat,float up=0,float closed=1,float spin=0){
 setting(f,mat,closed);
 float roll=(rand1(j+521)-.5f)*.033f,tilt=(rand1(j+321)-.5f)*.033f;
 Pose g=f*Pose{{0,0,up},rot(tilt+.17f*min(up,1.f),roll,rand1(j+711)*pi*.25f+spin)};
 stone(g,mat,1-step(.0f,.68f,up));
}
