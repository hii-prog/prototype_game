"""Run with Playwright and a local static server. Render checks are separate."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os

ROOT = Path(__file__).resolve().parents[1]
URL = os.environ.get('SWALLOW_URL','http://127.0.0.1:3000/')
errors = []
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get('CHROME_PATH'),
                                args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport=dict(width=390,height=844),has_touch=True,is_mobile=True)
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('console',lambda m: errors.append(m.text) if m.type=='error' else None)
    # Observe state in this test session only. The client, DOM, physics and AI are real.
    page.route('**/scripts/game.js',lambda r:r.fulfill(content_type='text/javascript',
        body=(ROOT/'scripts/game.js').read_text()+"""
        renderer.render=()=>{};
        window.trial={
          info:()=>[currentStage,gameMode,options.level,gameState,entities.length,timeLeft],
          entities,fieldItems,dropObjects,input,
          frames:(n,fps=60)=>{for(let i=0;i<n&&gameState==='playing';i++)advance(1/fps,1/fps,i*1000/fps)},
          finalBite:()=>{timeLeft=.15;handleEntityEaten(entities[1],entities[0])},
          tick:(ms)=>{lastTime=100;tick(100+ms)}
        };"""))
    page.add_init_script("""const raf=requestAnimationFrame.bind(window);
      requestAnimationFrame=fn=>fn.name==='tick'?0:raf(fn);
      let seed=37;Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);""")
    page.goto(URL)
    page.set_default_timeout(8000)
    click=page.click
    ev=page.evaluate
    def choice(button,i):
        click('#'+button)
        page.locator('#choices button').nth(i).click()
    click('#audio')
    click('#settings')
    page.locator('input').first.check()
    click('#close')
    for stage_id,stage in enumerate(['plaza','canal','ring','hill','pinball','maze']):
        choice('place',stage_id)
        for mode_id,mode in enumerate(['versus','solo','onelife']):
            level_id=(mode_id+stage_id)%3
            choice('mode',mode_id)
            choice('level',level_id)
            click('#play-btn')
            assert ev("trial.info()")==[stage,mode,['Easy','Normal','Hard'][level_id],'playing',1 if mode=='solo' else 4,60]
            assert ev('trial.fieldItems[0].dur')==6-level_id
            page.keyboard.down('w')
            ev('trial.frames(23)')
            page.keyboard.up('w')
            assert ev("trial.entities[0].buffKind")=='magnet'
            t=ev('trial.info()[5]')
            page.keyboard.press('Enter')
            assert ev("trial.info()[5]")==t and ev("trial.info()[1]")==mode
            click('#pause')
            assert ev("trial.info()[3]")=='paused'
            page.locator('#choices button').first.click()
            page.wait_for_function('trial.info()[3]==="playing"')
            ev('trial.tick(100)')
            assert abs(ev('trial.info()[5]')-(t-.1))<.001
            ev("trial.frames(3550)")
            if ev("trial.info()[3]")=='playing':
                assert ev("trial.dropObjects.filter(o=>o.kind==='dropcube').length")==6
                if mode=='onelife':
                    ev('trial.finalBite()')
            ev("trial.frames(120)")
            assert ev("trial.info()[3]")=='result'
            if mode=='onelife':assert page.inner_text('#result-rank')=='OUT'
            print(stage,mode,ev('trial.info()[2]'),page.inner_text('#result-rank'))
            if mode=='versus':
                for w,h in [(640,280),(568,320),(667,375),(844,390),(390,844)]:
                    page.set_viewport_size(dict(width=w,height=h))
                    box=page.locator('#replay-btn').bounding_box()
                    assert 0<=box['y']<=h-box['height'],(w,h,box)
            click('#replay-btn')
            assert ev("trial.info().slice(3)")==['playing',1 if mode=='solo' else 4,60]
            click('#pause')
            page.locator('#choices button').last.click()
            assert ev('trial.info()[3]')=='menu'
    assert not errors,errors
    browser.close()
