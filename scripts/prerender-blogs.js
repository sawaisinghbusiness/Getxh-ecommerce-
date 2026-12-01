const fs = require('node:fs/promises');
const path = require('node:path');
const escapeHtml = value => String(value || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const updateLinks = html => html.replace(/\/blog\/\?id=([A-Za-z0-9_-]+)/g, '/blog/$1/');
async function renderPosts(posts, root) {
  const template = await fs.readFile(path.join(root, 'blog/index.html'), 'utf8');
  // Reuse the same body renderer as the browser to preserve existing article formatting.
  const renderer = template.slice(template.indexOf('function renderBody('), template.indexOf('function showNotFound()'));
  const renderBody = new Function(renderer + '; return renderBody;')();
  const pages = [];
  for (const post of posts) {
    if (!/^[A-Za-z0-9_-]+$/.test(post.slug) || typeof post.body !== 'string') throw new Error('Invalid published article payload');
    const url = `https://getxh.in/blog/${post.slug}/`;
    const title = post.seoTitle || post.title;
    const description = post.seoDescription || post.excerpt || '';
    const image = post.coverImage ? new URL(post.coverImage, 'https://getxh.in').href : '';
    const published = post.publishedAt;
    const modified = post.updatedAt || published;
    const schema = {'@context':'https://schema.org','@type':'BlogPosting',headline:post.title,description,image: image || undefined,datePublished:published,dateModified:modified,author:{'@type':'Organization',name:post.author || 'GETXH'},publisher:{'@type':'Organization',name:'GETXH'},mainEntityOfPage:url,url};
    let html = template.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(title)}</title>`)
      .replace(/<meta\s+(?:name="description"|property="og:[^"]+"|name="twitter:[^"]+")[^>]*>/gi, '')
      .replace(/<link[^>]*rel="canonical"[^>]*>/gi, '')
      .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/gi, '');
    const head = `
<meta name="description" content="${escapeHtml(description)}">
<link rel="canonical" href="${url}">
<meta property="og:title" content="${escapeHtml(title)}">
<meta property="og:description" content="${escapeHtml(description)}">
<meta property="og:image" content="${escapeHtml(image)}">
<meta property="og:url" content="${url}">
<meta property="og:type" content="article">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify(schema).replace(/</g,'\\u003c')}</script>
`;
    html = html.replace('</head>', head + '</head>');
    const content = `${image ? `<div class="cover-wrap"><img class="cover-img" src="${escapeHtml(image)}" alt="${escapeHtml(post.coverAlt || post.title)}"></div>` : ''}\n<h1 class="post-title">${escapeHtml(post.title)}</h1>\n<div class="post-body">${updateLinks(renderBody(post.body))}</div>`;
    html = html.replace(/(<article[^>]*id="articleContent"[^>]*>)[\s\S]*?<\/article>/, '$1\n' + content.replace(/\$/g,'$$$$') + '\n</article>');
    pages.push({id:post.slug,html});
  }
  const listingPath = path.join(root, 'blogs/index.html');
  const listing = await fs.readFile(listingPath, 'utf8');
  const start = '<!-- Published articles -->';
  const end = '<!-- End published articles -->';
  const from = listing.indexOf(start);
  const to = listing.indexOf(end, from);
  if (from < 0 || to < 0) throw new Error('Missing blog listing markers');

  const cardHelpers = listing.slice(listing.indexOf('function formatDate('), listing.indexOf('function renderCards('));
  const renderCard = new Function(cardHelpers + '; return renderCard;')();
  const links = [...posts]
    .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt))
    .map(post => renderCard({ ...post, id: post.slug }));
  const cards = links.join('\n') || '<p>No articles published yet.</p>';
  await fs.writeFile(listingPath, listing.slice(0, from + start.length) + '\n' + cards + '\n' + listing.slice(to));
  for (const page of pages) {
    const directory = path.join(root,'blog',page.id);
    await fs.mkdir(directory,{recursive:true});
    await fs.writeFile(path.join(directory,'index.html'),page.html);
  }
  const manifest = path.join(root,'blog','.prerendered.json');
  let previous = [];
  try { previous = JSON.parse(await fs.readFile(manifest,'utf8')); } catch(error) { if(error.code !== 'ENOENT') throw error; }
  for (const id of previous) {
    if (/^[A-Za-z0-9_-]+$/.test(id) && !pages.some(page => page.id === id)) await fs.rm(path.join(root,'blog',id),{recursive:true,force:true});
  }
  await fs.writeFile(manifest,JSON.stringify(pages.map(page => page.id).sort()) + '\n');
  console.log(`Prerendered ${pages.length} published articles`);
}
module.exports = { renderPosts };
