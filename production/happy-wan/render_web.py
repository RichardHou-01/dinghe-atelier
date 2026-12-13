"""Replace only approved portrait takes in the five Dinghe web edits.

Run from any directory after saving one or more 5 s MP4s in replacements/.
No networking, no uploading and no changes to the live assets. Requires Python
3.9+ and FFmpeg with ffprobe and libx264. All timelines are measured in 24 fps frames.
"""
import csv
import json
import os
import shutil
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent
INBOX = ROOT / "replacements"
OUTPUT = ROOT / "exports"
SHOTS = {1: "01-graphite", 3: "03-concrete", 9: "09-night"}
# A region left out here stays exactly on the existing product/typography timeline.
# Each region is (shot id, first output frame, number of frames).
CUTS = {
    "campaign": (1280, 720, 864, [(1, 0, 72), (3, 144, 72), (9, 576, 72)]),
    "hero": (1600, 900, 240, [(1, 0, 96), (3, 156, 84)]),
    "hero-compact": (800, 1000, 192, [(1, 0, 72), (3, 120, 72)]),
    "hero-mobile": (720, 1280, 192, [(1, 0, 72), (3, 120, 72)]),
    "social": (720, 1280, 504, [(1, 0, 72), (3, 144, 72), (9, 288, 72)]),
}
# Center of the face and chain in each landscape shot. Centering the whole shot
# would crop a shoulder or the chain. Shot 09 uses the new doorway framing.
CENTERS = {1: .723, 3: .678, 9: .440}


def probe(path):
    result = json.loads(subprocess.check_output([
        "ffprobe", "-v", "error", "-print_format", "json", "-show_streams",
        "-show_format", str(path)]))
    v = next((x for x in result["streams"] if x["codec_type"] == "video"), None)
    if not v:
        raise SystemExit(f"No video track in {path.name}")
    duration = float(v.get("duration", result["format"]["duration"]))
    rotation = next((d.get("rotation",0) for d in v.get("side_data_list",[]) if "rotation" in d),0)
    if rotation % 180:
        raise SystemExit(f"Export {path.name} upright before editing, without rotation metadata.")
    return v, duration, any(x["codec_type"]=="audio" for x in result["streams"])


def render(asset_dir, name, inputs, report):
    w,h,count,slots = CUTS[name]
    master = asset_dir / (name+".mp4")
    vertical = h > w
    has_audio = name in ("campaign", "social")
    original,original_secs,original_audio = probe(master)
    if int(original.get("nb_frames",-1))!=count or abs(original_secs-count/24)>.04 or original_audio!=has_audio:
        raise SystemExit(f"Unexpected source timeline: {master.name}")
    # Partition the master only where the user actually supplied a replacement.
    parts = []
    pos = 0
    for shot, start, length in slots:
        use_vertical = vertical and (shot,True) in inputs and (name!="hero-compact" or (shot,False) not in inputs)
        key = (shot,use_vertical)
        if key not in inputs:
            continue
        if pos < start:
            parts.append((None,pos,start-pos))
        parts.append((key,start,length))
        pos = start + length
    target = OUTPUT/master.name
    if not parts:
        shutil.copy2(master, target)
        report.append([name,0,count,"original",""])
        print(name,"unchanged")
        return
    if pos < count:
        parts.append((None,pos,count-pos))
    cmd=["ffmpeg","-hide_banner","-loglevel","error","-y","-filter_complex_threads","2",
         "-threads","2","-i",str(master)]
    filters=[]
    # Reuse the same decoded stream for retained ranges.
    old_count=sum(key is None for key,_,_ in parts)
    if old_count>1:
        filters.append(f"[0:v]split={old_count}"+''.join(f"[base{i}]" for i in range(old_count)))
    old=0
    source_id=0
    for n,(key,start,length) in enumerate(parts):
        if key is None:
            src=f"[base{old}]" if old_count>1 else "[0:v]"
            vf=src+f"trim=start_frame={start}:end_frame={start+length}"
            old+=1
            report.append([name,start,length,"original",""])
        else:
            path,seconds=inputs[key]
            required=length/24
            if seconds < required-.001:
                raise SystemExit(f"{path.name} needs {required:.2f}s for {name}. Export 5s.")
            offset=(seconds-required)/2
            source_id+=1
            cmd+=["-threads","2","-i",str(path)]
            center=.5 if key[1] or not vertical else CENTERS[key[0]]
            crop_x=f"clip(iw*{center}-ow/2,0,iw-ow)"
            # Preserve the entire vertical length and collar in the 4:5 phone cut
            # by starting with the wider take where available.
            vf=(f"[{source_id}:v]setpts=PTS-STARTPTS,trim=start={offset:.6f},setpts=PTS-STARTPTS,"
                f"fps=24,tpad=stop_mode=clone:stop_duration=0.12,trim=end_frame={length},"
                f"scale={w}:{h}:force_original_aspect_ratio=increase:force_divisible_by=2:flags=lanczos,"
                f"crop={w}:{h}:'{crop_x}':(ih-oh)*0.82")
            if name=="campaign" and start==0:
                vf+=",fade=in:0:10"
            report.append([name,start,length,path.name,f"{offset:.4f}"])
        filters.append(vf+f",setsar=1,format=yuv420p,settb=1/24,setpts=N[part{n}]")
    filt=''.join(f"[part{i}]" for i in range(len(parts)))
    filters.append(filt+f"concat=n={len(parts)}:v=1:a=0[out]")
    tmp=target.with_suffix(".new.mp4")
    cmd+=["-filter_complex",";".join(filters),"-map","[out]"]
    if has_audio:
        cmd+=["-map","0:a:0","-c:a","copy"]
    else:
        cmd+=["-an"]
    cmd+=["-c:v","libx264","-pix_fmt","yuv420p","-threads","4","-r","24",
          "-preset","fast","-crf","20","-movflags","+faststart"]
    if name.startswith("hero"):
        cmd+=["-maxrate","2650k","-bufsize","2650k"]
    subprocess.run(cmd+[str(tmp)],check=True)
    v,sec,audio=probe(tmp)
    if (v["width"],v["height"],int(v["nb_frames"]),audio)!=(w,h,count,has_audio) or abs(sec-count/24)>.02:
        raise SystemExit(f"Check {tmp.name} before using it. Unexpected frames, sound or runtime.")
    if name.startswith("hero") and tmp.stat().st_size >= 4000000:
        raise SystemExit(f"{tmp.name} exceeds 4 MB.")
    os.replace(tmp,target)
    print(f"{name}: {w}x{h}  {count} frames  {sec:.1f}s")


def main():
    if not (shutil.which("ffmpeg") and shutil.which("ffprobe")):
        raise SystemExit("Please install FFmpeg with ffprobe first.")
    assets = next((d for d in (ROOT/"originals", ROOT/"../../assets/films",ROOT/"../../dist/assets/films")
                   if all((d/(n+".mp4")).is_file() for n in CUTS)),None)
    if assets is None:
        raise SystemExit("Keep this script in production/happy-wan/ or put the 5 web edits in originals/.")
    INBOX.mkdir(exist_ok=True)
    inputs={}
    for number,slug in SHOTS.items():
        for vertical in (False,True):
            path=INBOX/(slug+("-vertical" if vertical else "")+".mp4")
            if not path.is_file():
                continue
            v,sec,_=probe(path)
            ratio=9/16 if vertical else 16/9
            if abs((v["width"]/v["height"])/ratio-1)>.035 or sec<=(2.99 if vertical or number==9 else (3.99 if number==1 else 3.49)):
                raise SystemExit(f"Check ratio and length of {path.name}. Use a 5 s, "+("9:16" if vertical else "16:9")+" clip.")
            inputs[number,vertical]=(path,sec)
    if not inputs:
        raise SystemExit("No matching MP4 file in replacements/. Start with 01-graphite.mp4.")
    ignored=[p.name for p in INBOX.glob("*.mp4") if p not in {x[0] for x in inputs.values()}]
    if ignored:
        print("Ignored:",", ".join(ignored))
    OUTPUT.mkdir(exist_ok=True)
    report=[["edit","first_frame","frames","source","source_offset_seconds"]]
    for name in CUTS:
        render(assets,name,inputs,report)
    with (OUTPUT/"cuts.csv").open("w",encoding="utf-8-sig",newline="") as f:
        csv.writer(f).writerows(report)
    print("Review exports/ before copying any clips into the site.")


if __name__=="__main__":
    main()
