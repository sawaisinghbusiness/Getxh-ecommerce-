// Run with Application Default Credentials and firebase-admin installed.
const admin = require('firebase-admin');
admin.initializeApp({ credential: admin.credential.applicationDefault(), projectId: 'getxh-42588' });
async function migrate() {
  const db = admin.firestore();
  const posts = await db.collection('blogs').get();
  for (const post of posts.docs) {
    await db.runTransaction(async transaction => {
      const current = await transaction.get(post.ref);
      if (current.exists && current.data().coverAlt === undefined) {
        transaction.update(post.ref, { coverAlt: '' });
      }
    });
  }
  console.log('Cover alt migration complete');
}
migrate().catch(error => { console.error(error.message); process.exitCode = 1; });
