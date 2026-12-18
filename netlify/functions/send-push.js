const admin = require('firebase-admin');

if (!admin.apps.length) {
  const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    databaseURL: 'https://kori-push-default-rtdb.europe-west1.firebasedatabase.app'
  });
}

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  try {
    const { roomId, title, body, senderToken } = JSON.parse(event.body || '{}');
    if (!roomId || !title) {
      return { statusCode: 400, body: JSON.stringify({ error: 'roomId and title are required' }) };
    }

    const db = admin.database();
    const snap = await db.ref(`rooms/${roomId}/tokens`).once('value');
    const tokensObj = snap.val() || {};
    const allTokens = Object.values(tokensObj).filter((t) => t && t !== senderToken);

    if (allTokens.length === 0) {
      return { statusCode: 200, body: JSON.stringify({ sent: 0, message: 'No recipients' }) };
    }

    const message = {
      tokens: allTokens,
      notification: {
        title: title,
        body: body || 'Poenimekirja lisati uus toode!'
      },
      webpush: {
        notification: {
          vibrate: [120, 60, 120],
          tag: 'kori-update',
          renotify: true
        }
      }
    };

    const response = await admin.messaging().sendEachForMulticast(message);
    return {
      statusCode: 200,
      body: JSON.stringify({ sent: response.successCount, failed: response.failureCount })
    };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
};