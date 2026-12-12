// GRAPHITE — projection texturing, skinned portrait, set and gem pass.
// 1 unit == one pixel on the reference plane, +Z towards camera, Y down.
// Build with the included build script on an AVX-512 / Embree 4 host.
#include "studio.h"
using namespace std;
constexpr int U=1672,H=941,W=1600,Y=900;
constexpr float f=2940.f;
constexpr V c{1200,495,f};
constexpr float scale=7.85f;
vector<unsigned char> texture(U*H*3),out(W*Y*3);
vector<V> plate(U*H);
inline V unproject(float x,float y,float z) {
 return c+V{x-c.x,y-c.y,-f}*((f-z)/f);
}
V sample(float x,float y){
 x=clamp(x,.01f,U-1.01f); y=clamp(y,.01f,H-1.01f);
 int i=int(x)+int(y)*U;
 return mix(mix(plate[i],plate[i+1],x-int(x)),mix(plate[i+U],plate[i+U+1],x-int(x)),y-int(y));
}
float blob(float x,float y){return expf(-x*x-y*y);}
float curve(float x,initializer_list<V> p) {
 V a=*p.begin();
 for(auto b:p){if(x<b.x)return a.x==b.x?a.y:mix(a.y,b.y,(x-a.x)/(b.x-a.x));a=b;}
 return a.y;
}
float leftEdge(float y){
 return curve(y,{{0,998},{38,958},{85,927},{129,902},{170,893},{220,893},{258,884},{299,885},{344,887},{377,896},{411,887},{435,892},{448,897},{465,913},{476,937},{489,980},{503,1017},{607,1002},{655,988},{790,945}});
}
float mask(float x,float y,float l){
 if(y>560&&x<1004){
   // Dark coat silhouette separated from the charcoal of the backdrop.
   float b=0;
   float near=curve(x,{{292,985},{387,835},{487,725},{568,694},{730,635},{829,585},{865,575},{982,605},{1003,607}});
   float side=step(26,9,l)*step(near-18,near-4,y);
   b=max(step(near-2,near+12,y)*step(48.f,31.f,l),side);
   if(x<580)b=max(b,step(871-(x-380)*.4f,845-(x-380)*.4f,y)*step(32,15,l)*step(383,395,x)*step(565,537,x)*step(850-(x-390)*1.22f,853-(x-390)*1.22f,y));
   return max(b,mix(step(887-(x-389)*.52f,899-(x-389)*.52f,y),step(near+7,near+18,y),step(469,518,x)));
 }
 if(x>1003 && x<1040 && y>560)return step(-1,1,x-leftEdge(y));
 if(x>1390 && y>564){
   float edge=curve(x,{{1390,616},{1450,618},{1524,628},{1570,643},{1626,656},{1673,686}});
   float side=max(step(107,67,l)*step(1472,1430,x),step(89,49,l)*step(edge-11,edge-1,y));
   return max(step(edge-1,edge+3,y),side);
 }
 float a=step(-2,2,x-leftEdge(y))*step(1,-1,x-curve(y,{{0,1335},{165,1401},{352,1380},{430,1393},{606,1420},{660,1454}}));
 if(x<1040 && y<606){
  float level=curve(y,{{0,24},{130,26},{225,27},{323,32},{387,38},{430,45},{491,48},{580,54}});
  float hair=step(level,level-13,l)*step(797,815,x);
  a=mix(max(a,hair),hair,step(899,884,x)*step(275,312,y));
  a=mix(a,hair,step(432,463,y)*step(1025,1005,x)*step(596,565,y));
 }
 if(x>1300)a=max(a,step(102,47,l)*step(1570,1515,x)*step(582,569,y));
 return a;
}
struct Rig{
 float u,t,inhale,lift,track,side,glide;
 Mat head,body;
 V eye,forward,right,down,shift;
 void pose(float time){
   u=time;t=tau*u;
   lift=.5f-.5f*cosf(t+.14f*sinf(t));
   inhale=.5f-.5f*cosf(t+.44f+.19f*sinf(t));
   track=.5f-.5f*cosf(t-.5f);
   side=sinf(t-.84f);
   head=rot(.082f*(lift-.52f),.100f*(lift-.45f)+.033f*sinf(t),.141f*(lift-.5f));
   body=rot(.008f*inhale,.017f*side,.006f*side);
   shift={4*sinf(t-.18f),-11.f*inhale,13.f*inhale};
   // The camera travels on a curved rail. Aim below the jaw as the lens closes in.
   V target={1200+20*sinf(t+.2f),501+43*track,85};
   V offset=rot(.015f*side,-.055f*side)*V{0,0,(f-85)/(1.067f+.212f*track)};
   eye=target+offset;forward=-offset.unit();right=forward.cross({0,1,0}).unit();down=right.cross(forward);
   glide=933+575*(.5f-.5f*cosf(t-.45f));
 }
 V direction(float x,float y)const{
  return (forward*f+right*((x+.5f)*U/W-c.x)+down*((y+.5f)*H/Y-c.y)).unit();
 }
 V project(V p)const{
   V q=p-eye;float s=f/q.dot(forward);
   return {(c.x+s*q.dot(right))*W/U-.5f,(c.y+s*q.dot(down))*Y/H-.5f,q.len()};
 }
 V position(float x,float y)const{
  // Fit skull and cheek planes, zygoma, bridge, brow, lips, jawline and pinna.
  float skull=225*sqrtf(max(.015f,1.f-sq((x-1142)/318)-.50f*sq((y-162)/342)));
  float face=skull+47*blob((x-1112)/113,(y-184)/64)
        +89*blob((x-960)/55,(y-185)/41)+39*blob((x-992)/42,(y-140)/79)
        -26*blob((x-1082)/66,(y-105)/25)+24*blob((x-1080)/118,(y-55)/24)
        +49*blob((x-952)/91,(y-264)/52)+71*blob((x-1009)/122,(y-387)/69)
        -43*blob((x-1313)/85,(y-155)/157)+41*blob((x-1367)/51,(y-213)/72);
  float sidebraid=step(1390,1439,x)*step(665,522,y);
  float loose=step(904,859,x)*step(466,400,y)+step(1048,999,x)*step(424,493,y)*step(619,549,y);
  float hair=max(sidebraid,loose);
  face=mix(face,-55+13*sinf(x*.09f),sidebraid);
  face=mix(face,162-54*step(401,547,y),loose);
  // Continuous neck and clavicles, cap of the deltoid, and raised jacket lapels.
  float xc=(x-1210-.032f*(y-526))/236;
  float neck=178*sqrtf(max(.08f,1-xc*xc))+26*blob((x-1180)/55,(y-509)/56);
  float chest=65+139*expf(-sq((x-1205)/420))+30*blob((x-1111)/163,(y-860)/114)
       +43*blob((x-738)/119,(y-822)/118)+47*blob((x-1540)/96,(y-807)/115);
  float trunk=mix(neck,chest,step(601,839,y));
  trunk=mix(trunk,chest,step(192,252,fabsf(x-1212)));
  float j=curve(x,{{880,468},{990,480},{1117,464},{1217,436},{1296,393},{1360,290},{1407,306}});
  float jaw=max(step(j+64,j-26,y),hair);
  float z=mix(trunk,face,jaw);
  V p=unproject(x,y,z),p0={1211,664,0},hinge={1257,327,8};
  V torso=p0+body*(p-p0)+shift*(.90f+.1f*step(670,840,y));
  V cranium=hinge+head*(p-hinge)+shift*.54f+V{2.f*side,-4*lift,0};
  float influence=max(step(j+185,j-24,y),hair);
  V q=mix(torso,cranium,influence);
  float end=step(104,460,y);
  q+=V{sin(t-.3f-end*.78f)*9,1.7f*sinf(t-.51f),4*cosf(t-.3f)}*(hair*end*.64f);
  return q;
 }
} rig;
// Smooth chain centerline at each visible round setting, from the left temple side to the right.
const V knots[]={{994,649},{996,664},{1001,679},{1008,693},{1017,706},{1028,719},{1039,730},{1052,741},{1066,751},{1081,761},{1097,771},{1113,779},{1130,788},{1147,795},{1165,802},{1183,807},{1202,812},{1221,815},{1240,817},{1259,817},{1278,815},{1296,811},{1314,806},{1332,800},{1349,792},{1365,783},{1380,772},{1394,761},{1407,748},{1419,735},{1429,721},{1437,706},{1443,690},{1446,674},{1445,659}};
constexpr int K=sizeof(knots)/sizeof(*knots);
V gems[K],img[K];
void setup(){
 mesh.clear();stones.clear();lod=0;
 // Perspective texture coordinates are stored alongside the normals as vertex attributes.
 int cols=0;
 for(int y=-100;y<=1020;y+=4){
   int i=0;
   for(int x=260;x<=1772;x+=4){
    int a=mesh.vert(rig.position(x,y)/scale,{float(x),float(y)});
    if(i && cols)mesh.quad(a-cols-1,a-cols,a,a-1,4);
    ++i;
   }
   cols=i;
 }
 S.rig=rot(.3f+.45f*rig.lift,.78f*rig.side,.4f+.44f*rig.inhale);
 for(int i=0;i<K;i++){
   V a=knots[i],p=rig.position(a.x,a.y);
   V e=(rig.eye-p).unit();gems[i]=p+e*13.6f;
   img[i]=rig.project(gems[i]);
 }
 for(int i=0;i<K;i++){
   V p=gems[i],a=knots[i];
   V dir=(gems[min(i+1,K-1)]-gems[max(0,i-1)]).unit();
   V side=V{.49f*(a.x-1219)/231,.13f,1}.cross(dir).unit();
   V front=dir.cross(side);
   float bend=.048f*sinf(.25f*i+rig.t-.6f);
   Pose linkPos={p/scale,Mat{dir,side,front}*rot(.12f*sinf(.67f*i)+bend,.027f*cosf(i*.8f))};
   link(linkPos,i,SILVER);
 }
 mesh.build();
}
float bg(V d) {
 const V p=rig.eye+d*((-1270-rig.eye.z)/d.z);
 float x=p.x,y=p.y, a=y+.38f*(x-1740)-302;
 float beam=expf(-sq(a/210)-sq((x-2045)/594));
 float falloff=expf(-sq((x-1765)/907)-sq((y-374)/1023));
 return 15+12*step(-700,1660,x)+(45+23*rig.lift)*falloff+(83+52*rig.lift)*beam;
}
V trace(float x,float y){
 V d=rig.direction(x,y), o=rig.eye/scale;
 RayHit h;
 float ambient=bg(d);
 if(!cast(h,o,d))return V{ambient*.961f,ambient*.978f,ambient};
 auto tri=mesh.t[h.prim];
 V p=(o+d*h.tfar);
 if(tri.mat!=4){
   V a=tri.mat==STONE?stoneColor(stones[tri.part],p,h.d,normal(h)):metalColor(p,h.d,normal(h),tri.mat);
   float pos=p.x*scale+.12f*(p.y*scale-773);
   float b=gauss((pos-rig.glide)/48.f);
   float l=a.lum()*(1.54f+1.85f*b);
   float val=clamp(27+250*sqrtf(l/(l+1.21f))+17*b,0.f,295.f);
   return mix(mono(val),a*(val/(a.lum()+.001f)),.095f);
 }
 Idx v=tri.ids;V a=mesh.n[v.a],b=mesh.n[v.b],e=mesh.n[v.c];
 V uv=a+(b-a)*h.u+(e-a)*h.v;
 float X=uv.x,T=uv.y;
 V pixel=sample(X,T);
 float l=pixel.lum();
 float alpha=mask(X,T,l);
 V sky=V{.973f,.988f,1.f}*ambient;
 if(alpha<.001f)return sky;
 // Rake a narrow stripbox across the faceted row and a softer flag over the face.
 V n=h.N.unit();if(n.dot(d)>0)n=-n;
 float q=p.x*scale+.17f*(p.y*scale-680)-rig.glide;
 float z=gauss(q/148);
 float rake=.48f+.52f*clamp01(n.dot(V{-.48f,-.54f,.68f}.unit()));
 float rim=clamp01(n.dot(V{.85f,-.25f,.1f}));
 float face=step(580,398,T);
 float sheen=gauss((X+.31f*T-1098-166*rig.side)/152.f);
 float light=.75f+(.12f+.32f*z)*rake+.21f*rim+.34f*face*sheen+.14f*rig.inhale;
 float spec=gauss(q/39.f)*sq(l/253.f)*step(529,675,T);
 V result=pixel*light+V{57,63,68}*spec;
 // Focus on the collar as the subject raises his head. Use the measured
 // distance from the moving lens for the near / far blur, protecting the hair edge.
 float focus=mix(img[12].z+35.f,img[19].z,rig.track);
 float coc=min(2.2f,abs(h.tfar*scale-focus)*.004f+face*rig.track*.89f);
 if(coc>.23f&&T>5&&X<1667&&X>5){
  V blur=(sample(X+coc*.8f,T+coc*.42f)+sample(X-coc*.8f,T-coc*.42f)+
   sample(X+coc*.42f,T-coc*.8f)+sample(X-coc*.42f,T+coc*.8f))*.25f;
  result=mix(result,blur*light,step(.21f,1.32f,coc)*.73f);
 }
 return mix(sky,result,alpha);
}
struct Glint{float x,y,pow,r,angle;};
vector<Glint> lights;
void render(int k){
 rig.pose(k/120.f);setup();
 lights.clear();
 for(int j:{4,9,14,17,20,23,26,29,32}){
   float u=(gems[j].x-rig.glide+.17f*(gems[j].y-685))/26;
   float hit=gauss(u)*(j==17?.88f:j==26?.68f:.15f+.27f*rand1(j));
   if(hit>.004f)lights.push_back({img[j].x,img[j].y,hit,(j==17?83.f:64.f),.34f+.09f*rig.side});
 }
 V ear=rig.project(rig.position(1342,261));
 lights.push_back({ear.x,ear.y,.52f*gauss((rig.u-.67f)/.04f),46,.4});
 vector<int> bottom(W,0),top(W,Y);
 for(auto p:img)for(int i=max(0,int(p.x)-19);i<=min(W-1,int(p.x)+19);i++){
   bottom[i]=max(bottom[i],int(p.y)+16);top[i]=min(top[i],int(p.y)-16);
 }
 #pragma omp parallel for schedule(dynamic,8)
 for(int j=0;j<Y;j++)for(int i=0;i<W;i++){
   V col;
   if(j>=top[i]&&j<=bottom[i]){
    for(auto off: {V{-.32f,-.15f},V{.15f,-.32f},V{.32f,.15f},V{-.15f,.32f}})col+=trace(i+off.x,j+off.y)*.25f;
   } else col=trace(i,j);
   for(auto a:lights){
    float x=(i-a.x)/a.r,y=(j-a.y)/a.r;
    if(fabsf(x)>1||fabsf(y)>1)continue;
    float q=fabsf(x*cosf(a.angle)+y*sinf(a.angle)),r=fabsf(y*cosf(a.angle)-x*sinf(a.angle));
    float glow=.49f/(1+49*(x*x+y*y))+.74f*gauss(min(q,r)/.012f)*sq(max(0.f,1-max(q,r)))+.29f*gauss(sqrtf(x*x+y*y)*7);
    col+=V{205,222,247}*(glow*a.pow);
   }
   float vignette=1.f-.123f*(sq((i-1004)/1110.f)+sq((j-444)/616.f));
   float grain=(rand1((k%120)*W*Y+j*W+i)-.5f)*1.4f;
   for(int z=0;z<3;z++)out[(j*W+i)*3+z]=clamp(col[z]*vignette+.5f+grain,0.f,255.f);
 }
 rtcReleaseScene(scene);
 fwrite(out.data(),1,out.size(),stdout);
}
int main(int argc,char**argv){
 if(fread(texture.data(),1,texture.size(),stdin)!=texture.size())return 1;
 for(int i=0;i<U*H;i++)plate[i]={float(texture[3*i]),float(texture[3*i+1]),float(texture[3*i+2])};
 dev=rtcNewDevice("threads=8");cut.setup();
 int first=argc>1?atoi(argv[1]):0,last=argc>2?atoi(argv[2]):120,each=argc>3?atoi(argv[3]):1;
 for(int k=first;k<last;k+=each)render(k);
 rtcReleaseDevice(dev);
}

