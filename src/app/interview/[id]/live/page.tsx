
'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/hooks/use-auth';
import { db } from '@/lib/firebase';
import { doc, getDoc, updateDoc, arrayUnion, Timestamp } from 'firebase/firestore';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Send, Square, Timer } from 'lucide-react';
import ChatInput from './_components/chat-input';
import ChatMessage from './_components/chat-message';
import BlinkingCursor from '@/components/blinking-cursor';

interface InterviewConfig {
  roleType: string;
  companyContext: string;
  interviewType: string;
}

interface InterviewData {
  config: InterviewConfig;
  questions: string[];
  conversation?: { author: 'user' | 'ai'; text: string; timestamp: Timestamp }[];
  createdAt: Timestamp;
  userId: string;
}

const INTERVIEW_FLOW = {
  INTRODUCTION: "Alright, let's get started. Thanks for coming in today. To begin, can you tell me a little bit about yourself and your background?",
  TRANSITION_TO_QUESTIONS: "That's a great overview. Now, let's dive into some specific questions based on your resume and the role we're discussing.",
  CONCLUSION: "We're just about out of time. Thanks for sharing your thought process with me today. Do you have any final questions for me?",
  END: "Thanks again for your time. We'll be in touch with next steps shortly. Have a great day."
};


export default function LiveInterviewPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const { id } = params;

  const [interview, setInterview] = useState<InterviewData | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAiTyping, setIsAiTyping] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  
  const chatContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chatContainerRef.current) {
        chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push('/login');
      return;
    }

    const fetchInterview = async () => {
      try {
        const docRef = doc(db, 'interviews', id as string);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          const data = docSnap.data() as any;
          if (data.userId !== user.uid) {
            setError('Access denied.');
          } else {
            // Split questions string into an array if it's not already
            const questions = typeof data.questions === 'string' ? data.questions.split('\n').filter(Boolean) : data.questions;
            const formattedData = { ...data, questions };
            setInterview(formattedData);
            
            // Initialize conversation
            const initialMessages = formattedData.conversation || [{ author: 'ai', text: INTERVIEW_FLOW.INTRODUCTION, timestamp: Timestamp.now() }];
            setMessages(initialMessages);

            // Determine current question index from conversation history
            const userMessagesCount = initialMessages.filter((m:any) => m.author === 'user').length;
            setCurrentQuestionIndex(userMessagesCount);

          }
        } else {
          setError('Interview not found.');
        }
      } catch (e) {
        console.error("Error fetching document:", e);
        setError('Failed to load interview data.');
      } finally {
        setLoading(false);
      }
    };

    if (user && id) {
      fetchInterview();
    }
  }, [user, authLoading, id, router]);

  const saveMessage = async (message: { author: 'user' | 'ai'; text: string; }) => {
    const interviewRef = doc(db, 'interviews', id as string);
    await updateDoc(interviewRef, {
        conversation: arrayUnion({ ...message, timestamp: Timestamp.now() })
    });
  }

  const handleSendMessage = async (text: string) => {
    const userMessage = { author: 'user', text };
    setMessages(prev => [...prev, { ...userMessage, timestamp: Timestamp.now() }]);
    await saveMessage(userMessage);

    setIsAiTyping(true);

    // Simulate AI response
    setTimeout(async () => {
      let aiResponseText = '';
      if (currentQuestionIndex < (interview?.questions.length || 0)) {
         if (currentQuestionIndex === 0) {
            aiResponseText = `${INTERVIEW_FLOW.TRANSITION_TO_QUESTIONS}\n\n${interview!.questions[currentQuestionIndex]}`;
         } else {
            aiResponseText = interview!.questions[currentQuestionIndex];
         }
      } else if (currentQuestionIndex === interview?.questions.length) {
          aiResponseText = INTERVIEW_FLOW.CONCLUSION;
      } else {
          aiResponseText = INTERVIEW_FLOW.END;
      }
      
      const aiMessage = { author: 'ai' as const, text: aiResponseText };
      setMessages(prev => [...prev, { ...aiMessage, timestamp: Timestamp.now() }]);
      await saveMessage(aiMessage);
      
      setCurrentQuestionIndex(prev => prev + 1);
      setIsAiTyping(false);

      if (currentQuestionIndex > interview?.questions.length!) {
          // End of interview
          await updateDoc(doc(db, 'interviews', id as string), { status: 'completed' });
          toast({ title: 'Interview Complete!', description: 'Redirecting to results page...' });
          router.push(`/interview/${id}/results`);
      }

    }, 2000);
  };
  
  if (loading || authLoading) {
    return <div><Skeleton className="h-screen w-full" /></div>;
  }

  if (error) {
    return <div className="text-center py-20"><p className="text-2xl text-destructive">{error}</p></div>;
  }
  
  if (!interview) return null;

  return (
    <div className="flex flex-col h-[calc(100vh-180px)] max-h-[calc(100vh-180px)]">
      <Card className="border-primary/30 w-full mb-4">
        <CardHeader className="p-4">
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="text-lg text-primary">{interview.config.interviewType}</CardTitle>
              <p className="text-sm text-muted-foreground">{interview.config.roleType} for {interview.config.companyContext}</p>
            </div>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-2"><Timer size={16} /> 00:00</span>
              <span>Question {Math.min(currentQuestionIndex, interview.questions.length)} of {interview.questions.length}</span>
              <Button variant="outline" size="sm" onClick={() => router.push(`/interview/${id}`)}>
                <Square className="mr-2" size={14}/>End Session
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>
      
      <div ref={chatContainerRef} className="flex-grow overflow-y-auto p-4 space-y-6 border-primary/20 border rounded-lg">
          {messages.map((msg, index) => (
              <ChatMessage key={index} author={msg.author} text={msg.text} timestamp={msg.timestamp.toDate()} />
          ))}
          {isAiTyping && (
              <div className="flex items-end space-x-2">
                   <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center font-bold text-primary">AI</div>
                   <div className="p-3 rounded-lg bg-secondary text-secondary-foreground">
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
