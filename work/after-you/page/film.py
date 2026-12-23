"""python film.py stills t,t,t OUT.jpg COLS WIDTH | python film.py render A B   (frames A..B to frames/)"""
import sys,asyncio,http.server,threading,os,base64,io,time
from playwright.async_api import async_playwright
os.chdir('/home/claude/after-you/page')
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Q); threading.Thread(target=srv.serve_forever,daemon=True).start()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-gpu']); g=await b.new_page(viewport=dict(width=1920,height=1080)); g.on('pageerror',lambda e:print('ERR',str(e)[:300],flush=True))
        await g.goto(f'http://127.0.0.1:{srv.server_port}/film.html'); await g.wait_for_function('window.ready',timeout=30000)
        if sys.argv[1]=='stills':
            from PIL import Image,ImageDraw; ims=[]
            for t in map(float,sys.argv[2].split(',')):
                im=Image.open(io.BytesIO(base64.b64decode((await g.evaluate(f'frame({t})')).split(',')[1]))); W=int(sys.argv[5]); im=im.resize((W,W*9//16)); ImageDraw.Draw(im).text((6,6),f'{t:g}',fill='white'); ims.append(im)
            n=int(sys.argv[4]); S=Image.new('RGB',(W*n,W*9//16*((len(ims)+n-1)//n))); [S.paste(im,((i%n)*W,(i//n)*W*9//16)) for i,im in enumerate(ims)]; S.save(sys.argv[3],quality=84)
        else:
            os.makedirs('frames',exist_ok=True); a,z=int(sys.argv[2]),int(sys.argv[3]); t0=time.time()
            for f in range(a,z):
                fn=f'frames/{f:05d}.jpg'
                if os.path.exists(fn) and os.path.getsize(fn)>20000: continue
                d=await g.evaluate(f'frame({f}/60)'); open(fn+'.p','wb').write(base64.b64decode(d.split(',',1)[1])); os.rename(fn+'.p',fn)
                if f%300==0: print(f,round(time.time()-t0),'s',flush=True)
            print('DONE',a,z,flush=True)
        await b.close()
asyncio.run(main())
