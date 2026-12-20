(() => {
  if (!['localhost','127.0.0.1','[::1]'].includes(location.hostname) ||
      !['http:','https:'].includes(location.protocol)) return;
  if (globalThis.stopBeam) return globalThis.stopBeam();
  const host = document.createElement('div');
  const shadow = host.attachShadow({mode:'closed'});
  const make = (tag, parent, text='') => {
    const node=document.createElement(tag);
    node.textContent=text;
    parent.append(node);
    return node;
  };
  make('style',shadow,`
    :host {all:initial}
    aside,mark {position:fixed;z-index:2147483647;box-sizing:border-box}
    aside {bottom:20px;right:20px;padding:18px;border-radius:16px;background:#141a26;
      color:#fff;font:15px/1.5 system-ui;width:min(360px,92vw);box-shadow:0 8px 30px #0004}
    mark {pointer-events:none;outline:2px solid #437dff;background:#437dff1f}
    button,textarea {font:inherit;border-radius:7px;border:0;padding:8px;margin:6px 6px 0 0}
    textarea {box-sizing:border-box;width:100%;background:#232e40;color:white}
    button {cursor:pointer;background:#aacfff;color:#101621}
    code {display:block;color:#b6d4ff;overflow-wrap:anywhere}`);
  const box=make('mark',shadow), panel=make('aside',shadow);
  const label=make('strong',panel,'Beam · Click an element or Esc to exit');
  document.documentElement.append(host);
  const events=new AbortController();
  const listen=(name,fn)=>window.addEventListener(name,fn,{signal:events.signal,capture:true});
  const close=globalThis.stopBeam=()=>{ events.abort(); host.remove(); delete globalThis.stopBeam; };
  listen('keydown',e=>{if (e.key==='Escape') close();});
  let picked=false;
  listen('pointermove',e=>{
    if(picked || e.target===host || !(e.target instanceof Element)) return;
    const {x,y,width,height}=e.target.getBoundingClientRect();
    Object.assign(box.style,{left:x+'px',top:y+'px',width:width+'px',height:height+'px'});
  });
  listen('click',e=>{
    if(picked || !e.isTrusted || e.target===host || !(e.target instanceof Element)) return;
    e.preventDefault(); e.stopImmediatePropagation();
    picked=true;
    const parts=[];
    for(let node=e.target;node && parts.length<8;node=node.parentElement){
      const name=node.localName;
      if (!/^[a-z][a-z0-9-]*$/i.test(name)) return close();
      const siblings=node.parentElement ? Array.from(node.parentElement.children) : [node];
      parts.unshift(name+':nth-child('+(siblings.indexOf(node)+1)+')');
    }
    const selector=parts.join(' > ');
    box.remove();
    label.textContent='Beam · Review your brief';
    make('code',panel,selector);
    const input=make('textarea',panel);
    input.placeholder='What should change?';
    input.rows=3;
    input.focus();
    const copy=make('button',panel,'Copy brief');
    copy.onclick=async event=>{
      if(!event.isTrusted || !input.value.trim()) return;
      try {
        await navigator.clipboard.writeText('Element: '+selector+'\nChange: '+input.value.trim());
        close();
      } catch { label.textContent='Clipboard unavailable. Copy the text manually.'; }
    };
    make('button',panel,'Cancel').onclick=close;
  });
})();
