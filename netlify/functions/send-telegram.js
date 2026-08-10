// Netlify Function to send Telegram notifications
// Automatically deployed when you push to Netlify

const fetch = require('node-fetch');

exports.handler = async (event, context) => {
  // Set CORS headers for cross-origin requests
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Content-Type': 'application/json'
  };

  // Handle preflight OPTIONS request
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers,
      body: ''
    };
  }

  // Only allow POST requests
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ error: 'Method not allowed' })
    };
  }

  // Telegram credentials from environment variables (secure)
  const TELEGRAM_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
  const TELEGRAM_CHAT_IDS = process.env.TELEGRAM_CHAT_IDS?.split(',') || [];

  if (!TELEGRAM_TOKEN) {
    console.error('❌ TELEGRAM_BOT_TOKEN not configured');
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'Server configuration error - missing token' })
    };
  }

  if (TELEGRAM_CHAT_IDS.length === 0) {
    console.error('❌ TELEGRAM_CHAT_IDS not configured');
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'Server configuration error - missing chat IDs' })
    };
  }

  try {
    const { order, ref, photoUrl } = JSON.parse(event.body);

    // Validate required fields
    if (!order || !ref) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: 'Missing required fields: order, ref' })
      };
    }

    // Build message
    const clean = (str) => String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    
    let msg = `🔔 <b>New Order — ${clean(ref)}</b>\n\n`;
    msg += `👤 <b>Customer:</b> ${clean(order.name)}\n`;
    msg += `📞 <b>Phone:</b> ${clean(order.phone)}\n`;
    msg += `📍 <b>Location:</b> ${clean(order.location)}\n`;
    msg += `💳 <b>Payment:</b> ${clean(order.payment)}\n`;
    
    if (order.txId) {
      msg += `🔖 <b>Transaction ID:</b> <code>${clean(order.txId)}</code>\n`;
    }
    
    msg += `💰 <b>Total:</b> ${order.total.toLocaleString()} Br\n\n`;
    msg += `📦 <b>Items:</b>\n`;
    
    order.items.forEach(item => {
      msg += `  • ${clean(item.brand)} ${clean(item.name)} - ${item.size} (${item.qty}x @ ${item.price} Br)\n`;
    });

    if (order.notes) {
      msg += `\n📝 <b>Notes:</b> ${clean(order.notes)}`;
    }

    if (order.coords && order.coords.lat && order.coords.lon) {
      msg += `\n📍 <a href="https://www.google.com/maps?q=${order.coords.lat},${order.coords.lon}">View Location on Map</a>`;
    }

    // Send to all chat IDs
    const results = await Promise.all(
      TELEGRAM_CHAT_IDS.map(async (chatId) => {
        const chatIdTrimmed = chatId.trim();
        const isPhotoUrl = typeof photoUrl === 'string' && (photoUrl.startsWith('http://') || photoUrl.startsWith('https://'));
        const mode = isPhotoUrl ? 'sendPhoto' : 'sendMessage';
        const url = `https://api.telegram.org/bot${TELEGRAM_TOKEN}/${mode}`;
        
        const body = isPhotoUrl
          ? { chat_id: chatIdTrimmed, photo: photoUrl, caption: msg, parse_mode: 'HTML' }
          : { chat_id: chatIdTrimmed, text: msg, parse_mode: 'HTML' };

        try {
          const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
          });

          const result = await response.json();
          
          if (!response.ok) {
            console.error(`❌ Failed to send to ${chatIdTrimmed}:`, result);
            return false;
          }

          console.log(`✅ Sent notification to ${chatIdTrimmed}`);
          return true;
        } catch (err) {
          console.error(`❌ Error sending to ${chatIdTrimmed}:`, err);
          return false;
        }
      })
    );

    const successCount = results.filter(r => r).length;
    const totalCount = results.length;

    console.log(`📊 Sent ${successCount}/${totalCount} notifications`);
    
    if (successCount > 0) {
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ 
          success: true, 
          message: `Notification sent to ${successCount}/${totalCount} recipients`,
          sent: successCount,
          total: totalCount
        })
      };
    } else {
      return {
        statusCode: 500,
        headers,
        body: JSON.stringify({ 
          success: false, 
          message: 'All notifications failed',
          sent: 0,
          total: totalCount
        })
      };
    }

  } catch (error) {
    console.error('❌ Telegram notification error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ 
        error: 'Failed to send notification',
        details: error.message 
      })
    };
  }
};
