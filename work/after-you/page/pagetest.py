import asyncio,http.server,threading,os,sys,json
from playwright.async_api import async_playwright
os.chdir('/home/claude/after-you/page')
class Q(http.server.SimpleHTTPRequestHandler):
    def do_GET(s):
        if s.path.endswith('.mp3'):
            b=open('/home/claude/after-you/song/dist/after-you-remaster.mp3','rb').read(); r=s.headers.get('Range'); a,e=0,len(b)-1
            if r: x=r.split('=')[1].split('-'); a=int(x[0] or 0); e=int(x[1]) if x[1] else e
            s.send_response(206 if r else 200); s.send_header('Content-Type','audio/mpeg'); s.send_header('Accept-Ranges','bytes'); s.send_header('Content-Length',str(e-a+1))
            if r: s.send_header('Content-Range',f'bytes {a}-{e}/{len(b)}')
            s.end_headers()
            try: s.wfile.write(b[a:e+1])
            except Exception: pass
        else: super().do_GET()
    def log_message(s,*a): pass
    def translate_path(s,p):
        if p.startswith('/media/music/gallery/after-you-remaster.mp3'): return '/home/claude/after-you/song/dist/after-you-remaster.mp3'
        return super().translate_path(p)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Q); threading.Thread(target=srv.serve_forever,daemon=True).start(); U=f'http://127.0.0.1:{srv.server_port}/index.html'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        for name,kw in (('desk',dict(viewport=dict(width=1440,height=810))),('phone',dict(viewport=dict(width=390,height=844),device_scale_factor=3,is_mobile=True,has_touch=True))):
            c=await b.new_context(**kw); g=await c.new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e)[:300])); await g.goto(U); await g.wait_for_selector('#lift:not([hidden])',timeout=20000); await g.wait_for_timeout(600); await g.screenshot(path=f'/tmp/p_{name}_0.png')
            await g.keyboard.press('Tab'); f1=await g.evaluate('document.activeElement.id||document.activeElement.tagName')
            await g.click('#play') if name=='desk' else await g.tap('#play'); await g.wait_for_timeout(1200); t1=await g.evaluate('document.querySelector("#a").currentTime'); await (g.click('#f5') if name=='desk' else g.tap('#f5')); await g.wait_for_timeout(1500); t2=await g.evaluate('document.querySelector("#a").currentTime')
            await g.keyboard.press('ArrowUp'); await g.wait_for_timeout(300); t3=await g.evaluate('document.querySelector("#a").currentTime'); await g.click('#play') if name=='desk' else await g.tap('#play'); pz=await g.evaluate('document.querySelector("#a").paused')
            if name=='desk': await g.evaluate('__ride.seek(9.6)'); await g.mouse.move(420,560); await g.wait_for_timeout(1500); await g.screenshot(path='/tmp/p_desk_look.png')
            await g.evaluate('__ride.seek(104.7)'); await g.wait_for_timeout(900); await g.screenshot(path=f'/tmp/p_{name}_1.png'); await g.evaluate('__ride.seek(39)'); await g.wait_for_timeout(900); await g.screenshot(path=f'/tmp/p_{name}_2.png')
            lab=await g.evaluate('[...document.querySelectorAll("#ctl button")].filter(b=>b.getBoundingClientRect().width<(innerWidth<500?34:30)).map(b=>b.id+":"+Math.round(b.getBoundingClientRect().width))')
            print(name,'first focus',f1,'| playing',round(t1,2),'| floor 5 ->',round(t2,2),'| up ->',round(t3,2),'| paused',pz,'| small targets',lab,'| errors',er)
        await b.close()
asyncio.run(main())
