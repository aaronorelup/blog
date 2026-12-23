import sys,asyncio,http.server,threading,functools,os
from playwright.async_api import async_playwright
from PIL import Image,ImageDraw
import io
os.chdir('/home/claude/after-you/page')
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Q); threading.Thread(target=srv.serve_forever,daemon=True).start(); U=f'http://127.0.0.1:{srv.server_port}/shot.html'
async def main(ts,w,h,out,cols,tw):
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); g=await b.new_page(viewport=dict(width=w,height=h)); er=[]
        g.on('pageerror',lambda e:er.append(str(e)[:300])); g.on('console',lambda m:er.append(m.text[:200]) if m.type=='error' else None)
        await g.goto(U); 
        try: await g.wait_for_function('window.ready',timeout=15000)
        except Exception: print('NOT READY',er[:4]); return
        ims=[]
        for t in ts:
            try: d=await g.evaluate(f'(()=>{{const a=performance.now();shot({w},{h},{t},{{}});return [performance.now()-a,document.getElementById("c").toDataURL("image/jpeg",.85)]}})()')
            except Exception as e: print(t,'ERR',str(e)[:400]); continue
            import base64; im=Image.open(io.BytesIO(base64.b64decode(d[1].split(',')[1]))); ImageDraw.Draw(im).text((8,8),f'{t}s {d[0]:.0f}ms',fill='white'); ims.append(im.resize((tw,int(h*tw/w))))
        th=ims[0].height; S=Image.new('RGB',(tw*cols,th*((len(ims)+cols-1)//cols)))
        for i,im in enumerate(ims): S.paste(im,((i%cols)*tw,(i//cols)*th))
        S.save(out,quality=85); print(out,S.size,er[:3]); await b.close()
if __name__=='__main__':
    ts=[float(x) for x in sys.argv[1].split(',')]; w,h=map(int,sys.argv[2].split('x')); asyncio.run(main(ts,w,h,sys.argv[3],int(sys.argv[4]),int(sys.argv[5])))
