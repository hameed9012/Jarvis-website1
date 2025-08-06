import { useState, useEffect } from 'react';
import { Room, RoomEvent } from 'livekit-client';
import { CONFIG } from '../config/config';
import { generateLiveKitToken } from '../utils/livekitToken';

export const useLiveKit = () => {
  const [room, setRoom] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [participants, setParticipants] = useState([]);
  const [error, setError] = useState(null);

  const connectToRoom = async (participantName, roomName = CONFIG.DEFAULT_ROOM_NAME) => {
    try {
      const newRoom = new Room();
      
      // Set up event listeners
      newRoom.on(RoomEvent.Connected, () => {
        console.log('Connected to room');
        setIsConnected(true);
        setError(null);
      });

      newRoom.on(RoomEvent.Disconnected, () => {
        console.log('Disconnected from room');
        setIsConnected(false);
        setParticipants([]);
      });

      newRoom.on(RoomEvent.ParticipantConnected, (participant) => {
        console.log('Participant connected:', participant.identity);
        setParticipants(prev => [...prev, participant]);
      });

      newRoom.on(RoomEvent.ParticipantDisconnected, (participant) => {
        console.log('Participant disconnected:', participant.identity);
        setParticipants(prev => prev.filter(p => p.identity !== participant.identity));
      });

      newRoom.on(RoomEvent.TrackSubscribed, (track, publication, participant) => {
        console.log('Track subscribed:', track.kind, participant.identity);
      });

      // Generate token and connect
      const token = generateLiveKitToken(participantName, roomName);
      await newRoom.connect(CONFIG.LIVEKIT_URL, token);
      setRoom(newRoom);
      
      return { success: true };
    } catch (err) {
      console.error('Failed to connect to room:', err);
      setError(err.message);
      return { success: false, error: err.message };
    }
  };

  const disconnectFromRoom = async () => {
    if (room) {
      await room.disconnect();
      setRoom(null);
      setIsConnected(false);
      setParticipants([]);
    }
  };

  const enableCamera = async () => {
    if (room) {
      try {
        await room.localParticipant.enableCameraAndMicrophone();
        return { success: true };
      } catch (err) {
        setError(err.message);
        return { success: false, error: err.message };
      }
    }
  };

  const disableCamera = async () => {
    if (room) {
      try {
        await room.localParticipant.setCameraEnabled(false);
        return { success: true };
      } catch (err) {
        setError(err.message);
        return { success: false, error: err.message };
      }
    }
  };

  const enableMicrophone = async () => {
    if (room) {
      try {
        await room.localParticipant.setMicrophoneEnabled(true);
        return { success: true };
      } catch (err) {
        setError(err.message);
        return { success: false, error: err.message };
      }
    }
  };

  const disableMicrophone = async () => {
    if (room) {
      try {
        await room.localParticipant.setMicrophoneEnabled(false);
        return { success: true };
      } catch (err) {
        setError(err.message);
        return { success: false, error: err.message };
      }
    }
  };

  useEffect(() => {
    return () => {
      if (room) {
        room.disconnect();
      }
    };
  }, [room]);

  return {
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
  };
};

