// Code for something the visitor has just opened. If it did not come, the page starts again (startAgain() in
// index.html) with the same thing open. The caller hears of the failure only when that has been tried already.
export function late(load,open) {
  return load().catch(error=>{
    const viewer=document.querySelector('#viewer')
    if (!startAgain(open || (viewer.open && viewer.dataset.picture))) throw error
    return new Promise(()=>{})
  })
}
