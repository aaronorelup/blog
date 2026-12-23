// The public tour pairs each short preview with its complete film. Keep the
// original reel intact for the lab, whose stills are keyed by array position.
import { REEL } from './film-reel.js'

const cut = (file, full, changes) => ({
  ...REEL.clips.find(c => c.file === file), full, ...changes
})
// Take two is a 147 MB master where it was made: twelve seconds for the projector, the whole of it at 5 Mbit/s.
const wan = '/media/tea/film/jefrie-happy-wan-2.mp4'
const wanWhole = '/media/tea/film/jefrie-happy-wan-2-full.mp4'

const bad = '/media/bad-very-bad/making-of/a/final_720p.mp4'
const moonlight = '/media/moonlight-v4/moonlight_v4_720.mp4'

export const films = [
  {
    file:'jefrie-happy-wan-2', title:'Finding Jefrie’s voice',
    what:'I wrote her lines and asked Happy Wan to give her a higher, cuter voice. Here’s take two.',
    full:wanWhole, preview:wan, length:11, light:'OzU7KSMnJSgsKR8hGxkaHiAiOjY7KiMnJiksKiAhHh4fHiAiQzxDMCYrJyouKSAiHx8fHiEjQz9GMCYrKCsvKh8gIiEhHB4gTUlRLyQpHyElLSEiIyEiICMkV1NbMiovICAjMigqHx0eIiUnVFFZPDA2IyIlNS8xISAjJykrTUpSPDI4JSYqLiUnJyQmJigrRkVLPDU8Ry00IyMkIyUoICAlMjI2Ojg/QyQrKSAjMS4xJBEWPTI4PkVMMRohGRUZPjQ4KA0RPjtCKzA3LhUbKhwhQjU5IwsPUlFZNDQ7TjhAMiovKCAjIREWVllgQzxDSUhQNisuIyAiLC4zU1hfUlFZVVliLCYpLy0uJigsSU9VOjc+UFdfJysuNDU4KCksQktQOTk/P0NKNTo+PUFFLzE1P0hOOz1DNztBP0RJOT1BNzs/R05UQjI4QkVLPEBEJCQlLC0vSEtPTENKRUhPKyYjLSUhJSMjSU1QS0tSQkVKLCckLCQiJCEfTVRaRURLR0tSNC4xJSAiJiUmTDxESSguRT9FTFBXcU1VaDM8PENJNisyRTE5TVRbIyUpNzM5PkZMMy81OzQ7O0FFJigtQT9HWlVdPDY8REZNQUdNMzM3Ky4zQUdMSj9GPEBHLSonMysoKiosOz9DOjY8Q0NKKSYiJSIiLSYkRU1SNS81X1JbNjQzIx0ePDQ5MDU4QjtBTkJKISIhIyEgHB0eQ0pQPS00TUhQKisrHx4dHR0eQkVLUT5FLS8zLC0uHh0dHB0dPD5EMi81Nj1CKyUmMjIyHR4fSlFXOTg9R05ULjAxNC4vKywtR05UMi0zUU1UNTg6MjM0KCkrNztARz9GQ0JIKCorNTU3JygoNTk+U1NaREdMJCMjKSUlOTEyMjc7VFhfSE5TJiUkLiYnOTIzMDU5VFJaTlRaJyYnLSYoPjU3MTc7UU5VVVxjJScoKCQmPTI1RE1SPT9ET1heKCssIhweNCwuSlNaQ0RKRExSLC8xIiEiSj5DVFNbOTg+OkBFR0NINzQ3QUJGVVZdOjpASVFXPUFFLS0yMjU4RU1TRktSRE1TOj5CNjM3NjY6P0dOR0pQREhPOz5DLy4xNzY5SFBWR0ZORUtRMjU5MDAzNDc6TlVcTEhPS1FXQjg9Pzk/LjAzXWVsRD5FR0hPS09TNjQ3STk9TVVcPDc+R0tRPkJFJiIkOz0/UlVbOzc9Q0pQLS4wIyEiNDY3TUFIQT9FREtQJCMmISAhKiwtRU1UTT5FQjg+Nzs/MjQ5OTs+T0tSPj1DREpPLS4uKCYlKCotQkhNSEJIUFVcMzQ1NjQ2SztANTo/TkJKVVtiKSssKSosMjU5QUhOTEpSSlFYLjAzOTAzJygpUVlgS0xTSFBXODs+QjY7KSosVFRdPDtAHRwfRD5CPSknICAgVVZeNDU6MC80OzI1MigjIB4cVlliMi81QURMPzk9OCglIh4bVVpiJyEnQUZNQjg7MCcjIx8eVVtjKyQqSFBXPzU3KSIeIyEgVFtjNjI5TVVdODEzLSYiISEgVV1lOTY9S1NaPzY4KyYjJycmU1tjPD1DTVVcNS0vKiYkJico'
  },
  {
    file:'draw-by-ear', title:'Draw by Ear (Extended Mix)',
    what:'A pencil, a piece of paper and a drawing lesson at 168 beats a minute. Follow the voices and see what you get.',
    youtube:'kEkIAYg29kY', drawing:true, preview:'/labs/strange-signals/media/draw-by-ear/draw-0b8c3d075157.mp3',
    start:120, length:10, light:'48uw2cmv5Myx1suyvbKc18yy4sqv3c604suw1syzv7Oc1sqx5c2y28ux48uw1suyvbGb1sqx5c6z08Go5M2y2M20wbaf18uy48uw2Miv5Myx2M20vbGb1sqx4sqv3M6048uw1suyv7Od1sqx4smu3c605Myx18yzvrKc1cqx48uw1cSr5s+02s+1wbaf1sqx5c2y1sWs5c2y2c+1wLSd1cqx48qv3M6048uw2c61vbGb08ev4sqv3c+148uw2c61vrKc08eu5c2y2Miv5Myx2s+2vrKc1cqx4sqv0sCo5s6z2c61w7eg1cqx4cmu28yy5c6z18yyvLCa18uy4cit282z5Myx1suxwLSe18yz4cit3M2z5c6z2M20vLCa2Myz48qw0sGo5s+02c61wreg2M2z5Myx2cmw48uw2M20v7Od18yy48uw28yz48qw2M20v7Od1sqx5Myx3s+148qv182zvbCa1sqx5s+01MOq5Myx2M20wbaf2Myz5Myx2Miv5c2z18yzvbKb18yz4smv3M2z5Muw1cqxvrKc2Myz4smu3tC248uw1cqxvrKb2Myz4sqv2Miu5s+018yzv7Od18yz5Mux1cSr5c6z2M20wLSd18uy4smu3c6048qv18yzvLCZ1sqx4sqv3c6048uw18yzv7Kc1cmw48ux2sqx5Myx2M20vbKb18yy48qv0cCn5s+02c20xLih2c204sqv1sWs6NG22Myzv7Od18yz4Met1cSr59C118yzxLih2Myz4Mas1sWs59C118yzwrag2Myz5c6zy7ig6NK32M20yL2l2c205c6z0L6m5c6z182zxbqj2c6048uw0sKp4smv2c60yL2m2c205Myx0sKp4smu2c61yL2l2c205s+0y7mi5Myy29C3yr+o2c605c2zyLae5s+03NG3yr+n2c204smuzLuj5c6z29C3yb6m2c204city7qi5s6z29C2y8Co2c2z48uwybeg59G229G3yb6n2s605s+zwq+Z59G23NG3y8Cp2s605Myxyrmh48uw3NG3x7yl2c2048uwy7uj4sqv29C2y8Co2c205c6zyrmh5Myx29C2yb6n2c205Myxw7GZ5s+029G3zMGp2c204smvybig59C129C3yL2m2s6038Wryrqj5M2y2c61y8Co2s604Maszr2l5c6z2M60yb6m28+148uwxrSc59C12c61y8Cp3NC35c2yyLaf5M2y2c61yL2m3NC35MyxzLyk4cmu2c61yb6m28+25c6zzryk4ciu2M20yr+n28+25tC1yrig48yx2c61y7+o29C25s6zxrSc5M2z2s+2y8Co3NC24sqvzr6m48yx2c+1yL2l28+24Meszr6m4suw2M20y8Co28+14sqvzbyk5M6z2c61yb6n2s+15M2yx7Sd5c602c61y8Cp2s61'
  },
  // Let the film's ended event advance the projector after the final shot.
  cut('bad-very-bad', bad, {
    what:'Basil has thirty seconds to convince a sword merchant that a perfect blade is a terrible one.',
    preview:bad, dur:29.9, light:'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nWw1iWA5m2gpcUIYW0I0XzgUnGs1iWA5nWkqcUcbWmE7Xz0XnWs0iV85m2cpckUZW145YDsVnWs1iV85mmYoc0UaXV86XzoVnGs1iF85mWUocUQZXF45XzoVnWs1iV85mWYpc0UaW146YDoVnWs1iF85mWYoc0UaW146XzoVnGs1iF85mGUoc0UaW146XjoVm2o1h145l2QockUaWl06XTkUnWs2iF86mWUpc0UaW146XDgUnmw1iF85mGUockUaW146XDgUhFo6lWM2f1IsYiseFyRIjlorg1k6lWI0flIsYSoeGCVIjVksglk6lGEzflErYCkeGCRHjFkrgVg6lGEyflErXykfGCRHjVksf1c6lGAxflArXCcfGCRHjFgtf1c6lGAxflArXCcfGCRHjFktflY5k2AwfVErXCcfGCRHjFktfVY6k2AxflEsXCggGCRHjFktfVU5k2AxflEsXCggGCRHi1ktfFU5k18wflEsVyggHCRAf1IselQ5kl8vf1IsUSggICQ5cEore1Q5k18wflEsUSggHyU6cUsrfFU5k2AwflEsUiggHyU6cUsrfFU5lGAxflEsUSggHyQ6cUsrfFU5lGAwflEsUScgHyQ6cUsqfFU5lGAxf1EsUCcfHyQ6cUsqfFU5k2Awf1IsUCcfHyQ6cUsqUzgnbUMgVzceNRkVFRcnTTId'
  }),
  {
    file:'fable-opus-quiet-hour', title:'The Quiet Hour',
    what:'I had Fable 5.2 direct and Opus 5.5 build a film about two paper hands teaching a music box to play. A real AI training run picks the notes.',
    youtube:'9In-Oa7RA40', preview:'/media/three-ai-experiments/fable-opus-quiet-hour.mp4',
    href:'/ledger/three-ai-experiments/#the-quiet-hour-fable-52-and-opus-55s-version', start:10, length:11, light:'RkdGiIh+MTEtJygmUVRLJyYgRkdGiIh+MTEtJykmUlRLJiUfRkdFiYh+MTEtJykmUlRLJiQfRUZFiYh+MTEtJykmUlRLJyUfRkdFiYh+MTEsJykmUlRLKSchRkdFiYh9MTEsJyklUlRLKSgiRkdFiYh9MTEsJyklUlRKKSchRkdFioh9MTEsKCklUlRKKCYgRkdFioh9MTEsKCklUlRKJyUfRkdFioh9MTEsKCklUlRKJiUeRkdFioh9MjEsKCklUlRKJyUfRkdFioh8MjEsKCklUlRKKCYgRkdFiol8MjEsKCklU1RJKichRkdFi4l8MjEsKCklU1RJKighR0dFi4l8MjEsKCklU1RJKScgR0dFi4l8MjEsKCklU1RJKCYfR0dFi4l8MjEsKCklU1RJJyUeR0dEi4l8MjEsKCklU1RJJyUeR0dEi4l8MjIsKCklU1RJKCYfR0dEjIl8MjIsKCklU1RJKScgR0hEjIl8MjIsKCklU1RJKighR0hEjIl7MjIsKCklU1RIKighR0hEjIp7MjIsKCklU1VIKSYfR0hEjIl7MzIsKCklVFVIKCUeR0hFjIl7MzIsKCklVFVIJyUeSEhEjIp7MzIsKCklVFVIKCUeSEhEjYp7MzIsKCklVFVIKSYfSEhEjYp7MzIsKSolVFVIKiggSEhEjYp7MzIsKCklVlZJKyggSEhEjYp7MzIsKCklVFVIKicgUU9JgnxpPTgvSkU8T09DJiUcUU9JgnxpPTgvSkU8UFFDJiUcUU9JgnxpPTgvSkU8UFFDJiUdUU9JgnxpPTgvSkU8UFBDKigfUVBJgnxpPTgvS0U9UFFDLysiUVBJgnxpPTgvPTw0UFFDKykgUlBJgnxpPTgvPTw0UVBDJiUcUlBJgnxpPjgvPTw0UVBDJiUcUlBJgnxpPjgvPTw0UVBDJiUcUlBJgnxpPjgvPTw0UVFDJiUcUlBJgnxoPjgvPTw0UVFDKCYdUlBJg3xoPjgvPT00UVFDLSogUlBJg3xoPjgvPT00UVFDLisiUlBJg3xoPjgvPT00UVFDJyYdU1FJg3xoPjgvPj00UVFDJiUcVVJKlIx4Tkk/WlVLlIp3Z11PVVJKlI14Tkk/WlVLlIp3Z15PVVJKlI15Tkk/WlVLlYt3Z15PVVJLlI15Tkk/WlVLlIt3Z15PVVJLlY15Tkk/WlVLlIt3Z15PVlNLlY55Tkk/W1VMlIt2Z15PVVNLlY54Tkk/WlVLlIp2Z15PVlNLlY55T0k/W1VLlYt3Z15PVlNLlY55T0k/WlVLlYt3Z15PVlNLlo55T0o/W1VLlYt2Z15PVlNLlo55T0o/W1VLlYt2aF5PV1NLlo55T0o/W1VLlYt2aF5PV1RLlo95T0o/W1VLlox2aF9PV1RMlo55T0o/W1VMlox3aF9PWFRMlo95T0o/W1VLlot3aF9PWFRMlo95T0o/WlRLn5R+Z15PWFRMlo95T0o/WlRKnpN9Z15OWFVMlo95T0o/WlRKn5R9Z15OWFVMlo95T0o/WlVKn5R9Z15OWFVMl495UEo/WlVKn5R9Z15OWFVMl495T0o/WlVKnpR9Z15O'
  },
  cut('weights', '/media/a-film-of-mit-s-ai-weight-editing-experiments-from-the-ai-s-side/astra-film.mp4', {
    title:'Inside a changing mind', what:'What would it feel like to have your memories edited? MIT’s experiments from the AI’s point of view.'
  }),
  cut('echo', '/media/tea/film/echo.mp4', {
    what:'I asked Opus 5 to invent a character for itself in Jefrie and BloodTailor’s world. It came back with Echo and a music video.',
    excerpt:'The Mother’s Voice · Singing close-up',
    related:{ label:'Watch Echo in the trenches', href:'/ledger/every-ai-film-so-far/#echo-8-minutes-that-kept-the-painted-look' }
  }),
  cut('still-on-shift-divers', '/media/music/cinema/shift-3.mp4', {
    what:'I cut a dive into a flooded mine to the beat of the jukebox song from my game BLACKWATER.'
  }),
  cut('moonlight', moonlight, {
    file:'moonlight-jetty',
    what:'I tried five ways to film this love song. For this one, I painted over a 3D set to keep the jetty in place.',
    preview:moonlight, start:68.2, length:12, dur:12, light:'CAwUKigoNjIqFBUWUEEwGRgUGR4gICcuGCEqERMPFhcUFyAnGh4gICcuGCEqEhMPFhcVFyAnGh8gICcvGCEqEhMQFxgVFyAnGh8gIikvGCEqExQQFxgVGCAnGR4gISguFyApEhMQFxgVFx8mGR4gIiguGCEpExQQGBgWFh8lGR4gIiguGiIqExQQGRgWFh8lGR4gIiguGiIqExQQGRkXFh8lGR4hIiguGiIqFBQRGhoXFh8lGR4hIiguGiIqFBURGhoYFh4lGB4hIiguGyIqFRURGxsYFh4lGB0hIiguGyMrFRYSHBsZFh4kGB4iIiguHCQrFRYSHRwZFR4kFx4iIiguHCQrFRYSHR0aFR0kFx4jIScuHCMrFhYSHh4bFR0jFx4kIicuHCMrFhcTIB8cFRwjFx4lIiguHCMrFhcTICAdFRwjFh0lISctGyIqFRYSICAdFBsiFh4mIictGyMrFhYTIiIfFBwiFR0lISctGyMrFRYTJCMgFBwjFRwlISctHCMsFRcTJSQhFRsjFBwlISctHCMsFRYTJSQhFRwjExslIictHCMsFRYTJSQhFRwjExslIiguHCQtFRYSJSQiFRwkExslIygvHSQtFBURJSUiFhwkExslJCkvHSUuExMPJSQhFh0lExslIykvHiUuExMPISEfFh0lExslIykvHyYvExMPHh0cFh0lEhslJCkvHyYvFBQQGxsaFh0kExslJCowICcwFBQQGxsZFh0kEhslJSowICcwFBQQGhoYFhwkExolJSowISgxFRQQGRkYFhwjExslJSowISgxFRURGRkXFhwkExslJSowISkyFRURGRgXFhwkExslJSowIikyFBQQGBgXFxwkExslJSowIikyFBQQGBgWFx0kExslJCkvHycxFBQQGBgWFx0kDhciFx8nExkfExkgHR0bExIQDxkkGSEqFBkfFBogHx8cExMRDxkkGiEqFBkgFBohHx8cFBMRDxkkGiIqFBkgFBohIB8dFBQSDxkkGiIqFRkgFBohHx8cFBQSDxkkGyIqFRogFRohHx8cFBMSEBkkGyIqFRogFRohHx4cFRMSEBkkHCIqFhogFRsiHx4cFRQTEBkkHCIqFhofFhwjHh0bFRQTEBkkHCMpFhofFxwjHRwaFhQTEBkkHSMqFhofFx0kHRwaFhUUEBkkHiQqFhoeGB0lHBsZFxUUEBkkHiQpFhoeGB0lGhoYFxUUEBkkHyQpFhkdGB0lGRgXFxUUEBkkHyQpFhkcFx0mGRgXFxUUERkkICUpFRgbFx0mGRgYFxUUERolIicrFRgbFx0nGRoaFhUTERolJCksFxkcGB8oFxgZGhkXEholJiotFxkcGiArFxgbHx4dEhslJyotGRocGiErGBodHx8fExsmJyotGxwdGiEsGBseGxobExwmKCosHB0dGSEsGBseFxcYFBwmKCorHR0cGSAsFxoeFhcYFBwnKCorHh0bGCAsFxofFxgaFR0nKCkqHhwaFyAtFRogGRodFR0nKCkpHRwZGSMxFRogFxkdFh4oKCkoHhsYExsmGR4kFRgcFB0oMTM2KCcmDREYCAsOBAUHJi89LDA2JSUlAQQKBAYJAgMFHiYwIiYrGRkZAQUKBQgLAgQFDBEYEBQXCAoMAQULBAYKAQMEBAkODBEUBggKAQYLAwYJAQMEBAoPDxUZCAoMAQYMAwYJAgMECA8WFBsgCQwOAQcMAwYJAgQE'
  })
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
