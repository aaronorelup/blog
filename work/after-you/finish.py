"""After You: from finished art to finished film and site files. One command, safe to run again.

  python finish.py SITE AUDIO OUT [--keep-frames]

SITE   a checkout of the blog on the branch after-you-live, with public/labs/strange-signals/play/12/art/ filled in
AUDIO  the folder with after-you-remaster-master.wav and after-you-remaster.mp3
OUT    where the film, the thumbnail and the frames go

Needs ffmpeg, Google Chrome (or CHROME=<path>), and python with playwright and pillow.
Writes OUT/After You - music video.mp4 (1920x1080, 60 fps) and OUT/After You - thumbnail.jpg, then puts the site's own
copies into SITE/public (npm run media:push sends them to R2). It uploads nothing and publishes nothing."""
import sys, os, asyncio, base64, functools, http.server, threading, shutil, subprocess, tempfile, glob
from playwright.async_api import async_playwright
from PIL import Image
site, audio, out = map(os.path.abspath, sys.argv[1:4]); here = os.path.dirname(os.path.abspath(__file__)); W = 4; N = 7200
page = os.path.join(site, 'public/labs/strange-signals/play/12'); stage = os.path.join(out, 'stage'); frames = os.path.join(out, 'frames')
wav, mp3 = os.path.join(audio, 'after-you-remaster-master.wav'), os.path.join(audio, 'after-you-remaster.mp3')
for f in (wav, mp3, page + '/ride.js'): assert os.path.exists(f), 'missing ' + f
art = [f for f in glob.glob(page + '/art/*.webp')]; print(len(art), 'pictures in art/'); assert len(art) > 60, 'the art is not there yet: this would film the stand-ins'
chrome = os.environ.get('CHROME') or next((p for p in ('/usr/bin/google-chrome', '/opt/google/chrome/chrome', r'C:\Program Files\Google\Chrome\Application\chrome.exe', r'C:\Program Files (x86)\Google\Chrome\Application\chrome.exe') if os.path.exists(p)), None)
shutil.rmtree(stage, ignore_errors=True); shutil.copytree(page, stage); [shutil.copy(os.path.join(here, 'page', f), stage) for f in ('film.html', 'film.js')]; os.makedirs(frames, exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s, *a): pass
Q.extensions_map = {**Q.extensions_map, '.js': 'text/javascript', '.webp': 'image/webp', '.woff2': 'font/woff2'}   # Windows' registry can say otherwise
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=stage)); threading.Thread(target=srv.serve_forever, daemon=True).start()
name = lambda f: os.path.join(frames, f'{f:05d}.jpg')
async def film():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=chrome, args=['--no-sandbox'])
        async def part(k):
            g = await b.new_page(viewport=dict(width=1920, height=1080)); g.on('pageerror', lambda e: print('PAGE ERROR', str(e)[:300], flush=True))
            await g.goto(f'http://127.0.0.1:{srv.server_port}/film.html'); await g.wait_for_function('window.ready', timeout=90000)
            for f in range(k * N // W, (k + 1) * N // W):
                if os.path.exists(name(f)) and os.path.getsize(name(f)) > 20000: continue
                d = await g.evaluate(f'frame({f}/60)')
                with open(name(f) + '.p', 'wb') as h: h.write(base64.b64decode(d.split(',', 1)[1]))
                os.replace(name(f) + '.p', name(f))
                if f % 300 == 0: print('frame', f, flush=True)
        await asyncio.gather(*(part(k) for k in range(W))); await b.close()
asyncio.run(film()); assert all(os.path.exists(name(f)) for f in range(N))
ff = lambda *a: subprocess.run(['ffmpeg', '-v', 'error', '-y', *a], check=True); tv = 'scale={}:in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p'; tag = ['-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-movflags', '+faststart']
src = ['-framerate', '60', '-start_number', '0', '-i', os.path.join(frames, '%05d.jpg'), '-i', wav]
film = os.path.join(out, 'After You - music video.mp4')
if not (os.path.exists(film) and os.path.getmtime(film) > max(os.path.getmtime(name(f)) for f in range(N))): ff(*src, '-vf', tv.format('1920:1080'), '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-c:a', 'aac', '-b:a', '384k', *tag, film)
P = lambda p: (os.makedirs(os.path.dirname(os.path.join(site, 'public', p)), exist_ok=True), os.path.join(site, 'public', p))[1]
small = P('media/music/cinema/after-you.mp4')
if not (os.path.exists(small) and os.path.getmtime(small) > os.path.getmtime(film)): ff('-i', film, '-i', wav, '-map', '0:v', '-map', '1:a', '-vf', 'scale=1280:720', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '22', '-maxrate', '5M', '-bufsize', '10M', '-c:a', 'aac', '-b:a', '256k', *tag, small)
shutil.copy(mp3, P('media/music/gallery/after-you-remaster.mp3'))
ff('-ss', '88', '-t', '16', '-i', wav, '-af', 'afade=t=in:d=0.05,afade=t=out:st=15:d=1', '-ar', '44100', '-b:a', '160k', P('labs/strange-signals/media/gallery/12-preview-v2.mp3'))
hero = Image.open(name(5736)).convert('RGB')                                                    # 1:35.6, the title standing on the roof
hero.resize((1280, 720), Image.LANCZOS).save(os.path.join(out, 'After You - thumbnail.jpg'), quality=93)
hero.resize((800, 450), Image.LANCZOS).save(P('labs/strange-signals/media/gallery/12-v2.webp'), quality=84, method=6)
hero.resize((960, 540), Image.LANCZOS).save(P('labs/strange-signals/media/music/after-you.webp'), quality=84, method=6)
w, h = hero.size; k = round(w * 630 / 1200); t = (h - k) // 2; hero.crop((0, t, w, t + k)).resize((1200, 630), Image.LANCZOS).save(os.path.join(page, 'share.jpg'), quality=88)
if '--keep-frames' not in sys.argv: shutil.rmtree(frames)
shutil.rmtree(stage, ignore_errors=True); print('DONE. Look at the film before you upload anything.')
