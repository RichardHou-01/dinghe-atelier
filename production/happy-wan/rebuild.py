"""DINGHE / Reassemble the 36-second cut. Python 3.9+, FFmpeg and ffprobe."""
from pathlib import Path
from shutil import which
from subprocess import run,check_output
import os, json, sys
os.chdir(Path(__file__).resolve().parent)
if not (which('ffmpeg') and which('ffprobe')):
    sys.exit('Install FFmpeg and ffprobe, then run this script again.')
shots=sorted(Path("shots").glob('*.mp4'))
web=next((path for path in (Path('../../assets/films/campaign.mp4'),Path('../../dist/assets/films/campaign.mp4')) if path.is_file()),None)
from_web=not shots
if from_web:
    import csv
    if not web:sys.exit('Provide shots and audio, or the web campaign film in assets/films/.')
    with open('timeline.csv',encoding='utf-8-sig') as f:shots=[Path(row[0]) for row in list(csv.reader(f))[1:]]
elif not Path('audio/score36.wav').is_file():
    sys.exit('Missing audio/score36.wav')
if len(shots)!=12:sys.exit("12 source clips required.")
size='1280:720' if from_web else '1920:1080'
def video_info(p):
    probe=json.loads(check_output(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=width,height,duration,nb_frames:format=duration','-of','json',str(p)]))
    v=probe['streams'][0]
    return v,float(v.get('duration',probe['format']['duration']))
cmd=['ffmpeg','-hide_banner','-loglevel','error','-filter_complex_threads','3','-y']
filters=[]
for i,s in enumerate(shots):
    r=Path('replacements')/s.name
    p=r if r.is_file() else (web if from_web else s)
    meta,duration=video_info(p)
    if duration < 2.99:sys.exit(str(p)+' needs at least 3 seconds.')
    if abs(meta['width']/meta['height']-16/9)>.06:sys.exit(str(p)+' should be a 16:9 clip.')
    # For longer takes use the centered three seconds, preserve the campaign beat.
    off=i*3 if from_web and p==web else max(0,(duration-3)/2)
    print(p,'  start',round(off,3),'s')
    cmd+=['-threads','2','-i',str(p)]
    vf=f'[{i}:v]setpts=PTS-STARTPTS,trim=start={off:.6f},setpts=PTS-STARTPTS,fps=24,tpad=stop_mode=clone:stop_duration=0.16,trim=end_frame=72,scale={size}:force_original_aspect_ratio=increase:flags=lanczos,crop={size},setsar=1,format=yuv420p,settb=AVTB,setpts=PTS-STARTPTS'
    if i==0 and p!=web:vf+=',fade=in:0:10'
    filters.append(vf+f'[s{i}]')
filters.append(''.join(f'[s{i}]' for i in range(12))+'concat=n=12:v=1:a=0[v]')
out='DINGHE-Reedit.mp4'
cmd+=['-i',str(web) if from_web else 'audio/score36.wav','-filter_complex',';'.join(filters),'-map','[v]','-map','12:a:0','-c:v','libx264','-crf','16','-preset','fast','-threads','4','-r','24','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart','-t','36',out]
run(cmd,check=True)
meta,duration=video_info(out)
if abs(duration-36)>.02 or int(meta['nb_frames'])!=864:sys.exit('Unexpected duration. Check replacement lengths.')
print('Ready — '+out+' | '+size+' | 24 fps | 864 frames')
