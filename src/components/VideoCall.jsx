import { useState, useEffect, useRef } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Alert, AlertDescription } from './ui/alert';
import { 
  Video, 
  VideoOff, 
  Mic, 
  MicOff, 
  Phone, 
  PhoneOff,
  Loader2,
  MessageSquare
} from 'lucide-react';
import { useLiveKit } from '../hooks/useLiveKit';

const VideoCall = ({ user, onDisconnect }) => {
  const [livekitToken, setLivekitToken] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isCameraEnabled, setIsCameraEnabled] = useState(false);
  const [isMicEnabled, setIsMicEnabled] = useState(false);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const videoRef = useRef(null);
  const remoteVideoRef = useRef(null);

  const {
    room,
    isConnected,
    participants,
    error,
    connectToRoom,
    disconnectFromRoom,
    enableCamera,
    disableCamera,
    enableMicrophone,
    disableMicrophone
  } = useLiveKit();

  // Connect to LiveKit room
  const handleConnect = async () => {
    setIsConnecting(true);
    try {
      const participantName = user.email || user.uid || 'user';
      const result = await connectToRoom(participantName);
      
      if (!result.success) {
        throw new Error(result.error);
      }
    } catch (error) {
      console.error('Failed to connect:', error);
    } finally {
      setIsConnecting(false);
    }
  };

  // Handle camera toggle
  const handleCameraToggle = async () => {
    if (isCameraEnabled) {
      await disableCamera();
      setIsCameraEnabled(false);
    } else {
      await enableCamera();
      setIsCameraEnabled(true);
    }
  };

  // Handle microphone toggle
  const handleMicToggle = async () => {
    if (isMicEnabled) {
      await disableMicrophone();
      setIsMicEnabled(false);
    } else {
      await enableMicrophone();
      setIsMicEnabled(true);
    }
  };

  // Handle disconnect
  const handleDisconnect = async () => {
    await disconnectFromRoom();
    if (onDisconnect) {
      onDisconnect();
    }
  };

  // Send message to AI
  const sendMessage = async () => {
    if (!newMessage.trim()) return;
    
    const message = {
      id: Date.now(),
      text: newMessage,
      sender: 'user',
      timestamp: new Date().toLocaleTimeString()
    };
    
    setMessages(prev => [...prev, message]);
    setNewMessage('');
    
    // Here you would send the message to your AI backend
    // For now, we'll simulate an AI response
    setTimeout(() => {
      const aiResponse = {
        id: Date.now() + 1,
        text: "I received your message: " + message.text,
        sender: 'ai',
        timestamp: new Date().toLocaleTimeString()
      };
      setMessages(prev => [...prev, aiResponse]);
    }, 1000);
  };

  // Set up video tracks when room is connected
  useEffect(() => {
    if (room && isConnected) {
      // Handle local video track
      const localVideoTrack = room.localParticipant.videoTracks.values().next().value;
      if (localVideoTrack && videoRef.current) {
        localVideoTrack.track.attach(videoRef.current);
      }

      // Handle remote video tracks
      room.participants.forEach((participant) => {
        participant.videoTracks.forEach((publication) => {
          if (publication.track && remoteVideoRef.current) {
            publication.track.attach(remoteVideoRef.current);
          }
        });
      });
    }
  }, [room, isConnected]);

  if (!isConnected) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-center">Connect to Jarvis AI</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            
            <div className="text-center space-y-4">
              <p className="text-sm text-gray-600">
                Ready to start your conversation with Jarvis Friday AI Assistant?
              </p>
              
              <Button 
                onClick={handleConnect} 
                disabled={isConnecting}
                className="w-full"
              >
                {isConnecting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isConnecting ? 'Connecting...' : 'Start Video Call'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <div className="bg-gray-800 p-4 flex justify-between items-center">
        <div className="flex items-center space-x-4">
          <h1 className="text-xl font-bold">Jarvis Friday AI Assistant</h1>
          <Badge variant="secondary" className="bg-green-600">
            Connected
          </Badge>
        </div>
        <div className="flex items-center space-x-2">
          <span className="text-sm text-gray-300">
            {participants.length + 1} participant{participants.length !== 0 ? 's' : ''}
          </span>
        </div>
      </div>

      <div className="flex h-[calc(100vh-80px)]">
        {/* Video Area */}
        <div className="flex-1 relative">
          {/* Remote Video (AI) */}
          <div className="w-full h-full bg-gray-800 flex items-center justify-center">
            <video
              ref={remoteVideoRef}
              className="w-full h-full object-cover"
              autoPlay
              playsInline
            />
            {participants.length === 0 && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <div className="w-24 h-24 bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Video className="w-12 h-12 text-gray-400" />
                  </div>
                  <p className="text-gray-400">Waiting for Jarvis AI to join...</p>
                </div>
              </div>
            )}
          </div>

          {/* Local Video (Picture-in-Picture) */}
          <div className="absolute bottom-4 right-4 w-48 h-36 bg-gray-700 rounded-lg overflow-hidden">
            <video
              ref={videoRef}
              className="w-full h-full object-cover"
              autoPlay
              playsInline
              muted
            />
          </div>

          {/* Controls */}
          <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-4">
            <Button
              variant={isCameraEnabled ? "default" : "destructive"}
              size="lg"
              onClick={handleCameraToggle}
              className="rounded-full w-12 h-12"
            >
              {isCameraEnabled ? <Video className="w-6 h-6" /> : <VideoOff className="w-6 h-6" />}
            </Button>
            
            <Button
              variant={isMicEnabled ? "default" : "destructive"}
              size="lg"
              onClick={handleMicToggle}
              className="rounded-full w-12 h-12"
            >
              {isMicEnabled ? <Mic className="w-6 h-6" /> : <MicOff className="w-6 h-6" />}
            </Button>
            
            <Button
              variant="destructive"
              size="lg"
              onClick={handleDisconnect}
              className="rounded-full w-12 h-12"
            >
              <PhoneOff className="w-6 h-6" />
            </Button>
          </div>
        </div>

        {/* Chat Sidebar */}
        <div className="w-80 bg-gray-800 border-l border-gray-700 flex flex-col">
          <div className="p-4 border-b border-gray-700">
            <h3 className="font-semibold flex items-center">
              <MessageSquare className="w-5 h-5 mr-2" />
              Chat with Jarvis
            </h3>
          </div>
          
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-xs px-3 py-2 rounded-lg ${
                    message.sender === 'user'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-700 text-gray-100'
                  }`}
                >
                  <p className="text-sm">{message.text}</p>
                  <p className="text-xs opacity-70 mt-1">{message.timestamp}</p>
                </div>
              </div>
            ))}
          </div>
          
          {/* Message Input */}
          <div className="p-4 border-t border-gray-700">
            <div className="flex space-x-2">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                placeholder="Type a message..."
                className="flex-1 bg-gray-700 text-white px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <Button onClick={sendMessage} size="sm">
                Send
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoCall;

