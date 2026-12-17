const md=markdownit({html:false,breaks:true}).disable('image')
md.validateLink=url=>!!safeLink(url)
const inlineMd=markdownit({html:false}).disable(['image','link','autolink'])
function markdown(node,value){
 node.classList.add('md')
 node.innerHTML=md.render(value||'')
 node.querySelectorAll('a').forEach(a=>{a.target='_blank';a.rel='noopener noreferrer'})
}
function render(doc,data,active=-1){
 const q=s=>doc.querySelector(s)
 doc.title=q('h1').textContent=q('.brand').lastChild.textContent=data.name
 q('.cover p').textContent=data.intro
 q('#bio').textContent=data.bio
 doc.querySelectorAll('details,.reader,.projectRow').forEach(el=>el.remove())
 data.entries.forEach(([section,tag,title,summary,body,img,layout,caption,size,align,width],i)=>{
  const item=doc.createElement('details')
  item.innerHTML='<summary><small></small><h3></h3><span></span></summary><article><div></div></article>'
  item.dataset.id=data.entries[i][12]||section+'-'+i;const a=item.querySelector('article')
  item.querySelector('small').textContent=tag
  item.querySelector('h3').textContent=title
  item.querySelector('span').innerHTML=inlineMd.renderInline(summary||'')
  markdown(a.firstChild,body)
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
  if(/^https:\/\//i.test(v)){
   const dest=new URL(v)
   return dest.username||dest.password?'':dest.href
  }
  if(!v.includes(':')&&/\.(html?|pdf)([?#].*)?$/i.test(v)&&!v.startsWith('/'))return v
 }catch{}
 return ''
}
function showBlocks(article,blocks){
 for(const b of blocks||[]){
  const node=article.ownerDocument.createElement(({heading:'h4',text:'div',code:'pre',image:'figure',video:'figure',link:'a'})[b.type]||'p')
  if(b.type==='text')markdown(node,b.text)
  else node.textContent=b.text
  if(b.type==='link'){
   const url=safeLink(b.url)
   node.className='resource'
   node.textContent=(b.text||url||'请填写有效链接')+' ↗'
   if(url){node.href=url;node.target='_blank';node.rel='noopener noreferrer'}
  }
  if(b.type==='image'||b.type==='video'){
   if(!b.src)continue
   node.innerHTML=(b.type==='video'?'<video controls playsinline preload="none"></video>':'<img>')+'<figcaption></figcaption>'
   if(b.type==='video')node.firstChild.setAttribute('aria-label',b.text||'项目视频')
   node.firstChild.src=b.src
   node.firstChild.alt=node.lastChild.textContent=b.text
   node.style.width=b.width+'%'
   node.style.marginInline='auto'
  }
  article.after(node)
  article=node
 }
}

function enablePages(document=window.document,editor=false){
 const win=document.defaultView
 let localHash=''

 const main=document.querySelector('main')
 const cards=[...main.querySelectorAll('details')]
 const page=document.createElement('section')
 page.className='reader'
 page.hidden=true
 main.after(page)
 let previous
 function back(){
  if(editor){localHash='';route();return}
  if(history.state?.fromList)history.back()
  else location.hash=panels.get(previous).parentElement.id
 }

 const homeTitle=document.title
 const panels=new Map()
 cards.forEach((card,i)=>{
  const panel=document.createElement('div')
  panel.className='projectRow'
  panel.innerHTML='<a><h3></h3><span class="overview" aria-hidden="true"><span></span></span></a><button type="button" aria-expanded="false"><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.9"/></svg></button>'
  const link=panel.firstChild,button=panel.lastChild,desc=link.lastChild
  const name=card.querySelector('h3').textContent
  link.firstChild.textContent=name
  link.href='#post/'+card.dataset.id
  desc.id='overview-'+i
  desc.firstChild.append(...card.querySelector('summary span').childNodes)
  button.hidden=!desc.textContent.trim()
  button.setAttribute('aria-controls',desc.id)
  button.setAttribute('aria-label',name+'的概述')
  button.onclick=()=>{
   const open=button.getAttribute('aria-expanded')!=='true'
   button.setAttribute('aria-expanded',String(open))
   desc.setAttribute('aria-hidden',String(!open))
  }
  link.onclick=e=>{
   if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
   e.preventDefault()
   if(editor){localHash=link.hash;route(!e.isTrusted);return}
   history.replaceState({y:scrollY},'')
   history.pushState({fromList:true},'',link.hash)
   route()
  }
  panels.set(card,panel)
  card.replaceWith(panel)
 })
 function enter(el,x,y,delay=0){
  if(win.matchMedia('(prefers-reduced-motion: reduce)').matches)return
  el.animate([{opacity:0,transform:'translate('+x+'px,'+y+'px)'},{opacity:1,transform:'none'}],
   {duration:340,delay,fill:'backwards',easing:'cubic-bezier(.22,.72,.22,1)'})
 }
 function route(instant=false,keyboard=false){
  const card=cards.find(c=>'#post/'+c.dataset.id===(editor?localHash:location.hash))
  const section=card?'#'+panels.get(card).parentElement.id:editor?localHash:win.location.hash
  document.querySelectorAll('nav a').forEach(a=>{
   if(a.hash===section)a.setAttribute('aria-current','location')
   else a.removeAttribute('aria-current')
  })
  if(!card&&!previous)return
  page.querySelectorAll('video').forEach(video=>video.pause())
  page.hidden=!card
  main.hidden=!!card
  if(card){
   page.innerHTML='<button aria-label="返回列表"><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24"><path d="M12 5l-7 7 7 7M20 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.9"/></svg></button><div class="pageBody"></div>'
   page.querySelector('button').onclick=back
   const copy=card.cloneNode(true)
   copy.open=true
   const heading=document.createElement('div')
   heading.className='heading'
   copy.querySelector('summary span').remove()
   heading.append(...copy.firstChild.childNodes)
   copy.firstChild.replaceWith(heading)
   copy.prepend(document.createElement('summary'))
   page.lastChild.append(copy)
   page.dataset.type=panels.get(card).parentElement.id
   document.title=heading.querySelector('h3').textContent+' · '+homeTitle
   win.scrollTo(0,0)
   if(!editor&&keyboard)page.firstChild.focus({preventScroll:true})
  }else{
   document.title=homeTitle
   panels.get(previous).firstChild.focus({preventScroll:true})
   if(editor)panels.get(previous).scrollIntoView({block:'center'})
   else if(history.state?.y!=null)scrollTo(0,history.state.y)
   else if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView()
   else scrollTo(0,history.state?.y||0)
  }
  previous=card
  if(instant===true)return
  if(card){
   enter(page.querySelector('.heading h3'),0,8,0)
   enter(page.querySelector('article'),0,12,85)
  }else main.querySelectorAll('.projectRow h3').forEach(title=>enter(title,0,5))
 }
 if(editor){
  document.querySelectorAll('header a,footer a').forEach(a=>a.onclick=e=>{
   e.preventDefault()
   localHash=a.hash
   route(true)
   if(localHash)document.querySelector(localHash)?.scrollIntoView()
   else win.scrollTo(0,0)
  })
  route(true)
  return
 }
 if(!location.hash){
  main.querySelectorAll('.projectRow h3').forEach(title=>enter(title,0,5,35))
 }
 addEventListener('popstate',route)
 addEventListener('keydown',e=>{if(e.key==='Escape'&&previous)back()})
 route()
}


