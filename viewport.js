// Paint the map into the browser's available edge-to-edge surface, while Unity
// receives the visible control area separately. Browser chrome remains OS-owned.
(()=>{
 const root=document.documentElement,canvas=document.getElementById('unity-canvas');
 const probe=document.createElement('div');
 probe.setAttribute('aria-hidden','true');
 probe.style.cssText='position:fixed;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';
 document.body.append(probe);
 const state=window.mergeViewport={insets:[0,0,0,0],width:1,height:1,sync};
 function sync(){
  const bounds=canvas.getBoundingClientRect(),style=getComputedStyle(probe),visible=window.visualViewport;
  const y=visible?visible.offsetTop:0,h=visible?visible.height:window.innerHeight;
  state.width=Math.max(1,bounds.width);state.height=Math.max(1,bounds.height);
  state.insets=[parseFloat(style.paddingLeft)||0,Math.max(parseFloat(style.paddingTop)||0,y-bounds.top),parseFloat(style.paddingRight)||0,Math.max(parseFloat(style.paddingBottom)||0,bounds.bottom-y-h)];
 }
 new ResizeObserver(sync).observe(canvas);
 addEventListener('resize',sync);addEventListener('pageshow',sync);
 window.visualViewport?.addEventListener('resize',sync);window.visualViewport?.addEventListener('scroll',sync);
 sync();
})();
