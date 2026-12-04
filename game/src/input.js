const movement = new Set(['KeyW','KeyA','KeyS','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space']);

export function wireHelm(deck, map, dispatch, pointer, state) {
  const held=new Set();
  const keys={Enter:'confirm',NumpadEnter:'confirm',KeyE:'dock',KeyM:'chart',KeyJ:'journal',
    KeyP:'pause',Escape:'back',KeyR:'restart',KeyV:'audio',Slash:'help'};
  function order(e) {
    const s=state();
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    if(s.overlay==='atlas' && e.code.startsWith('Arrow')){
      e.preventDefault();dispatch('cycle',e.code==='ArrowLeft'||e.code==='ArrowUp'?-1:1);return;
    }
    if(e.code==='Enter'&&document.activeElement?.matches('button')&&document.activeElement.offsetWidth>0)return;
    if(movement.has(e.code) && !s.overlay && s.mode==='flight'){
      e.preventDefault();held.add(e.code);return;
    }
    if(keys[e.code]){
      e.preventDefault();
      if(!e.repeat) dispatch(keys[e.code]);
    }
  }
  window.addEventListener('keydown',order);
  window.addEventListener('keyup',e=>held.delete(e.code));
  window.addEventListener('blur',()=>held.clear());
  document.addEventListener('visibilitychange',()=>{
    held.clear();
    if(document.hidden && state().mode==='flight' && !state().overlay)dispatch('pause');
  });
  deck.addEventListener('click',event=>{
    const button=event.target.closest('button[data-action]');
    if(button&&!button.disabled)dispatch(button.dataset.action,button.dataset.id===undefined?undefined:Number(button.dataset.id));
  });
  map.addEventListener('pointerdown',event=>{
    if(event.button!==0)return;
    const box=map.getBoundingClientRect();
    pointer((event.clientX-box.left)*1280/box.width,(event.clientY-box.top)*720/box.height);
  });
  return {
    read:()=>({
      x:Number(held.has('KeyD')||held.has('ArrowRight'))-Number(held.has('KeyA')||held.has('ArrowLeft')),
      y:Number(held.has('KeyS')||held.has('ArrowDown'))-Number(held.has('KeyW')||held.has('ArrowUp')),
      brake:held.has('Space')
    }),
    clear:()=>held.clear()
  };
}
