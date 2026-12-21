const sanitizeHtml = require('sanitize-html');
const fs = require('node:fs/promises');
const path = require('node:path');
const escapeHtml = value => String(value || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const updateLinks = html => html.replace(/\/blog\/\?id=([A-Za-z0-9_-]+)/g, '/blog/$1/');
const { createHash } = require('node:crypto');
const site = 'https://getxh.in';
const defaultPreview = new URL('/assets/og-getxh.jpg', site).href;
async function publishCover(post, directory) {
  if (!post.coverImage) return '';
  if (!post.coverImage.startsWith('data:')) {
    const url = new URL(post.coverImage, site);
    if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Invalid cover URL for ' + post.slug);
    url.protocol = 'https:';
    return url.href;
  }
  const match = /^data:image\/(jpeg|png|gif|webp|avif);base64,([A-Za-z0-9+/=\s]+)$/i.exec(post.coverImage);
  if (!match) throw new Error('Unsupported embedded cover for ' + post.slug);
  const bytes = Buffer.from(match[2], 'base64');
  if (!bytes.length || bytes.toString('base64') !== match[2].replace(/\s/g, '')) throw new Error('Invalid cover data for ' + post.slug);
  const hash = createHash('sha256').update(bytes).digest('hex').slice(0, 16);
  const type = match[1].toLowerCase();
  const filename = 'cover-' + hash + '.' + (type === 'jpeg' ? 'jpg' : type);
  await fs.mkdir(directory, { recursive: true });
  await fs.writeFile(path.join(directory, filename), bytes);
  return site + '/blog/' + post.slug + '/' + filename;
}
async function renderPosts(posts, root) {
  const template = await fs.readFile(path.join(root, 'blog/index.html'), 'utf8');
  // Reuse the same body renderer as the browser to preserve existing article formatting.
  const renderer = template.slice(template.indexOf('function renderBody('), template.indexOf('function showNotFound()'));
  const renderBody = new Function(renderer + '; return renderBody;')();
  const pages = [];
  for (const post of posts) {
    if (!/^[A-Za-z0-9_-]+$/.test(post.slug) || typeof post.body !== 'string') throw new Error('Invalid published article payload');
    const url = `https://getxh.in/blog/${post.slug}/`;
    const sourceTitle = post.seoTitle || post.title || 'Article';
    const title = /\bGETXH\b/.test(sourceTitle) ? sourceTitle : sourceTitle + ' | GETXH';
    const description = post.seoDescription || post.excerpt || '';
    const image = await publishCover(post, path.join(root, 'blog', post.slug));
    const preview = image || defaultPreview;
    const published = post.publishedAt;
    const modified = post.updatedAt || published;
    const schema = {'@context':'https://schema.org','@type':'BlogPosting',headline:post.title,description,image:preview,datePublished:published,dateModified:modified,author:{'@type':'Organization',name:post.author || 'GETXH'},publisher:{'@type':'Organization',name:'GETXH'},mainEntityOfPage:url,url};
    let html = template.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(title)}</title>`)
      .replace(/<meta\s+(?:name="description"|property="og:[^"]+"|name="twitter:[^"]+")[^>]*>/gi, '')
      .replace(/<link[^>]*rel="canonical"[^>]*>/gi, '')
      .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/gi, '');
    const head = `
<meta name="description" content="${escapeHtml(description)}">
<link rel="canonical" href="${url}">
<meta property="og:title" content="${escapeHtml(title)}">
<meta property="og:description" content="${escapeHtml(description)}">
<meta property="og:image" content="${escapeHtml(preview)}">
<meta property="og:url" content="${url}">
<meta property="og:type" content="article">
<meta property="og:image:alt" content="${escapeHtml(image ? post.coverAlt || post.title : 'GETXH')}">
<meta name="twitter:image" content="${escapeHtml(preview)}">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify(schema).replace(/</g,'\\u003c')}</script>
`;
    html = html.replace('</head>', head + '</head>');
    const content = `${image ? `<div class="cover-wrap"><img class="cover-img" src="${escapeHtml(image)}" alt="${escapeHtml(post.coverAlt || post.title)}"></div>` : ''}\n<h1 class="post-title">${escapeHtml(post.title)}</h1>\n<div class="post-body">${sanitizeHtml(updateLinks(renderBody(post.body)), {
      allowedTags: sanitizeHtml.defaults.allowedTags.concat(['img', 'figure', 'figcaption', 'details', 'summary']),
      allowedAttributes: { a: ['href', 'title'], img: ['src', 'alt', 'width', 'height', 'loading'], figure: ['class'] },
      allowedSchemes: ['https', 'http', 'mailto'], allowProtocolRelative: false
    })}</div>`;
    html = html.replace(/(<article[^>]*id="articleContent"[^>]*>)[\s\S]*?<\/article>/, '$1\n' + content.replace(/\$/g,'$$$$') + '\n</article>');
    pages.push({id:post.slug,html,image});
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
  const images = new Map(pages.map(page => [page.id, page.image]));
  const links = [...posts]
    .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt))
    .map(post => renderCard({ ...post, id: post.slug, coverImage: images.get(post.slug) }));
  const cards = links.join('\n') || '<p>No articles published yet.</p>';
  await fs.writeFile(listingPath, listing.slice(0, from + start.length) + '\n' + cards + '\n' + listing.slice(to));
  for (const page of pages) {
    const directory = path.join(root,'blog',page.id);
    await fs.mkdir(directory,{recursive:true});
    await fs.writeFile(path.join(directory,'index.html'),page.html);
    for (const name of await fs.readdir(directory)) {
      if (/^cover-[a-f0-9]{16}\.(jpg|png|gif|webp|avif)$/.test(name) && page.image !== site + '/blog/' + page.id + '/' + name) {
        await fs.unlink(path.join(directory, name));
      }
    }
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
