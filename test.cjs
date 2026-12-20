const assert=require('node:assert/strict');
const local=require('./background.js');
for (const url of ['http://localhost:3000','https://127.0.0.1','http://[::1]']) assert.ok(local(url));
for (const url of ['https://localhost.example.org','file:///tmp','https://localhost@example.org','invalid']) assert.ok(!local(url));
assert.deepEqual(require('./manifest.json').permissions,['activeTab','scripting']);
const source=require('node:fs').readFileSync(require.resolve('./picker.js'),'utf8');
assert.doesNotMatch(source,/fetch\(|XMLHttpRequest|outerHTML|innerHTML|localStorage|document\.cookie/);
console.log('Origin, permission and source checks passed');

// Run the content script against a small DOM fixture. Exercise the click path
// without sharing the page's URL, fields or original text with the clipboard.
const vm = require('node:vm');
class Element {
  constructor(localName) { this.localName=localName; this.children=[]; this.style={}; }
  append(node) { this.children.push(node); node.parentElement=this; }
  attachShadow() { this.shadow=new Element('root'); return this.shadow; }
  focus() {}
  remove() { this.removed=true; }
}
const root=new Element('html'), handlers={};
const context={
  Element, AbortController, location:new URL('http://localhost:8000/private?note=hidden'),
  document:{documentElement:root, createElement:tag=>new Element(tag)},
  window:{addEventListener:(name,fn)=>{handlers[name]=fn;}},
  navigator:{clipboard:{writeText:async value=>{context.copied=value;}}}
};
const button=new Element('button');
button.textContent='hidden';
root.append(button);
vm.runInNewContext(source,context);
const host=root.children[1], panel=host.shadow.children[2];
handlers.click({isTrusted:true,target:button,preventDefault(){},stopImmediatePropagation(){}});
panel.children[2].value='Move right';
(async()=>{
  await panel.children[3].onclick({isTrusted:false});
  assert.equal(context.copied,undefined);
  await panel.children[3].onclick({isTrusted:true});
  assert.equal(context.copied,'Element: html:nth-child(1) > button:nth-child(1)\nChange: Move right');
  assert.equal(host.removed,true);
  console.log('Selection, copy and cleanup passed');
})().catch(error=>{console.error(error);process.exitCode=1;});
