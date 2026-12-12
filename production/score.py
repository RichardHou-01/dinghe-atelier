from scipy.io.wavfile import write
from scipy.signal import butter,sosfilt
import numpy as np
r=48000
t=np.arange(15*r)/r
out=np.zeros((len(t),2))
rng=np.random.default_rng(7)
def sound(x,pan=.5):
 out[:,0]+=x*(1-pan)**.5
 out[:,1]+=x*pan**.5
def key(start,f,a,d,p=.5,beat=.12):
 s=np.maximum(0,t-start)
 env=(1-np.exp(-s*16))*np.exp(-s/d)
 for harmonic,w in [(1,1),(2,.29),(3.001,.13),(4.015,.09),(6.01,.024)]:
  for k in [-1,1]:
   sound(.5*a*w*env*np.sin(2*np.pi*(f*harmonic+k*beat)*s)*np.exp(-(harmonic-1)*s*.39),p+k*.15)
def swell(tt,d,mag,lo,hi):
 for pan in [.2,.8]:
  noise=sosfilt(butter(2,[lo,hi],fs=r,btype='bandpass',output='sos'),rng.normal(size=len(t)))
  sound(noise*np.exp(-((t-tt)/d)**2)*mag,pan)
for at,f in [(0,55),(4.35,43.654),(7.82,36.708),(11.82,55)]:
 key(at,f,.31,3.5);key(at,f*3,.09,2.8)
for at,fr in [(0.35,440),(1.04,659.255),(2.08,880),(4.40,523.25),(5.04,659.25),(7.86,587.33),(8.30,880),(9.2,659.255),(10.4,329.63),(11.88,440),(11.97,659.25),(12.22,1320)]:
 key(at,fr,.09,2.1,.25+.48*rng.random(),.41)
for at in (1.95,4.27,7.76,11.74):
 swell(at,1.03,.10,140,1000);swell(at,.39,.021,3200,6000)
 key(at+.07,48,.24,.41,.5,.3)
for i in range(30):
 off=int(r*rng.uniform(.03,1.15))
 out[off:,i%2]+=out[:-off,1-i%2]*.045*np.exp(-off/37000.)
out*=np.clip((14.91-t)*.48,0,1)[:,None]
write('render/score.wav',r,(out*28200/abs(out).max()).astype('int16'))
