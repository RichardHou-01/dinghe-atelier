#pragma once
#include <cstdio>
#include <cstdlib>
#include <cmath>
#include <cstdint>
#include <algorithm>
#include <vector>
#include <array>
#include <string>
#include <utility>
#include <cstring>
#include <limits>
#include <omp.h>
#include <immintrin.h>
using namespace std;
constexpr float pi=M_PI, tau=2*pi, P=2.14f;
float clamp01(float x){return max(0.f,min(1.f,x));}
float sm(float x){x=clamp01(x);return x*x*(3-2*x);}
float step(float a,float b,float x){return sm((x-a)/(b-a));}
float sq(float x){return x*x;}
float pow5(float x){return x*x*x*x*x;}
float pow4(float x){return x*x*x*x;}
float gauss(float x){return expf(-x*x);}
float mix(float x,float y,float t){return x+(y-x)*t;}
unsigned hash32(unsigned x){x^=x>>16;x*=0x7feb352dU;x^=x>>15;x*=0x846ca68bU;x^=x>>16;return x;}
float rand1(unsigned n){return (hash32(n)>>8)*0x1p-24f;}
struct V {
 float x,y,z;
 constexpr V(float x=0,float y=0,float z=0):x(x),y(y),z(z){}
 float& operator[](int i){return (&x)[i];}
 float operator[](int i)const{return (&x)[i];}
 V operator+(V q)const{return {x+q.x,y+q.y,z+q.z};}
 V operator-(V q)const{return {x-q.x,y-q.y,z-q.z};}
 V operator-()const{return {-x,-y,-z};}
 V operator*(float q)const{return {x*q,y*q,z*q};}
 V operator*(V q)const{return {x*q.x,y*q.y,z*q.z};}
 V operator/(float q)const{return *this*(1.f/q);}
 V& operator+=(V q){x+=q.x;y+=q.y;z+=q.z;return *this;}
 V& operator*=(V q){x*=q.x;y*=q.y;z*=q.z;return *this;}
 V& operator*=(float q){x*=q;y*=q;z*=q;return *this;}
 float dot(V q) const{return x*q.x+y*q.y+z*q.z;}
 V cross(V q) const{return {y*q.z-z*q.y,z*q.x-x*q.z,x*q.y-y*q.x};}
 float len()const{return sqrtf(dot(*this));}
 V unit()const{return *this*(1.f/sqrtf(dot(*this)+1.e-24f));}
 float lum()const{return .24f*x+.66f*y+.10f*z;}
 float top()const{return max(x,max(y,z));}
};
V mix(V x,V y,float t){return x+(y-x)*t;}
V mono(float x){return V(x,x,x);}
struct Mat{
 V x={1,0,0},y={0,1,0},z={0,0,1};
 V operator*(V p)const{return x*p.x+y*p.y+z*p.z;}
 V inv(V q)const{return {x.dot(q),y.dot(q),z.dot(q)};}
 Mat operator*(const Mat& p)const{return {*this*p.x,*this*p.y,*this*p.z};}
};
Mat RX(float a){float c=cosf(a),s=sinf(a);return {{1,0,0},{0,c,s},{0,-s,c}};}
Mat RY(float a){float c=cosf(a),s=sinf(a);return {{c,0,-s},{0,1,0},{s,0,c}};}
Mat RZ(float a){float c=cosf(a),s=sinf(a);return {{c,s,0},{-s,c,0},{0,0,1}};}
Mat rot(float a,float b=0,float c=0){return RZ(c)*RY(b)*RX(a);}
struct Pose{
 V p; Mat m;
 V at(V a)const{return p+m*a;}
 Pose operator*(const Pose &q)const{return {at(q.p),m*q.m};}
};
constexpr V warm{1.22f,.94f,.67f},ice{.69f,.82f,1.1f},gold{1.f,.62f,.255f},silver{.897f,.93f,.995f};
// Minimal C ABI declarations for the local Embree 4 runtime
using Handle=void*;
struct alignas(16) RayHit{
 V o; float tnear; V d;float time;
 float tfar;unsigned mask,id,flags;
 V N;float u,v; unsigned prim,geom,inst[12];
};
extern "C" {
 Handle rtcNewDevice(const char*);
 void rtcReleaseDevice(Handle);
 Handle rtcNewScene(Handle);
 void rtcReleaseScene(Handle);
 void rtcSetSceneBuildQuality(Handle,int);
 Handle rtcNewGeometry(Handle,int);
 void*rtcSetNewGeometryBuffer(Handle,int,unsigned,int,size_t,size_t);
 void rtcCommitGeometry(Handle);
 void rtcReleaseGeometry(Handle);
 unsigned rtcAttachGeometry(Handle,Handle);
 void rtcCommitScene(Handle);
 void rtcIntersect1(Handle,RayHit*,void*);
 int rtcGetDeviceError(Handle);
}
Handle dev,scene;
struct Idx{unsigned a,b,c;};
struct Tri{Idx ids;int mat,part;};
struct Mesh{
 vector<V> v,n;
 vector<Tri> t;
 unsigned vert(V p,V normal){v.push_back(p);n.push_back(normal);return v.size()-1;}
 void tri(unsigned a,unsigned b,unsigned c,int mat,int part=-1){t.push_back({{a,b,c},mat,part});}
 void quad(int a,int b,int c,int d,int mat){tri(a,b,c,mat);tri(a,c,d,mat);}
 void clear(){v.clear();n.clear();t.clear();}
 void build(){
  scene=rtcNewScene(dev);
  rtcSetSceneBuildQuality(scene,0);
  Handle geometry=rtcNewGeometry(dev,0);
  auto *points=(V*)rtcSetNewGeometryBuffer(geometry,1,0,0x9003,sizeof(V),v.size());
  auto *indices=(Idx*)rtcSetNewGeometryBuffer(geometry,0,0,0x5003,sizeof(Idx),t.size());
  if(!points||!indices){fprintf(stderr,"Embree error %i\n",rtcGetDeviceError(dev));exit(2);}
  memcpy(points,v.data(),v.size()*sizeof(V));
  for(int j=0;j<(int)t.size();j++)indices[j]=t[j].ids;
  rtcCommitGeometry(geometry);rtcAttachGeometry(scene,geometry);rtcReleaseGeometry(geometry);
  rtcCommitScene(scene);
 }
};
Mesh mesh;
inline bool cast(RayHit&h,V o,V d,float end=10000){
 h.o=o;h.d=d;h.tnear=.0001f;h.tfar=end;h.time=0;h.mask=~0u;h.flags=0;h.id=0;h.geom=~0u;
 rtcIntersect1(scene,&h,nullptr);
 return h.geom!=~0u;
}
V normal(const RayHit&h){
 auto f=mesh.t[h.prim].ids;V a=mesh.n[f.a];
 V nm=(a+(mesh.n[f.b]-a)*h.u+(mesh.n[f.c]-a)*h.v).unit();
 return nm.dot(h.d)<0?nm:-nm;
}
