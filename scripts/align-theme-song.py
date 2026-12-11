"""Offline word-time alignment of the original TimePalette recording. No audio upload."""
import json, re, difflib, hashlib
from pathlib import Path
from faster_whisper import WhisperModel
import subprocess
import imageio_ffmpeg
import numpy as np

source=Path('src/assets/audio/timepalette_theme.mp3')
lyrics=Path('src/components/theme-song/themeSongData.js').read_text()
lines=[m[0] or m[1] for m in re.findall(r"""^\s*\[(?:'([^']*)'|"([^"]*)"),\s*'[^']*'\]""",lyrics,re.M)]
assert len(lines)==28, f'Expected 28 lyric lines, got {len(lines)}'
def words(s):
    return re.findall(r"[a-z0-9]+(?:'[a-z]+)?",s.lower().replace('’',"'").replace('timepalette','time palette'))
expected=[]; owners=[]
for i,line in enumerate(lines):
    w=words(line);expected.extend(w);owners.extend([i]*len(w))
model=WhisperModel('small.en',device='cpu',compute_type='int8',cpu_threads=4)
pcm=subprocess.check_output([imageio_ffmpeg.get_ffmpeg_exe(),'-v','error','-i',str(source),'-f','f32le','-ac','1','-ar','16000','-'])
audio=np.frombuffer(pcm,dtype=np.float32).copy()
segments,info=model.transcribe(audio,language='en',beam_size=5,word_timestamps=True,vad_filter=False,condition_on_previous_text=False)
actual=[]; times=[]
for segment in segments:
    for w in segment.words or []:
        tokens=words(w.word)
        for j,token in enumerate(tokens):
            actual.append(token);times.append((w.start+(w.end-w.start)*j/len(tokens),w.start+(w.end-w.start)*(j+1)/len(tokens)))
matcher=difflib.SequenceMatcher(None,expected,actual,autojunk=False)
matches={}
for a,b,n in matcher.get_matching_blocks():
    for j in range(n):matches[a+j]=b+j
coverage=len(matches)/len(expected)
rows=[]
for i,line in enumerate(lines):
    ids=[j for j,k in enumerate(owners) if k==i]
    pairs=[(j,matches[j]) for j in ids if j in matches]
    if not pairs:rows.append(None);continue
    first,last=pairs[0],pairs[-1]
    start=times[first[1]][0];end=times[last[1]][1]
    rows.append({'line':line,'start':round(start,3),'end':round(end,3),'coverage':round(len(pairs)/len(ids),3),'firstMatched':first[0]==ids[0],'lastMatched':last[0]==ids[-1]})
result={'sha256':hashlib.sha256(source.read_bytes()).hexdigest(),'duration':info.duration,'coverage':coverage,'lines':rows}
print('ALIGNMENT_JSON='+json.dumps(result,ensure_ascii=True,separators=(',',':')),flush=True)
if coverage<.8 or any(r is None or r['coverage']<.5 or not r['firstMatched'] for r in rows):
    raise SystemExit('Insufficient confidence for automated release; review the recording manually.')
