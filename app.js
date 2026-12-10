(()=>{'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const KEY='snapverse-preview-v1',layout=$('.layout');
const fresh=()=>({user:'',profile:{name:'',bio:''},chats:[],active:null,stories:[],blocked:[],reports:[]});
let state;try{state=JSON.parse(localStorage.getItem(KEY))||fresh()}catch{state=fresh()}
let pendingMedia=null;
const save=()=>localStorage.setItem(KEY,JSON.stringify(state));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const initials=s=>(s||'?').trim().split(/\s+/).slice(0,2).map(x=>x[0]?.toUpperCase()||'').join('')||'?';
const toast=s=>{const t=$('#toast');t.textContent=s;t.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove('show'),2300)};
const dialog=id=>$('#'+id).showModal(),closeDialogs=()=>$$('dialog[open]').forEach(d=>d.close());
const chat=id=>state.chats.find(c=>c.id===id);
function profileRender(){const n=state.profile.name||state.user||'Your profile';$('#sideName').textContent=n;$('#sideHandle').textContent='@'+(state.user||'username');$('#sideAvatar').textContent=$('#headerAvatar').textContent=initials(n);$('#chatCount').textContent=state.chats.filter(c=>!c.group&&!c.blocked).length}
function listRender(){const q=$('#search').value.trim().toLowerCase();const items=state.chats.filter(c=>!c.blocked&&(!q||c.title.toLowerCase().includes(q)||c.handle?.includes(q)));$('#chatList').innerHTML=items.length?items.sort((a,b)=>b.updated-a.updated).map(c=>'<button class="chat-item '+(c.id===state.active?'selected':'')+'" data-chat="'+esc(c.id)+'"><span class="avatar">'+esc(initials(c.title))+'</span><span class="chat-copy"><b>'+esc(c.title)+'</b><small>'+esc(c.messages.at(-1)?.text|| (c.group?'Group conversation':'Start a chat'))+'</small></span></button>').join(''):'<div class="empty-list">No chats yet. Start with a username.</div>';$$('[data-chat]').forEach(b=>b.onclick=()=>openChat(b.dataset.chat))}
function page(name){$$('.page').forEach(p=>p.classList.toggle('active',p.id==='page-'+name));$$('[data-page]').forEach(b=>b.classList.toggle('active',b.dataset.page===name));layout.classList.add('mobile-page');if(name==='stories')storiesRender();if(name==='groups')groupsRender()}
function openChat(id){const c=chat(id);if(!c)return;state.active=id;save();$('#emptyChat').classList.add('hidden');$('#chatScreen').classList.remove('hidden');$('#chatTitle').textContent=c.title;$('#chatSubtitle').textContent=c.group?'Group · '+c.members.length+' members':'@'+c.handle+' · local preview';$('#chatAvatar').textContent=initials(c.title);page('chats');messagesRender();listRender()}
function messagesRender(){const c=chat(state.active);if(!c)return;const feed=$('#messageFeed');feed.innerHTML='<div class="system-note">Preview only · messages are saved on this device.</div>'+c.messages.map(m=>'<div class="message '+(m.from===state.user?'mine':'')+'"><div class="bubble">'+esc(m.text)+'</div><time>'+esc(m.from===state.user?'You':'@'+m.from)+' · '+new Date(m.time).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})+'</time></div>').join('');feed.scrollTop=feed.scrollHeight}
function makeChat(handle){handle=handle.trim().replace(/^@/,'').toLowerCase();if(!/^[a-z0-9_]{3,20}$/.test(handle)){toast('Username must be 3–20 letters, numbers or underscores.');return}if(handle===state.user){toast('That is your own username.');return}let c=state.chats.find(x=>!x.group&&x.handle===handle);if(!c){c={id:'c'+Date.now(),title:handle,handle,group:false,members:[state.user,handle],messages:[],updated:Date.now()};state.chats.push(c)}save();openChat(c.id)}
function sendMessage(text){const c=chat(state.active);if(!c||!text.trim())return;c.messages.push({from:state.user,text:text.trim(),time:Date.now()});c.updated=Date.now();save();messagesRender();listRender()}
$('#welcomeForm').onsubmit=e=>{e.preventDefault();const u=$('#usernameInput').value.trim().toLowerCase();if(!/^[a-z0-9_]{3,20}$/.test(u)){toast('Please check the username.');return}state.user=u;state.profile.name=u;save();closeDialogs();init();toast('Preview profile ready')};
$('#newChatOpen').onclick=$('#welcomeNewChat').onclick=()=>dialog('newChatDialog');
$('#newChatForm').onsubmit=e=>{e.preventDefault();const u=$('#friendInput').value;closeDialogs();$('#friendInput').value='';makeChat(u)};
$('#createGroupOpen').onclick=()=>dialog('groupDialog');
$('#groupForm').onsubmit=e=>{e.preventDefault();const title=$('#groupName').value.trim();const names=$('#groupMembers').value.split(',').map(x=>x.trim().replace(/^@/,'').toLowerCase()).filter(x=>/^[a-z0-9_]{3,20}$/.test(x));if(!title)return;const c={id:'g'+Date.now(),title,group:true,members:[state.user,...names],messages:[],updated:Date.now()};state.chats.push(c);save();closeDialogs();$('#groupName').value=$('#groupMembers').value='';openChat(c.id);toast('Group created in preview')};
$('#messageForm').onsubmit=e=>{e.preventDefault();const text=$('#messageInput').value;sendMessage(text);$('#messageInput').value='';$('#messageInput').style.height='44px'};
$('#messageInput').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();$('#messageForm').requestSubmit()}};
$('#messageInput').oninput=e=>{e.target.style.height='44px';e.target.style.height=Math.min(e.target.scrollHeight,130)+'px'};
$('#backToList').onclick=()=>{layout.classList.remove('mobile-page');$('#chatScreen').classList.add('hidden');$('#emptyChat').classList.remove('hidden')};
$('#chatMenu').onclick=()=>dialog('safetyDialog');
$('#blockChat').onclick=()=>{const c=chat(state.active);if(c){c.blocked=true;state.blocked.push(c.handle||c.title);save();closeDialogs();$('#chatScreen').classList.add('hidden');$('#emptyChat').classList.remove('hidden');listRender();toast('Conversation hidden in this preview')}}; 
$('#reportChat').onclick=()=>{const c=chat(state.active);if(c)state.reports.push({chat:c.title,time:Date.now()});save();closeDialogs();toast('Local report note saved')};
function profileOpen(){ $('#displayName').value=state.profile.name||state.user;$('#bio').value=state.profile.bio||'';$('#profileHandle').textContent='@'+state.user;dialog('profileDialog')}
$('#profileOpen').onclick=$('#profileEdit').onclick=profileOpen;
$('#profileForm').onsubmit=e=>{e.preventDefault();state.profile.name=$('#displayName').value.trim()||state.user;state.profile.bio=$('#bio').value.trim();save();closeDialogs();profileRender();toast('Profile updated')};
$$('[data-close]').forEach(b=>b.onclick=closeDialogs);
$$('[data-page]').forEach(b=>b.onclick=()=>page(b.dataset.page));
$('#search').oninput=listRender;
function groupsRender(){const groups=state.chats.filter(c=>c.group&&!c.blocked);$('#groupCards').innerHTML=groups.length?groups.map(c=>'<article class="group-card"><div class="avatar">'+esc(initials(c.title))+'</div><b>'+esc(c.title)+'</b><small>'+c.members.length+' members · preview</small><br><button class="secondary" data-open-group="'+esc(c.id)+'">Open group</button></article>').join(''):'<div class="info-panel"><span class="big-icon">◎</span><h3>No groups yet</h3><p>Create a group and invite people by username.</p></div>';$$('[data-open-group]').forEach(b=>b.onclick=()=>openChat(b.dataset.openGroup))}
function storiesRender(){const now=Date.now();state.stories=state.stories.filter(s=>now-s.time<86400000);save();$('#storyStrip').innerHTML='<button class="story" id="storyAddShortcut"><span class="story-ring"><span class="story-inner">＋</span></span><small>Your story</small></button>'+state.stories.map(s=>'<div class="story"><span class="story-ring"><span class="story-inner">'+(s.kind==='video'?'▶':'✦')+'</span></span><small>'+esc(s.name)+' · '+Math.max(1,Math.ceil((86400000-(now-s.time))/3600000))+'h</small></div>').join('');$('#storyAddShortcut').onclick=()=>$('#storyInput').click()}
$('#addStory').onclick=()=>$('#storyInput').click();
$('#storyInput').onchange=e=>{const f=e.target.files[0];if(!f)return;if(!f.type.startsWith('image/')&&!f.type.startsWith('video/')){toast('Choose a photo or video.');return}state.stories.unshift({name:state.user,kind:f.type.startsWith('video/')?'video':'photo',time:Date.now()});save();storiesRender();toast('Story added to this device preview');e.target.value=''};
$('#mediaInput').onchange=e=>{const f=e.target.files[0];if(!f)return;const url=URL.createObjectURL(f),box=$('#attachmentPreview');box.classList.remove('hidden');box.innerHTML='<span>Attachment preview: '+esc(f.name)+'</span>'+(f.type.startsWith('image/')?'<img src="'+url+'" alt="Selected image preview">':f.type.startsWith('video/')?'<video controls src="'+url+'"></video>':'');pendingMedia={name:f.name,url};toast('Preview only — backend needed to share media');e.target.value=''};
$('#discoverSearch').onclick=()=>dialog('newChatDialog');
$('#aiForm').onsubmit=e=>{e.preventDefault();const value=$('#aiInput').value.trim();if(!value)return;$('#aiMessages').insertAdjacentHTML('beforeend','<div class="ai-line user">'+esc(value)+'</div><div class="ai-line">The AI service is not connected yet. Once you connect the backend, I can respond here.</div>');$('#aiInput').value=''};
$$('[data-prompt]').forEach(b=>b.onclick=()=>{$('#aiInput').value=b.dataset.prompt;$('#aiInput').focus()});
function init(){profileRender();listRender();if(!state.user){dialog('welcomeDialog');return}if(state.active&&chat(state.active))openChat(state.active)}
init();
})();