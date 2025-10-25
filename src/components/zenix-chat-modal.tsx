
'use client';

import { useState, useRef, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { runZenixChat } from '@/app/actions/ai-actions';
import { Loader2, Send, Sparkles, User } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Avatar, AvatarFallback } from './ui/avatar';
import { ScrollArea } from './ui/scroll-area';

interface ZenixChatModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type Message = {
    sender: 'user' | 'ai';
    text: string;
};

export function ZenixChatModal({ isOpen, onClose }: ZenixChatModalProps) {
    const [loading, setLoading] = useState(false);
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const { toast } = useToast();
    const scrollAreaRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (isOpen && messages.length === 0) {
            setMessages([
                { sender: 'ai', text: "Hello! I'm ZENIX, your AI assistant. How can I help you find a match today?" }
            ]);
        }
    }, [isOpen, messages.length]);

     useEffect(() => {
        if (scrollAreaRef.current) {
            scrollAreaRef.current.scrollTo({ top: scrollAreaRef.current.scrollHeight, behavior: 'smooth' });
        }
    }, [messages]);

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || loading) return;

        const userMessage: Message = { sender: 'user', text: input };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setLoading(true);

        try {
            const aiResponse = await runZenixChat(input);
            const aiMessage: Message = { sender: 'ai', text: aiResponse };
            setMessages(prev => [...prev, aiMessage]);
        } catch (error) {
            console.error('AI chat error:', error);
            toast({
                variant: 'destructive',
                title: 'Error Communicating with ZENIX',
                description: 'Something went wrong. Please try again later.',
            });
             setMessages(prev => prev.slice(0, -1));
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-[425px] md:max-w-lg lg:max-w-xl grid-rows-[auto_1fr_auto] max-h-[80vh]">
            <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-primary" />
                    Chat with ZENIX
                </DialogTitle>
                <DialogDescription>
                    Your AI assistant for finding matches, getting suggestions, and more.
                </DialogDescription>
            </DialogHeader>

            <ScrollArea className="flex-grow my-4 pr-4">
                 <div ref={scrollAreaRef} className="space-y-4">
                    {messages.map((message, index) => (
                        <div key={index} className={`flex items-start gap-3 ${message.sender === 'user' ? 'justify-end' : ''}`}>
                            {message.sender === 'ai' && (
                                <Avatar className="h-8 w-8 bg-primary text-primary-foreground">
                                    <AvatarFallback><Sparkles className="h-4 w-4" /></AvatarFallback>
                                </Avatar>
                            )}
                             <div className={`rounded-lg p-3 max-w-[80%] ${message.sender === 'user' ? 'bg-primary text-primary-foreground' : 'bg-secondary'}`}>
                                <p className="text-sm">{message.text}</p>
                             </div>
                             {message.sender === 'user' && (
                                <Avatar className="h-8 w-8">
                                    <AvatarFallback><User className="h-4 w-4"/></AvatarFallback>
                                </Avatar>
                            )}
                        </div>
                    ))}
                    {loading && (
                        <div className="flex items-start gap-3">
                            <Avatar className="h-8 w-8 bg-primary text-primary-foreground">
                                <AvatarFallback><Sparkles className="h-4 w-4" /></AvatarFallback>
                            </Avatar>
                            <div className="rounded-lg p-3 bg-secondary flex items-center">
                                <Loader2 className="h-5 w-5 animate-spin"/>
                            </div>
                        </div>
                    )}
                 </div>
            </ScrollArea>
            
            <form onSubmit={handleSendMessage} className="flex items-center gap-2 pt-4">
                <Input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask ZENIX to find a cricket match..."
                    disabled={loading}
                />
                <Button type="submit" disabled={loading}>
                    {loading ? <Loader2 className="h-4 w-4 animate-spin"/> : <Send className="h-4 w-4"/>}
                </Button>
            </form>

        </DialogContent>
        </Dialog>
    );
}
