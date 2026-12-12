// Render a brilliant cut as the intersection of facet half-spaces.
// Rotating studio softboxes, Fresnel reflection, wavelength-dependent refraction.
#include <algorithm>
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <vector>
using namespace std;
constexpr double pi=M_PI;
struct Vec {
 double x=0,y=0,z=0;
 Vec operator+(Vec v) const {return{x+v.x,y+v.y,z+v.z};}
 Vec operator-(Vec v) const {return{x-v.x,y-v.y,z-v.z};}
 Vec operator*(double a)const{return{x*a,y*a,z*a};}
 double dot(Vec v)const{return x*v.x+y*v.y+z*v.z;}
 Vec norm()const{return (*this)*(1/sqrt(dot(*this)));}
 Vec X(double t)const{double a=sin(t),b=cos(t);return{x,y*b-z*a,z*b+y*a};}
 Vec Y(double t)const{double a=sin(t),b=cos(t);return{x*b+z*a,y,z*b-x*a};}
 Vec Z(double t)const{double a=sin(t),b=cos(t);return{x*b-y*a,y*b+x*a,z};}
};
struct Facet{Vec n; double w;};
vector<Facet> F;
void plane(double ang,double slope,double r,double z,int sgn){
 Vec n{cos(ang)*slope,sin(ang)*slope,double(sgn)};
 double w=(r*slope+z*sgn)/sqrt(slope*slope+1);
 F.push_back({n.norm(),w});
}
void cut(){
 plane(0,0,0,.315,1);
 for (int i=0;i<8;i++){
  double a=i*pi/4;
  plane(a,.690,1,.018,1);
  plane(a+pi/8,.414,.526,.315,1);
  plane(a,.864,1,-.018,-1);
  for(double d:{-1.,1.}){
   plane(a+d*pi/16,.795,.981,.018,1);
   plane(a+d*pi/16,.889,.981,-.018,-1);
  }
 }
 for(int i=0;i<32;i++){
  double a=(i+.5)*pi/16;
  F.push_back({{cos(a),sin(a),0},.987});
 }
}
double ease(double t){return t*t*(3.-2.*t);}
struct Studio{
 double ax,ay,az,phase,tilt;
 Vec world(Vec d)const{return d.Z(-az).X(-ax).Y(-ay).Z(-tilt);}
 Vec local(Vec d)const{return d.Z(tilt).Y(ay).X(ax).Z(az);}
 double env(Vec v,int c)const{
  Vec p=world(v).Y(phase*.7);
  double x=p.x,y=p.y,z=p.z;
  double warm=(c==0?1.32:c==1?1.:.70),cool=c==0?.75:c==1?.91:1.24;
  double l=.008+max(y,0.)*.05+max(0.,-y)*.006;
  if(y>.78) l+=warm*(y-.78)*5;
  if(y>.55&&y<.62&&z<.4) l+=2.7*cool;
  if(y<-.82) l+=(1+y)*.95*warm;
  if(x<-.64&&z<.23&&y>-.25)l+=.56*cool;
  if(z<-.62&&y>-.45)l+=1.9*cool*(.2+abs(y));
  if(z<-.88&&x>-.03)l+=3.6;
  if(x>.57&&x<.75&&z>0&&y<.5) l+=3.1*warm;
  if(z>.82&&x<-.12&&y<.5)l+=.62*cool;
  if(abs(z+.12)<.043&&x<0)l+=8.;
  if(y<-.22&&y>-.4&&z<-.23)l+=.55*warm;
  if(y<-.18&&y>-.2&&z<-.23)l+=8*warm;
  if(abs(x-y*.33)<.05&&z>.7)l+=1.7;
  double u=x*.48+y*-.6+z*-.64;
  if(u>.965)l+=1200*pow(max(0.,u-.965),2);
  if(u>.99)l+=38;
  return l*(0.4+0.45*pow(0.5+0.5*cos(x*7-y*4+z*3),2)+2.2*pow(0.5+0.5*cos(x*7-y*12+z*8),24));
 }
 double trace(Vec p,Vec in,Vec n,int c)const{
   double ior=2.16+(c-1)*.006;
   double f0=pow((ior-1)/(ior+1),2);
   double ci=-in.dot(n),fr=f0+(1-f0)*pow(1-ci,5);
   double sum=fr*env(in+n*(2*ci),c),weight=(1.-fr);
   Vec d=in*(1/ior)+n*(ci/ior-sqrt(1.-(1.-ci*ci)/(ior*ior)));
   for(int j=0;j<11 && weight>.016;j++){
    double end=1e6; Vec m{};
    for(auto &s:F){
      double u=d.dot(s.n);if(u<=1e-7)continue;
      double t=(s.w-p.dot(s.n))/u;
      if(t<end && t>1e-7){end=t;m=s.n;}
    }
    if(end>10)break;
    p=p+d*end;
    ci=m.dot(d);double fac=1.-ior*ior*(1.-ci*ci);
    if(fac>0.){
     double tr=sqrt(fac),rf=f0+(1-f0)*pow(1-tr,5);
     sum+=env(d*ior+m*(tr-ior*ci),c)*weight*(1-rf);
     weight*=rf;
    }
    d=d-m*(2*ci);
    weight*=.975;
   }
   return sum;
 }
 Vec pixel(double x,double y)const{
  Vec d=local(Vec{x,y,-8.8}.norm());
  Vec o=local({0,-.018,8.8}); double from=0,to=999;Vec n;
  if(x*x+y*y>1.15)return {};
  for(auto &s:F){
    double u=d.dot(s.n),t=(s.w-o.dot(s.n))/u;
    if(u<0. && t>from){from=t;n=s.n;}
    if(u>0. && t<to)to=t;
    if(from>=to) return {};
  }
  Vec p=o+d*from;
  return {trace(p,d,n,0),trace(p,d,n,1),trace(p,d,n,2)};
 }
};
unsigned char tone(double l){l=max(0.,l);return (unsigned char)round(255*pow(1-exp(-1.28*l),.58));}
int main(int argc,char** argv){
 int frames=atoi(argv[1]),W=atoi(argv[2]),H=atoi(argv[3]),aa=atoi(argv[4]);
 cut();vector<unsigned char> im(W*H*3);
 for(int k=0;k<frames;k++){
  double q=2*pi*k/frames;
  Studio s{.86+.49*cos(q+.3),.285*sin(q+.18),q,-.51+.4*sin(q),-.26+.29*cos(q+.4)};
  double scale=2.42/H;
  #pragma omp parallel for schedule(dynamic,8)
  for(int j=0;j<H;j++)for(int i=0;i<W;i++){
    Vec rgb{};
    for(int sy=0;sy<aa;sy++)for(int sx=0;sx<aa;sx++)
      rgb=rgb+s.pixel((i-W*.5+(sx+.5)/aa)*scale,(H*.5-j-(sy+.5)/aa)*scale);
    rgb=rgb*(1./(aa*aa));int o=(j*W+i)*3;
    im[o]=tone(rgb.x);im[o+1]=tone(rgb.y);im[o+2]=tone(rgb.z);
  }
  fwrite(im.data(),1,im.size(),stdout);
 }
}
