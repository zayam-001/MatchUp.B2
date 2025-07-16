
'use client';

import { useState, useEffect } from "react";
import { useAuth } from "@/context/auth-provider";
import { collection, query, onSnapshot, doc, updateDoc, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Send } from "lucide-react";
import { Input } from "../ui/input";
import { Badge } from "../ui/badge";
import { Skeleton } from "../ui/skeleton";
import { FirebaseError } from "firebase/app";

export const MatchDetailView = ({ match, onBack, showMessage }: { match: any, onBack: () => void, showMessage: (msg: string, type?: string) => void }) => {
    const { user } = useAuth();
    const [messages, setMessages] = useState<any[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const [loadingChat, setLoadingChat] = useState(true);

    const getGeoLocation = () => {
        return new Promise((resolve, reject) => {
            if (!navigator.geolocation) {
                return reject(new Error("Geolocation is not supported by this browser."));
            }
            navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 });
        });
    };

    const generateQrCode = async () => {
        if (!user) return;
        try {
            const participant = match.participants.find((p: any) => p.userId === user.uid);
            if (!participant) return showMessage("You are not a participant.", 'error');
            if (participant.attendanceStatus === 'attended') return showMessage("Attendance already marked.", 'info');

            showMessage("Generating QR code...", 'info');
            const locationData = await getGeoLocation().catch(() => null);
            if(locationData) showMessage(`Location Captured.`, 'success');

            const qrData = { matchId: match.id, participantId: user.uid, timestamp: Date.now(), location: locationData };
            // In a real app, this would generate a visible QR code.
            console.log("QR Data (for simulation):", qrData);
            showMessage("QR Code Generated (see console). Show to creator!", 'success');
        } catch (error) {
            showMessage("Failed to generate QR code.", 'error');
        }
    };

    const scanQrCode = async () => {
        if (match.creatorId !== user?.uid) return showMessage("Only the creator can scan.", 'error');

        // This is a simulation. In a real app, you'd use a camera to scan the data from generateQrCode.
        const pendingParticipant = match.participants.find((p: any) => p.attendanceStatus === 'pending' && p.userId !== user.uid);
        if (!pendingParticipant) return showMessage("No pending participants to scan.", 'info');
        
        const updatedParticipants = match.participants.map((p: any) =>
            p.userId === pendingParticipant.userId ? { ...p, attendanceStatus: 'attended', qrCodeTimestamp: Date.now() } : p
        );
        await updateDoc(doc(db, "matches", match.id), { participants: updatedParticipants });
        showMessage(`Attendance marked for ${pendingParticipant.userId.substring(0, 6)}...`, 'success');
    };

    const finalizeAttendance = async () => {
        if (match.creatorId !== user?.uid) return showMessage("Only the creator can finalize.", 'error');

        const updatedParticipants = match.participants.map((p: any) =>
            p.attendanceStatus === 'pending' ? { ...p, attendanceStatus: 'no-show' } : p
        );
        await updateDoc(doc(db, "matches", match.id), { participants: updatedParticipants, status: 'completed' });
        showMessage("Attendance finalized and match completed!", 'success');
    };

    useEffect(() => {
        if (!db || !match.id) {
            setLoadingChat(false);
            return;
        }
        const chatRef = collection(db, `matches/${match.id}/chatMessages`);
        const q = query(chatRef);
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const msgs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })).sort((a, b) => a.timestamp?.toDate() - b.timestamp?.toDate());
            setMessages(msgs);
            setLoadingChat(false);
        }, (error) => {
            if (error instanceof FirebaseError && error.code === 'unavailable') {
                 console.log("Could not fetch chat: client is offline.");
                 showMessage("You are offline. Chat is unavailable.", "default");
            } else {
                console.error("Error fetching chat messages:", error);
                showMessage("Could not load chat messages.", "error");
            }
            setLoadingChat(false);
        });
        return () => unsubscribe();
    }, [match.id, showMessage]);

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim() || !user) return;
        const chatRef = collection(db, `matches/${match.id}/chatMessages`);
        await addDoc(chatRef, { senderId: user.uid, senderName: user.displayName || 'User', message: newMessage, timestamp: serverTimestamp() });
        setNewMessage('');
    };

    return (
        <Card>
            <CardHeader>
                <Button variant="ghost" onClick={onBack} className="mb-4 justify-start p-0 h-auto">
                    <ArrowLeft className="mr-2" /> Back to My Matches
                </Button>
                <CardTitle className="font-headline">{match.sport} at {match.venue}</CardTitle>
                <CardDescription>Date: {new Date(match.date).toLocaleDateString()}, Time: {match.time}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div>
                    <h4 className="font-semibold mb-2">Participants</h4>
                    <ul className="space-y-1">
                        {match.participants?.map((p: any, index: number) => (
                            <li key={index} className="flex justify-between items-center text-sm">
                                <span>{p.userId === user?.uid ? 'You' : p.userId.substring(0, 8) + '...'}</span>
                                <Badge variant={p.attendanceStatus === 'attended' ? 'default' : p.attendanceStatus === 'no-show' ? 'destructive' : 'secondary'}>
                                    {p.attendanceStatus || 'Pending'}
                                </Badge>
                            </li>
                        ))}
                    </ul>
                </div>
                
                <div>
                    <h4 className="font-semibold mb-2">Attendance Actions</h4>
                    <div className="flex flex-col space-y-2">
                        <Button onClick={generateQrCode}>Mark My Attendance (Generate QR)</Button>
                        {match.creatorId === user?.uid && (
                            <>
                                <Button onClick={scanQrCode} variant="secondary">Scan Participant QR (Simulated)</Button>
                                <Button onClick={finalizeAttendance} variant="destructive">Finalize Attendance</Button>
                            </>
                        )}
                    </div>
                </div>

                <div>
                    <h4 className="font-semibold mb-2">Match Chat</h4>
                    <div className="border rounded-lg p-4 h-64 overflow-y-auto flex flex-col space-y-2 bg-secondary/30">
                        {loadingChat ? <Skeleton className="h-full w-full"/> : messages.length === 0 ? (
                            <div className="text-center text-muted-foreground m-auto">No messages yet.</div>
                        ) : (
                            messages.map((msg) => (
                                <div key={msg.id} className={`flex ${msg.senderId === user?.uid ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`p-2 rounded-lg max-w-[80%] ${msg.senderId === user?.uid ? 'bg-primary text-primary-foreground' : 'bg-background'}`}>
                                        <p className="font-bold text-xs">{msg.senderId === user?.uid ? 'You' : msg.senderName}</p>
                                        <p className="text-sm">{msg.message}</p>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                    <form onSubmit={handleSendMessage} className="flex mt-2">
                        <Input value={newMessage} onChange={(e) => setNewMessage(e.target.value)} placeholder="Type a message..." />
                        <Button type="submit" size="icon" className="ml-2"><Send/></Button>
                    </form>
                </div>
            </CardContent>
        </Card>
    );
};
