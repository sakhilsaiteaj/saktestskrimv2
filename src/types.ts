export type Theme = 'dark' | 'pink' | 'forest' | 'ocean' | 'fire' | 'midnight';

export type Mood = 'chill' | 'happy' | 'hype' | 'sad' | 'love' | 'savage';

export interface BaseMessage {
  id: string;
  sender: 'me' | 'them';
  time: string;
  status?: 'sending' | 'sent' | 'delivered' | 'read';
  reactions?: Record<string, string[]>;
  replyTo?: {
    id: string;
    senderName: string;
    text: string;
  };
}

export interface TextMessage extends BaseMessage {
  type: 'text';
  text: string;
  isPulsed?: boolean;
}

export interface VoiceMessage extends BaseMessage {
  type: 'voice';
  duration: number;
  waveform: number[];
  played?: boolean;
}

export interface ImageMessage extends BaseMessage {
  type: 'image';
  imageUrl: string;
  blurhash?: string;
}

export interface GifMessage extends BaseMessage {
  type: 'gif';
  gif: {
    id: string;
    emoji: string;
    label: string;
    color: string;
    animation: string;
  };
}

export interface StickerMessage extends BaseMessage {
  type: 'sticker';
  sticker: {
    id: string;
    emoji: string;
    label: string;
    bg: string;
  };
}

export interface GameChallengeMessage extends BaseMessage {
  type: 'game_challenge';
  gameName: string;
  score: string;
}

export interface PhotoMessage extends BaseMessage {
  type: 'photo';
  photo: { id: string; color: string; emoji: string; caption?: string; filter?: string; };
  uploadProgress?: number;
}

export interface VideoMessage extends BaseMessage {
  type: 'video';
  video: { id: string; duration: string; color: string; emoji: string; };
  uploadProgress?: number;
}

export interface FileMessage extends BaseMessage {
  type: 'file';
  file: { name: string; size: string; fileType: string; };
  uploadProgress?: number;
}

export interface SongMessage extends BaseMessage {
  type: 'song';
  song: { title: string; movie: string; artist: string; duration: string; color: string; };
}

export interface LocationMessage extends BaseMessage {
  type: 'location';
  location: { name: string; country: string; };
}

export type Message = TextMessage | VoiceMessage | ImageMessage | GifMessage | StickerMessage | GameChallengeMessage | PhotoMessage | VideoMessage | FileMessage | SongMessage | LocationMessage;
