const API_KEY = '5726e01cee544796db8f6fe06195c15f';
const BASE = 'https://gnews.io/api/v4';
const categories = ['general','business','technology','entertainment','sports','science','health'];

const $ = (sel) => document.querySelector(sel);
const $all = (sel) => document.querySelectorAll(sel);

function formatDate(iso) {
  if(!iso) return '';
  const d = new Date(iso);
  return d.toLocaleString('pt-BR', {dateStyle:'short', timeStyle:'short'});
}

async function fetchNews(params) {
  const url = new URL(`${BASE}/${params.endpoint}`);
  Object.entries(params.query || {}).forEach(([k,v]) => url.searchParams.set(k, v));
  url.searchParams.set('apikey', API_KEY);

  $('#loading').style.display = 'block';
  $('#error').style.display = 'none';

  try {
    const res = await fetch(url.toString());
    const data = await res.json();
    if(!res.ok) throw new Error(data.message || 'Erro ao buscar notícias');
    return data;
  } catch (err) {
    console.error(err);
    $('#error').textContent = err.message || 'Erro na requisição';
    $('#error').style.display = 'block';
    return null;
  } finally {
    $('#loading').style.display = 'none';
  }
}

function renderCategories() {
  const container = $('#categories');
  container.innerHTML = '';
  categories.forEach(cat => {
    const btn = document.createElement('button');
    btn.className = 'cat';
    btn.textContent = cat;
    btn.addEventListener('click', () => loadCategory(cat));
    container.appendChild(btn);
  });
}

function shareUrl(url, title) {
  const text = encodeURIComponent(title);
  const u = encodeURIComponent(url);
  return {
    twitter: `https://twitter.com/intent/tweet?url=${u}&text=${text}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${u}`,
    whatsapp: `https://api.whatsapp.com/send?text=${text}%20${u}`
  }
}

function renderArticles(articles) {
  const el = $('#headlines');
  el.innerHTML = '';
  if(!articles || articles.length === 0) {
    el.innerHTML = '<p>Nenhuma notícia encontrada.</p>';
    return;
  }

  articles.forEach(a => {
    const card = document.createElement('article');
    card.className = 'card';

    const img = document.createElement('img');
    img.src = a.image || 'https://via.placeholder.com/600x400?text=Sem+imagem';
    img.alt = a.title || 'Notícia';

    const content = document.createElement('div');
    content.className = 'content';

    const h2 = document.createElement('h2');
    h2.textContent = a.title || '';

    const p = document.createElement('p');
    p.textContent = a.description || '';

    const meta = document.createElement('div');
    meta.className = 'meta';
    meta.innerHTML = `<span>${a.source?.name || ''} • ${formatDate(a.publishedAt)}</span>`;

    const share = document.createElement('div');
    share.className = 'share';

    const urls = shareUrl(a.url, a.title);
    const tw = document.createElement('button');
    tw.textContent = 'Twitter';
    tw.addEventListener('click', () => window.open(urls.twitter, '_blank'));
    const fb = document.createElement('button');
    fb.textContent = 'Facebook';
    fb.addEventListener('click', () => window.open(urls.facebook, '_blank'));
    const wa = document.createElement('button');
    wa.textContent = 'WhatsApp';
    wa.addEventListener('click', () => window.open(urls.whatsapp, '_blank'));

    share.appendChild(tw);
    share.appendChild(fb);
    share.appendChild(wa);

    content.appendChild(h2);
    content.appendChild(p);
    content.appendChild(meta);
    content.appendChild(share);

    card.appendChild(img);
    card.appendChild(content);

    card.addEventListener('click', (e) => {
      if(e.target.tagName.toLowerCase() === 'button') return; // ignore share clicks
      window.open(a.url, '_blank');
    });

    el.appendChild(card);
  });
}

async function loadCategory(cat='general') {
  const data = await fetchNews({endpoint:'top-headlines', query:{category:cat, lang:'pt', country:'br', max:12}});
  if(data) renderArticles(data.articles);
}

async function search(query) {
  if(!query) return loadCategory();
  const data = await fetchNews({endpoint:'search', query:{q:query, lang:'pt', max:12}});
  if(data) renderArticles(data.articles);
}

function init() {
  renderCategories();
  loadCategory('general');

  document.getElementById('searchBtn').addEventListener('click', () => {
    const q = document.getElementById('searchInput').value.trim();
    search(q);
  });

  document.getElementById('searchInput').addEventListener('keydown', (e) => {
    if(e.key === 'Enter') document.getElementById('searchBtn').click();
  });
}

window.addEventListener('DOMContentLoaded', init);
