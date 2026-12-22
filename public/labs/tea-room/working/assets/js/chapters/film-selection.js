// The public tour pairs each short preview with its complete film. Keep the
// original reel intact for the lab, whose stills are keyed by array position.
import { REEL } from './film-reel.js'

const cut = (file, full, changes) => ({
  ...REEL.clips.find(c => c.file === file), full, ...changes
})
const wan = 'https://d8j0ntlcm91z4.cloudfront.net/user_3JeizdYgsjkzlIlusLTNQ74I4li/hf_20261209_195118_54c405ac-0d84-4c53-b05e-7374c9313028.mp4'

export const films = [
  {
    file:'jefrie-happy-wan-2', title:'Finding Jefrie’s voice',
    what:'I wrote her lines and asked Happy Wan to give her a higher, cuter voice. Here’s take two.',
    full:wan, preview:wan, preload:'none', length:11, light:'OzU7KSMnJSgsKR8hGxkaHiAiOjY7KiMnJiksKiAhHh4fHiAiQzxDMCYrJyouKSAiHx8fHiEjQz9GMCYrKCsvKh8gIiEhHB4gTUlRLyQpHyElLSEiIyEiICMkV1NbMiovICAjMigqHx0eIiUnVFFZPDA2IyIlNS8xISAjJykrTUpSPDI4JSYqLiUnJyQmJigrRkVLPDU8Ry00IyMkIyUoICAlMjI2Ojg/QyQrKSAjMS4xJBEWPTI4PkVMMRohGRUZPjQ4KA0RPjtCKzA3LhUbKhwhQjU5IwsPUlFZNDQ7TjhAMiovKCAjIREWVllgQzxDSUhQNisuIyAiLC4zU1hfUlFZVVliLCYpLy0uJigsSU9VOjc+UFdfJysuNDU4KCksQktQOTk/P0NKNTo+PUFFLzE1P0hOOz1DNztBP0RJOT1BNzs/R05UQjI4QkVLPEBEJCQlLC0vSEtPTENKRUhPKyYjLSUhJSMjSU1QS0tSQkVKLCckLCQiJCEfTVRaRURLR0tSNC4xJSAiJiUmTDxESSguRT9FTFBXcU1VaDM8PENJNisyRTE5TVRbIyUpNzM5PkZMMy81OzQ7O0FFJigtQT9HWlVdPDY8REZNQUdNMzM3Ky4zQUdMSj9GPEBHLSonMysoKiosOz9DOjY8Q0NKKSYiJSIiLSYkRU1SNS81X1JbNjQzIx0ePDQ5MDU4QjtBTkJKISIhIyEgHB0eQ0pQPS00TUhQKisrHx4dHR0eQkVLUT5FLS8zLC0uHh0dHB0dPD5EMi81Nj1CKyUmMjIyHR4fSlFXOTg9R05ULjAxNC4vKywtR05UMi0zUU1UNTg6MjM0KCkrNztARz9GQ0JIKCorNTU3JygoNTk+U1NaREdMJCMjKSUlOTEyMjc7VFhfSE5TJiUkLiYnOTIzMDU5VFJaTlRaJyYnLSYoPjU3MTc7UU5VVVxjJScoKCQmPTI1RE1SPT9ET1heKCssIhweNCwuSlNaQ0RKRExSLC8xIiEiSj5DVFNbOTg+OkBFR0NINzQ3QUJGVVZdOjpASVFXPUFFLS0yMjU4RU1TRktSRE1TOj5CNjM3NjY6P0dOR0pQREhPOz5DLy4xNzY5SFBWR0ZORUtRMjU5MDAzNDc6TlVcTEhPS1FXQjg9Pzk/LjAzXWVsRD5FR0hPS09TNjQ3STk9TVVcPDc+R0tRPkJFJiIkOz0/UlVbOzc9Q0pQLS4wIyEiNDY3TUFIQT9FREtQJCMmISAhKiwtRU1UTT5FQjg+Nzs/MjQ5OTs+T0tSPj1DREpPLS4uKCYlKCotQkhNSEJIUFVcMzQ1NjQ2SztANTo/TkJKVVtiKSssKSosMjU5QUhOTEpSSlFYLjAzOTAzJygpUVlgS0xTSFBXODs+QjY7KSosVFRdPDtAHRwfRD5CPSknICAgVVZeNDU6MC80OzI1MigjIB4cVlliMi81QURMPzk9OCglIh4bVVpiJyEnQUZNQjg7MCcjIx8eVVtjKyQqSFBXPzU3KSIeIyEgVFtjNjI5TVVdODEzLSYiISEgVV1lOTY9S1NaPzY4KyYjJycmU1tjPD1DTVVcNS0vKiYkJico'
  },
  cut('echo', '/media/every-ai-film-so-far/echo-excerpt.mp4', {
    what:'I asked Opus 5 to invent a character for itself in Jefrie and BloodTailor’s world. It came back with Echo and a music video.',
    excerpt:true, preview:'/media/every-ai-film-so-far/echo-excerpt.mp4', start:3, length:12, light:'ZGFbOTQuZWFaSEA5LychSEA5ZWJcOTQuZWFbSEA5LychSD85U1hUa3FwS09LMzAnQTQtLioiU1hUanFvS09LMzAnQDQtLioiU1hUanBvS09LMzAnQDMsLioiUlhUaXBuS09LMi8nPzMsLioiUldUaXBuSk5KMy8nPzIrLioiUFZSZ25sSU1JMi8mPjEqLSkhUUU8f2NViWpISCsbQigcFxIMTk1IaWJbakkvNSshPSwkIx8YUldTXWNgOTgzMzAnQDMsLioiUldTXGFfNzgzMzAnQDMsLioiUldTW2FfNzg0MzAnQTMsLioiUldTXGFfNzk0MzAnQDMsLioiUldUXWJhOTs3MzAnQDMsLioiUldUX2VjPD46MzAnQDMsLysjUlhUY2dlQEI+MzAnQDMsLysjUldTemllQkRAMy8nQDMsLyoirIdjkWdZVUI2HBYPVDMjRikYiGE1cl5YRUE8JiEaPSsjKiEZPjo2a2ViS01JMi8nPzErLykiODo2ZmVjTE5KMy8nQDIsMCoiODs2YmVjTE5KMy8nQDIsMCoiOTw4YWZkTE5KMzAnQTMsMCoiPD87YmdlTE5LMzAnQjMtMSoiP0I+Y2hmTE9LMzAnQjMtMSoiR0tGaG1rT1JNNjMqRDUvNS0lTVFNam9uUFNPODQrRjcxNi8nUVZSam9uUFNPODQrRjYwNi8mU1lVam9tUVRPODQsRjYwNy8nW2Fdc3h3WVxYPjsyUkE7QDcwuMTJpKWkprO3a3BwTkZCaWxrrLm+oKKinaquZWtqUUpGY2Zlg4+Ri42Le4aHUlZTUkpFTExIcHt6fn98cHp5SkxHU0tGREI9cHt6f4B9cHp5SkxIVEtGRUM+cXt6gIB9cHp5S01IVEtGRkM+cXx7gIF9cXp6S01JU0pFRkM+cXx7gIF9cXp6S01JU0tGRkM+cXx7gIF9cXp6S01IUkpGRUQ+cXx7gIF+cXp5S01IUktGRUQ/cXx7gIF+cXt6Sk1IUktHRkZAcXx7gIF+cXt6Sk1IVExHR0VAcXx7gIF+cXt6S01IXE1JSkQ/cXx7gYJ/cnt6TE1IbFBMTUI9cnx7g4J/c3t6TE1Jc05KTkE8cnx7hIJ/c3t7TU1JdExITUE8cnx7hYB9dHt6TU1JckpFTEE7cnx7hoB9dHt6TU5JckhDS0E7c3x7h4B9dHt6TU5JcUhCS0E7c3x7h4B8dHt6TU5JcEdBS0E7c3x7iIB8dHt6TU5Jb0ZASkE7c3x7iH98dHp5TU5JcEZASkE7c3x8iH97dHp5TU5Jb0ZASkE7c3x8iH97dXt6TU5Jb0ZASkE7c318iIB8dXt6TU5Jb0ZASkE7d4GAjoWAeoB/UVFMdElCTUM9eIKBj4WBe4GAUlNNdUpDTkQ+eYKCj4WBe4GAUlNNdUpDTkQ+eoSEkIaCfIOCU1RPdktET0U/eIKBjYR/eoB/UVFMdElCTEM9eoOCj4aBfIKBUlNOdkpETkU+cm9qdHJtbG1pOzYwQTgtNy0ic3BrdXFtbG1pOzUvQDgtOC0icG9qdnFsa21oOjUuQDctOC0icHFsdnBsbG1oOjYvQTYsOS0icHJtdnFsbG1oOTUtRDcuOi4icHNudXJtdnJqODQsRzgvOi4icHRuc3BseHFlNzMrSzowOi4icXRvcm9rd2xhNzMrTToxOy4icXVvcG9ra2RcOTQrTToxOi4icXVvcG9qYl9aOTQsTjoxOi4i'
  }),
  {
    file:'draw-by-ear', title:'Draw by Ear (Extended Mix)',
    what:'A pencil, a piece of paper and a drawing lesson at 168 beats a minute. Follow the voices and see what you get.',
    youtube:'kEkIAYg29kY', drawing:true, preview:'/labs/strange-signals/media/draw-by-ear/draw-0b8c3d075157.mp3',
    start:120, length:10, light:'48uw2cmv5Myx1suyvbKc18yy4sqv3c604suw1syzv7Oc1sqx5c2y28ux48uw1suyvbGb1sqx5c6z08Go5M2y2M20wbaf18uy48uw2Miv5Myx2M20vbGb1sqx4sqv3M6048uw1suyv7Od1sqx4smu3c605Myx18yzvrKc1cqx48uw1cSr5s+02s+1wbaf1sqx5c2y1sWs5c2y2c+1wLSd1cqx48qv3M6048uw2c61vbGb08ev4sqv3c+148uw2c61vrKc08eu5c2y2Miv5Myx2s+2vrKc1cqx4sqv0sCo5s6z2c61w7eg1cqx4cmu28yy5c6z18yyvLCa18uy4cit282z5Myx1suxwLSe18yz4cit3M2z5c6z2M20vLCa2Myz48qw0sGo5s+02c61wreg2M2z5Myx2cmw48uw2M20v7Od18yy48uw28yz48qw2M20v7Od1sqx5Myx3s+148qv182zvbCa1sqx5s+01MOq5Myx2M20wbaf2Myz5Myx2Miv5c2z18yzvbKb18yz4smv3M2z5Muw1cqxvrKc2Myz4smu3tC248uw1cqxvrKb2Myz4sqv2Miu5s+018yzv7Od18yz5Mux1cSr5c6z2M20wLSd18uy4smu3c6048qv18yzvLCZ1sqx4sqv3c6048uw18yzv7Kc1cmw48ux2sqx5Myx2M20vbKb18yy48qv0cCn5s+02c20xLih2c204sqv1sWs6NG22Myzv7Od18yz4Met1cSr59C118yzxLih2Myz4Mas1sWs59C118yzwrag2Myz5c6zy7ig6NK32M20yL2l2c205c6z0L6m5c6z182zxbqj2c6048uw0sKp4smv2c60yL2m2c205Myx0sKp4smu2c61yL2l2c205s+0y7mi5Myy29C3yr+o2c605c2zyLae5s+03NG3yr+n2c204smuzLuj5c6z29C3yb6m2c204city7qi5s6z29C2y8Co2c2z48uwybeg59G229G3yb6n2s605s+zwq+Z59G23NG3y8Cp2s605Myxyrmh48uw3NG3x7yl2c2048uwy7uj4sqv29C2y8Co2c205c6zyrmh5Myx29C2yb6n2c205Myxw7GZ5s+029G3zMGp2c204smvybig59C129C3yL2m2s6038Wryrqj5M2y2c61y8Co2s604Maszr2l5c6z2M60yb6m28+148uwxrSc59C12c61y8Cp3NC35c2yyLaf5M2y2c61yL2m3NC35MyxzLyk4cmu2c61yb6m28+25c6zzryk4ciu2M20yr+n28+25tC1yrig48yx2c61y7+o29C25s6zxrSc5M2z2s+2y8Co3NC24sqvzr6m48yx2c+1yL2l28+24Meszr6m4suw2M20y8Co28+14sqvzbyk5M6z2c61yb6n2s+15M2yx7Sd5c602c61y8Cp2s61'
  },
  {
    file:'fable-opus-quiet-hour', title:'The Quiet Hour',
    what:'I had Fable 5.2 direct and Opus 5.5 build a film about two paper hands teaching a music box to play. A real AI training run picks the notes.',
    youtube:'9In-Oa7RA40', preview:'/media/three-ai-experiments/fable-opus-quiet-hour.mp4',
    href:'/ledger/three-ai-experiments/#the-quiet-hour-fable-52-and-opus-55s-version', start:10, length:11, light:'RkdGiIh+MTEtJygmUVRLJyYgRkdGiIh+MTEtJykmUlRLJiUfRkdFiYh+MTEtJykmUlRLJiQfRUZFiYh+MTEtJykmUlRLJyUfRkdFiYh+MTEsJykmUlRLKSchRkdFiYh9MTEsJyklUlRLKSgiRkdFiYh9MTEsJyklUlRKKSchRkdFioh9MTEsKCklUlRKKCYgRkdFioh9MTEsKCklUlRKJyUfRkdFioh9MTEsKCklUlRKJiUeRkdFioh9MjEsKCklUlRKJyUfRkdFioh8MjEsKCklUlRKKCYgRkdFiol8MjEsKCklU1RJKichRkdFi4l8MjEsKCklU1RJKighR0dFi4l8MjEsKCklU1RJKScgR0dFi4l8MjEsKCklU1RJKCYfR0dFi4l8MjEsKCklU1RJJyUeR0dEi4l8MjEsKCklU1RJJyUeR0dEi4l8MjIsKCklU1RJKCYfR0dEjIl8MjIsKCklU1RJKScgR0hEjIl8MjIsKCklU1RJKighR0hEjIl7MjIsKCklU1RIKighR0hEjIp7MjIsKCklU1VIKSYfR0hEjIl7MzIsKCklVFVIKCUeR0hFjIl7MzIsKCklVFVIJyUeSEhEjIp7MzIsKCklVFVIKCUeSEhEjYp7MzIsKCklVFVIKSYfSEhEjYp7MzIsKSolVFVIKiggSEhEjYp7MzIsKCklVlZJKyggSEhEjYp7MzIsKCklVFVIKicgUU9JgnxpPTgvSkU8T09DJiUcUU9JgnxpPTgvSkU8UFFDJiUcUU9JgnxpPTgvSkU8UFFDJiUdUU9JgnxpPTgvSkU8UFBDKigfUVBJgnxpPTgvS0U9UFFDLysiUVBJgnxpPTgvPTw0UFFDKykgUlBJgnxpPTgvPTw0UVBDJiUcUlBJgnxpPjgvPTw0UVBDJiUcUlBJgnxpPjgvPTw0UVBDJiUcUlBJgnxpPjgvPTw0UVFDJiUcUlBJgnxoPjgvPTw0UVFDKCYdUlBJg3xoPjgvPT00UVFDLSogUlBJg3xoPjgvPT00UVFDLisiUlBJg3xoPjgvPT00UVFDJyYdU1FJg3xoPjgvPj00UVFDJiUcVVJKlIx4Tkk/WlVLlIp3Z11PVVJKlI14Tkk/WlVLlIp3Z15PVVJKlI15Tkk/WlVLlYt3Z15PVVJLlI15Tkk/WlVLlIt3Z15PVVJLlY15Tkk/WlVLlIt3Z15PVlNLlY55Tkk/W1VMlIt2Z15PVVNLlY54Tkk/WlVLlIp2Z15PVlNLlY55T0k/W1VLlYt3Z15PVlNLlY55T0k/WlVLlYt3Z15PVlNLlo55T0o/W1VLlYt2Z15PVlNLlo55T0o/W1VLlYt2aF5PV1NLlo55T0o/W1VLlYt2aF5PV1RLlo95T0o/W1VLlox2aF9PV1RMlo55T0o/W1VMlox3aF9PWFRMlo95T0o/W1VLlot3aF9PWFRMlo95T0o/WlRLn5R+Z15PWFRMlo95T0o/WlRKnpN9Z15OWFVMlo95T0o/WlRKn5R9Z15OWFVMlo95T0o/WlVKn5R9Z15OWFVMl495UEo/WlVKn5R9Z15OWFVMl495T0o/WlVKnpR9Z15O'
  },
  cut('still-on-shift-divers', '/media/music/cinema/shift-3.mp4', {
    what:'I cut a dive into a flooded mine to the beat of the jukebox song from my game BLACKWATER.'
  }),
  cut('crimson-coil', null, {
    youtube:'7TusXDOgV4Y', what:'An oil painting of Jefrie and BloodTailor doubles as a late-night sales pitch.'
  }),
  cut('earthlight', null, {
    youtube:'URjg8hSlzz8', what:'One little girl watches an artist draw a lunar city from an empty Moon base.'
  }),
  cut('still-on-shift-heart', '/media/music/cinema/shift-2.mp4', {
    title:'Still on Shift · The Heart',
    what:'An earlier cut of the same song. This time I had AI paint over a rough 3D dive.'
  }),
  cut('weights', '/media/a-film-of-mit-s-ai-weight-editing-experiments-from-the-ai-s-side/astra-film.mp4', {
    title:'Inside a changing mind', what:'What would it feel like to have your memories edited? MIT’s experiments from the AI’s point of view.'
  }),
  cut('moonlight', '/media/moonlight-v4/moonlight_v4_720.mp4', {
    what:'I tried five ways to film this love song. For this one, I painted over a 3D set to keep the jetty in place.'
  }),
  cut('bad-very-bad', '/media/bad-very-bad/making-of/a/final_720p.mp4')
]

// Draw by Ear runs in the projector itself. The song is the clock, just
// as on the original page, so a pause or a seek freezes the right pose.
export async function drawingOn(canvas) {
  await Promise.all([import('/labs/draw-by-ear/score.js'), import('/labs/draw-by-ear/engrave.js')])
  const draw = window.engrave(canvas, window.score)
  let last = -1
  return t => {
    if (Math.abs(last-t) < 1/30) return
    last=t
    draw({t})
  }
}

export function projectorControls(card, sound, section, {step, pause, reducedMotion}) {
  const controls = document.createElement('div')
  controls.className = 'fm-controls'
  const button = (label, html, fn) => {
    const b = document.createElement('button')
    b.type='button'
    b.className='circle'
    b.setAttribute('aria-label',label)
    b.title=label
    b.innerHTML=html
    b.onclick=fn
    controls.append(b)
    return b
  }
  const icon = id => '<svg aria-hidden="true"><use href="#'+id+'"/></svg>'
  const skip = '<svg aria-hidden="true" viewBox="0 0 24 24"><path fill="currentColor" d="M4 5v14l11-7z"/><path d="M19 5v14"/></svg>'
  const playState = paused => {
    const label = paused ? 'Play preview' : 'Pause preview'
    play.innerHTML=icon(paused?'play':'pause')
    play.setAttribute('aria-label',label)
    play.title=label
  }
  const change = offset => { step(offset); playState(false) }
  button('Previous film',skip,()=>change(-1))
  const play = button('Play preview','',()=>playState(pause()))
  playState(reducedMotion)
  button('Next film',skip,()=>change(1))
  controls.append(sound)
  let current
  const watch=button('Watch full film','',()=>section.dispatchEvent(new CustomEvent('watch-film',{detail:current})))
  watch.className='primary'
  card.append(controls)
  return {
    playState,
    select(c) {
      current=c
      const label=c.excerpt?'Watch excerpt':'Watch full film'
      watch.title=label+' · '+c.title
      watch.setAttribute('aria-label',watch.title)
      watch.innerHTML=icon('play')+label
    }
  }
}
