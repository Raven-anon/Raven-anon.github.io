function render(doc,data,active=-1){
 const q=s=>doc.querySelector(s)
 doc.title=q('h1').textContent=q('.brand').lastChild.textContent=data.name
 q('.cover p').textContent=data.intro
 q('#bio').textContent=data.bio
 doc.querySelectorAll('details').forEach(el=>el.remove())
 data.entries.forEach(([section,tag,title,summary,body,img,layout,caption,size,align,width],i)=>{
  const item=doc.createElement('details')
  item.innerHTML='<summary><small></small><h3></h3><span></span></summary><article><p></p></article>'
  item.dataset.id=data.entries[i][12]||section+'-'+i;const a=item.querySelector('article')
  ;[tag,title,summary,body].forEach((v,j)=>item.querySelectorAll('small,h3,span,p')[j].textContent=v)
  a.style.fontSize=(size||16)+'px'
  a.style.textAlign=align||'left'
  if(img){
   a.className=layout||'top'
   a.style.setProperty('--width',(width||45)+'%')
   const f=doc.createElement('figure')
   f.innerHTML='<img><figcaption></figcaption>'
   f.firstChild.src=img
   f.firstChild.alt=f.lastChild.textContent=caption||''
   a.prepend(f)
  }
  showBlocks(a,data.entries[i][11]);item.open=i===active
  q('#'+section).append(item)
 })
}
function safeLink(value){
 const v=(value||'').trim()
 if(!v||/[\x00-\x1f\\]/.test(v)||v.startsWith('//'))return ''
 try{
  if(/^https?:\/\//i.test(v))return new URL(v).href
  if(!v.includes(':')&&/\.(html?|pdf)([?#].*)?$/i.test(v)&&!v.startsWith('/'))return v
 }catch{}
 return ''
}
function showBlocks(article,blocks){
 for(const b of blocks||[]){
  const node=article.ownerDocument.createElement(({heading:'h4',text:'p',code:'pre',image:'figure',link:'a'})[b.type]||'p')
  node.textContent=b.text
  if(b.type==='link'){
   const url=safeLink(b.url)
   node.className='resource'
   node.textContent=(b.text||url||'请填写有效链接')+' ↗'
   if(url){node.href=url;node.target='_blank';node.rel='noopener noreferrer'}
  }
  if(b.type==='image'){
   if(!b.src)continue
   node.innerHTML='<img><figcaption></figcaption>'
   node.firstChild.src=b.src
   node.firstChild.alt=node.lastChild.textContent=b.text
   node.style.width=b.width+'%'
   node.style.marginInline='auto'
  }
  article.after(node)
  article=node
 }
}

function enablePages(){
 const main=document.querySelector('main')
 const cards=[...main.querySelectorAll('details')]
 const page=document.createElement('section')
 page.className='reader'
 page.hidden=true
 main.after(page)
 let previous
 function back(){
  if(history.state?.fromList)history.back()
  else location.hash=previous.parentElement.id
 }
 cards.forEach(card=>{


  card.querySelector('summary').onclick=e=>{
   e.preventDefault()
   history.replaceState({y:scrollY},'')
   history.pushState({fromList:true},'','#post/'+card.dataset.id)
   route()
  }
 })
 function route(){
  const card=cards.find(c=>'#post/'+c.dataset.id===location.hash)
  if(!card&&!previous)return
  page.hidden=!card
  main.hidden=!!card
  if(card){
   page.innerHTML='<button>← 返回列表</button><div class="pageBody"></div>'
   page.querySelector('button').onclick=back
   const copy=card.cloneNode(true)
   copy.open=true
   const heading=document.createElement('div')
   heading.className='heading'
   heading.append(...copy.firstChild.childNodes)
   copy.firstChild.replaceWith(heading)
   copy.prepend(document.createElement('summary'))
   page.lastChild.append(copy)
   page.dataset.type=card.parentElement.id
   document.title=heading.querySelector('h3').textContent+' · '+site.name
   scrollTo(0,0)
   page.firstChild.focus({preventScroll:true})
  }else{
   document.title=site.name
   previous.firstChild.focus({preventScroll:true})
   if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView()
   else scrollTo(0,history.state?.y||0)
  }
  previous=card
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
   (card?page:main).animate([{opacity:.25,transform:'translateY('+(card?26:-14)+'px)'},{opacity:1,transform:'none'}],{duration:360,easing:'cubic-bezier(.2,.8,.2,1)'})
  }
 }
 addEventListener('popstate',route)
 addEventListener('keydown',e=>{if(e.key==='Escape'&&previous)back()})
 route()
}

