const fs = require('node:fs/promises');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const escapeXml = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[char]));
async function main() {
  const response = await fetch('https://backend-for-api-connect-g8ta.onrender.com/public/blogs/sitemap', {signal: AbortSignal.timeout(120000)});
  if (!response.ok) throw new Error(`Blog API returned ${response.status}`);
  const posts = await response.json();
  if (!Array.isArray(posts)) throw new Error('Invalid blog API response');
  const { renderPosts } = require('./prerender-blogs');
  await renderPosts(posts, root);
  const original = await fs.readFile(path.join(root, 'sitemap.xml'), 'utf8');
  const staticUrls = [...original.matchAll(/<url>[\s\S]*?<\/url>/g)].map(match => match[0]).filter(xml => !/<loc>https:\/\/getxh\.in\/blog\//.test(xml));
  const blogUrls = posts.sort((a,b) => a.slug.localeCompare(b.slug)).map(post => {
    if (!post.slug) throw new Error('Missing blog identifier');
    const modified = post.updatedAt || post.publishedAt;
    if (!modified || Number.isNaN(Date.parse(modified))) throw new Error(`Missing valid date for ${post.slug}`);
    const url = new URL('/blog/' + encodeURIComponent(post.slug) + '/', 'https://getxh.in');
    return `<url><loc>${escapeXml(url.href)}</loc><lastmod>${new Date(modified).toISOString()}</lastmod></url>`;
  });
  const header = original.slice(0, original.indexOf('<url>'));
  const output = header + [...staticUrls, ...blogUrls].join('\n') + '\n</urlset>\n';
  const temp = path.join(root, 'sitemap.xml.tmp');
  await fs.writeFile(temp, output);
  await fs.rename(temp, path.join(root, 'sitemap.xml'));
  console.log(`Generated sitemap with ${staticUrls.length} static and ${posts.length} blog URLs`);
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
