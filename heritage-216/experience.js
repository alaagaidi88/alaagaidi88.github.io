
let articles=[...editorial];
const publicationStatus={pending:'En modération',published:'Visible',rejected:'Refusée'};
const signIn=(section)=>`<a class="button dark" href="/signin-with-chatgpt?return_to=%2F%23${section}" target="_top">Se connecter</a>`;
function sourceLinks(keys) {
  if(!keys?.length) return '';
  return '<details class="atlas-sources"><summary>Sources</summary><ul>'+keys.map(key=>{
    const [label,url]=atlasSources[key];
    return `<li><a href="${url}" target="_blank" rel="noopener">${esc(label)}</a></li>`;
  }).join('')+'</ul></details>';
}
function paintAtlas(region) {
  const entry=atlas[region];
  if(!entry) return;
  const [title,image,coverage,garments,description,sources]=entry;
  const regionInfo=$('#region-info');
  const list=document.createElement('p');
  list.className='region-garments';
  list.textContent=garments.join(' · ');
  regionInfo.querySelector('.region-buttons').before(list);
  $('#atlas-detail').innerHTML=`<figure class="atlas-photo"><img src="assets/atlas-${image}.webp" alt="Illustration d’une famille de tenues du patrimoine tunisien" loading="lazy"><figcaption>Illustration éditoriale générée · ${coverage==='shared'?'Tradition partagée':'Famille de tenues'}</figcaption></figure><div class="atlas-copy"><p class="eyebrow"><span></span> ${esc(region.toLocaleUpperCase('fr'))}</p><h3>${esc(title)}</h3><p class="atlas-coverage">${coverage==='shared'?'Repères partagés avec les régions voisines':'Repères documentés dans la région'}</p><p>${esc(description)}</p><ul class="garment-list">${garments.map(g=>'<li>'+esc(g)+'</li>').join('')}</ul>${sourceLinks(sources)}</div>`;
}
document.addEventListener('region-selected',event=>paintAtlas(event.detail));
paintAtlas(selected);
function renderArticles() {
  $('#articles').innerHTML=articles.map((a,i)=>`<article class="card"><button class="photo" data-article="${i}" aria-label="${esc(a.title)}"><img src="assets/atlas-${a.image}.webp" alt="" loading="lazy"></button><div class="card-body"><h3>${esc(a.title)}</h3><p class="journal-lead">${esc(a.lead)}</p><button class="button soft" data-article="${i}">Lire l’article</button></div></article>`).join('');
}
async function refreshArticles() {
  const published=await api('articles');
  articles=[...published.map(a=>({...a,image:'urban',body:a.body.split(/\n+/)})),...editorial];
  renderArticles();
}
renderArticles();
refreshArticles().catch(()=>{});
function readArticle(index) {
  const a=articles[index];
  if(!a) return;
  open(`<h2>${esc(a.title)}</h2><img class="journal-image" src="assets/atlas-${a.image}.webp" alt="Illustration éditoriale"><p><strong>${esc(a.lead)}</strong></p>${a.body.map(p=>'<p>'+esc(p)+'</p>').join('')}${sourceLinks(a.sources)}`);
}
const errorSlot='<p class="error" role="alert" hidden></p>';
function clientAccount(){requestsView()}
function adminAccount(){requestsView(true)}
document.addEventListener('click',async event=>{
  const button=event.target.closest('button');
  if(!button) return;
  if(button.matches('[data-client]')) clientAccount();
  if(button.matches('[data-admin]')) adminAccount();
  if(button.dataset.article!==undefined) readArticle(Number(button.dataset.article));
  if(button.dataset.moderate) {
    button.disabled=true;
    try {
      await api('moderation',{id:button.dataset.id,status:button.dataset.moderate});
      await Promise.allSettled([refresh(),adminAccount()]);
    } catch(error) {toast(error.message);button.disabled=false;}
  }
});
modal.addEventListener('submit',async event=>{
  const form=event.target;
  const action=form.dataset.extraForm;
  if(!action) return;
  event.preventDefault();
  const submit=form.querySelector('button');
  const errorSlot=form.querySelector('.error');
  errorSlot.hidden=true;
  submit.disabled=true;
  try {
    await api(action,Object.fromEntries(new FormData(form)));
    if(action==='client') {await clientAccount();toast('Profil enregistré.');}
    else {
      if(action==='article') {await refreshArticles();toast('Article publié.');}
      await adminAccount();
    }
  } catch(error) {errorSlot.textContent=error.message;errorSlot.hidden=false;}
  finally {submit.disabled=false;}
});
const signedInReturn={'#client':clientAccount,'#administration':adminAccount,'#boutique':account}[location.hash];
if(signedInReturn) {
  history.replaceState(null,'',location.pathname+location.search);
  signedInReturn();
}

modal.addEventListener('click', async event => {
  if (!event.target.closest('[data-logout]')) return;
  try {
    await api('logout', {});
    location.replace('/');
  } catch (error) {
    open('<h2>Déconnexion</h2><p class="error">'+esc(error.message)+'</p>');
  }
});
