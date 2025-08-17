
'use client';

import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Bot, User } from 'lucide-react';

interface ChatMessageProps {
  author: 'user' | 'ai';
  text: string;
  timestamp: Date;
}

export default function ChatMessage({ author, text, timestamp }: ChatMessageProps) {
  const isUser = author === 'user';

  return (
    <div className={`flex items-end gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
      <Avatar className={`h-10 w-10 ${isUser ? 'bg-accent' : 'bg-primary/20'}`}>
        <AvatarFallback className="bg-transparent text-primary font-bold">
            {isUser ? <User /> : <Bot />}
        </AvatarFallback>
      </Avatar>
      <div
        className={`max-w-xl rounded-lg p-4 ${
          isUser ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground'
        }`}
      >
        <p className="whitespace-pre-wrap">{text}</p>
        <p className={`text-xs mt-2 ${isUser ? 'text-primary-foreground/70' : 'text-muted-foreground'}`}>
          {timestamp.toLocaleTimeString()}
        </p>
      </div>
    </div>
  );
}
