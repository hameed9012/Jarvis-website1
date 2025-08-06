import { CONFIG } from '../config/config';

// Simple JWT implementation for LiveKit token generation
function base64UrlEncode(str) {
  return btoa(str)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '');
}

function createJWT(payload, secret) {
  const header = {
    alg: 'HS256',
    typ: 'JWT'
  };

  const encodedHeader = base64UrlEncode(JSON.stringify(header));
  const encodedPayload = base64UrlEncode(JSON.stringify(payload));
  
  const data = `${encodedHeader}.${encodedPayload}`;
  
  // For production, you should use a proper HMAC-SHA256 implementation
  // This is a simplified version for demonstration
  const signature = base64UrlEncode(btoa(data + secret));
  
  return `${data}.${signature}`;
}

export function generateLiveKitToken(participantName, roomName = CONFIG.DEFAULT_ROOM_NAME) {
  const now = Math.floor(Date.now() / 1000);
  const exp = now + 3600; // 1 hour expiration
  
  const payload = {
    iss: CONFIG.LIVEKIT_API_KEY,
    sub: participantName,
    iat: now,
    exp: exp,
    video: {
      room: roomName,
      roomJoin: true,
      canPublish: true,
      canSubscribe: true,
      canPublishData: true
    }
  };
  
  // Note: In production, token generation should be done on a secure backend
  // This is for demonstration purposes only
  console.warn('Token generation in frontend is not secure for production use');
  
  return createJWT(payload, 'your-secret-key');
}

// Alternative: Use a backend endpoint for secure token generation
export async function getLiveKitTokenFromBackend(participantName, roomName = CONFIG.DEFAULT_ROOM_NAME) {
  try {
    // This would call your existing backend API
    const response = await fetch('YOUR_BACKEND_URL/api/livekit-token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        participantName,
        roomName
      }),
    });
    
    if (!response.ok) {
      throw new Error('Failed to get token from backend');
    }
    
    const data = await response.json();
    return data.token;
  } catch (error) {
    console.error('Error getting token from backend:', error);
    // Fallback to frontend generation (not recommended for production)
    return generateLiveKitToken(participantName, roomName);
  }
}

