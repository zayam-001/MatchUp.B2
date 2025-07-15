
'use client';

import { useState, useRef, ChangeEvent } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Upload, Wand2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function VideoAnalysisPage() {
    const [videoSrc, setVideoSrc] = useState<string | null>(null);
    const [videoFile, setVideoFile] = useState<File | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const { toast } = useToast();

    const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            if (file.type.startsWith('video/')) {
                const url = URL.createObjectURL(file);
                setVideoSrc(url);
                setVideoFile(file);
            } else {
                toast({
                    variant: 'destructive',
                    title: 'Invalid File Type',
                    description: 'Please upload a valid video file.',
                });
            }
        }
    };

    const handleUploadClick = () => {
        fileInputRef.current?.click();
    };

    const handleAnalyze = () => {
        // Placeholder for future AI analysis
        toast({
            title: 'Coming Soon!',
            description: 'AI video analysis is not yet implemented.',
        });
    };

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold font-headline">Video Analysis</h1>
                <p className="text-muted-foreground">Upload a video of your match to get AI-powered feedback.</p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Upload Your Video</CardTitle>
                    <CardDescription>Select a video file from your device to begin.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    {!videoSrc ? (
                        <div 
                            className="flex flex-col items-center justify-center p-12 border-2 border-dashed rounded-lg cursor-pointer hover:border-primary transition-colors"
                            onClick={handleUploadClick}
                        >
                            <Upload className="h-12 w-12 text-muted-foreground mb-4" />
                            <h3 className="text-lg font-semibold">Click to upload a video</h3>
                            <p className="text-sm text-muted-foreground">MP4, MOV, AVI, or WEBM</p>
                            <Input 
                                ref={fileInputRef}
                                type="file"
                                accept="video/*"
                                className="hidden"
                                onChange={handleFileChange}
                            />
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <div className="aspect-video w-full rounded-lg overflow-hidden border">
                                <video src={videoSrc} controls className="w-full h-full object-cover" />
                            </div>
                            <div className="flex flex-col sm:flex-row gap-4">
                                <Button onClick={handleUploadClick} variant="outline" className="flex-1">
                                    <Upload className="mr-2 h-4 w-4" />
                                    Change Video
                                </Button>
                                <Button onClick={handleAnalyze} className="flex-1 bg-accent hover:bg-accent/90" disabled>
                                    <Wand2 className="mr-2 h-4 w-4" />
                                    Analyze My Technique
                                </Button>
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
