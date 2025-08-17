
'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Send, Timer, Bot } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import BlinkingCursor from '@/components/blinking-cursor';
import ChatInput from '@/app/interview/[id]/live/_components/chat-input';
import ChatMessage from '@/app/interview/[id]/live/_components/chat-message';
import { generateGhostResponse } from '@/ai/flows/generate-ghost-response';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Terminal } from 'lucide-react';

interface GhostMessage {
    author: 'user' | 'ai';
    text: string;
    timestamp: Date;
}

const GHOST_INTRODUCTION = "Hello! I'm your AI interviewer. Today, we'll run through a general product management interview. We'll cover a few different areas, from product sense to execution. Let's start with a classic: tell me about a product you love and why you love it.";

export default function GhostLiveInterviewPage() {
  const [messages, setMessages] = useState<GhostMessage[]>([{ author: 'ai', text: GHOST_INTRODUCTION, timestamp: new Date() }]);
  const [isAiTyping, setIsAiTyping] = useState(false);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chatContainerRef.current) {
        chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = async (text: string) => {
    const userMessage: GhostMessage = { author: 'user', text, timestamp: new Date() };
    const currentMessages = [...messages, userMessage];
    setMessages(currentMessages);
    setIsAiTyping(true);

    try {
        const aiResponse = await generateGhostResponse(currentMessages);
        const aiMessage: GhostMessage = { author: 'ai', text: aiResponse.response, timestamp: new Date() };
        setMessages(prev => [...prev, aiMessage]);
    } catch(error) {
        console.error("Error generating AI response: ", error);
        const errorMessage: GhostMessage = { author: 'ai', text: "Sorry, I encountered an error. Please try that again.", timestamp: new Date() };
        setMessages(prev => [...prev, errorMessage]);
    } finally {
        setIsAiTyping(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-180px)] max-h-[calc(100vh-180px)]">
        <Alert className="mb-4 border-primary/50 text-primary">
          <Terminal className="h-4 w-4" />
          <AlertTitle>You are in Ghost Mode</AlertTitle>
          <AlertDescription>
            Your session will not be saved. <Link href="/signup" className="underline">Sign up</Link> to save your progress and get personalized interviews.
          </AlertDescription>
        </Alert>

      <Card className="border-primary/30 w-full mb-4">
        <CardHeader className="p-4">
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="text-lg text-primary">General PM Mock Interview</CardTitle>
              <p className="text-sm text-muted-foreground">This is a general practice session.</p>
            </div>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-2"><Timer size={16} /> 00:00</span>
              <Button variant="outline" size="sm" asChild>
                <Link href="/">
                    <ArrowLeft className="mr-2" size={14}/>End Session
                </Link>
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>
      
      <div ref={chatContainerRef} className="flex-grow overflow-y-auto p-4 space-y-6 border-primary/20 border rounded-lg">
          {messages.map((msg, index) => (
              <ChatMessage key={index} author={msg.author} text={msg.text} timestamp={msg.timestamp} />
          ))}
          {isAiTyping && (
              <div className="flex items-end gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/20">
                        <Bot className="h-6 w-6 text-primary"/>
                    </div>
                   <div className="p-4 rounded-lg bg-secondary text-secondary-foreground">
                        <span className="animate-pulse">Typing...</span><BlinkingCursor />
                   </div>
              </div>
          )}
      </div>

      <div className="mt-4">
        <ChatInput onSendMessage={handleSendMessage} disabled={isAiTyping} />
      </div>
    </div>
  );
}
