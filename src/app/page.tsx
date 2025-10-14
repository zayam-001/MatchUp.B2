
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ArrowRight, CheckCircle, BarChart2, MessageSquare, Users, Shield, Zap, Bot } from 'lucide-react';
import { MatchUpLogo } from '@/components/matchup-logo';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { useAuth } from '@/context/auth-provider';

// This is the new, revamped landing page component.
function LandingPage() {
    const router = useRouter();

    const handleEarlyAccessClick = () => {
      // For now, this will just link to the standard signup flow.
      router.push('/signup');
    };

    return (
        <div className="bg-background text-foreground min-h-screen">
            {/* Header */}
            <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-sm border-b border-border">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        <MatchUpLogo />
                        <nav className="hidden md:flex items-center space-x-6">
                            <Link href="#features" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">Features</Link>
                            <Link href="#impact" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">Impact</Link>
                            <Button onClick={handleEarlyAccessClick} size="sm" className="bg-accent hover:bg-accent/90 rounded-full">
                                Get Early Access
                            </Button>
                        </nav>
                        <div className="md:hidden">
                             <Button onClick={handleEarlyAccessClick} size="sm" className="bg-accent hover:bg-accent/90 rounded-full">
                                Sign Up
                            </Button>
                        </div>
                    </div>
                </div>
            </header>

            <main>
                {/* Hero Section */}
                <section className="relative py-20 lg:py-32">
                     <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-background to-background"></div>
                    <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative">
                        <div className="grid lg:grid-cols-2 gap-12 items-center">
                            <div className="text-center lg:text-left">
                                <span className="inline-block bg-gradient-to-r from-accent to-primary text-primary-foreground px-4 py-1 rounded-full text-sm font-semibold mb-4">
                                    Wellness Through Play
                                </span>
                                <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold font-headline tracking-tighter mb-6">
                                    Wellness begins with play.
                                </h1>
                                <p className="text-lg md:text-xl text-muted-foreground max-w-xl mx-auto lg:mx-0 mb-8">
                                    Match-Up connects you to matches, teammates, and wellness experiences that help you move, connect, and grow.
                                </p>
                                <div className="flex justify-center lg:justify-start gap-4">
                                    <Button onClick={handleEarlyAccessClick} size="lg" className="rounded-full">
                                        Join the Wellness Movement
                                        <ArrowRight className="ml-2 h-5 w-5" />
                                    </Button>
                                </div>
                                <div className="mt-6 text-sm text-muted-foreground">
                                    <div className="flex justify-center lg:justify-start items-center gap-4">
                                        <div className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-500"/>Smart Bookings</div>
                                        <div className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-500"/>QR Attendance</div>
                                        <div className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-500"/>AI Assistant</div>
                                    </div>
                                </div>
                            </div>
                            <div className="relative">
                                <Card className="p-4 bg-background/80 backdrop-blur-md shadow-2xl rounded-2xl">
                                    <div className="flex justify-between items-center mb-3 px-2">
                                        <h3 className="font-headline text-lg">AI Assistant</h3>
                                        <Badge variant="outline">Preview</Badge>
                                    </div>
                                    <div className="bg-muted/50 p-4 rounded-lg space-y-4 h-80 overflow-y-auto">
                                        <div className="p-3 rounded-lg bg-card border max-w-xs shadow-sm self-start animate-fade-in-up">
                                            <p className="font-bold text-xs text-primary flex items-center gap-1"><Bot className="h-4 w-4"/> AI Assistant</p>
                                            <p className="text-sm">Hi Amina 👋 — I found 3 matches tomorrow around your area. Want me to hold a slot for you?</p>
                                        </div>
                                        <div className="p-3 rounded-lg bg-primary text-primary-foreground max-w-xs shadow-sm self-end ml-auto animate-fade-in-up animation-delay-300">
                                            <p className="font-bold text-xs">You</p>
                                            <p className="text-sm">Yes — book the best one at 6pm and remind me 30 minutes before.</p>
                                        </div>
                                         <div className="p-3 rounded-lg bg-card border max-w-xs shadow-sm self-start animate-fade-in-up animation-delay-600">
                                            <p className="font-bold text-xs text-primary flex items-center gap-1"><Bot className="h-4 w-4"/> AI Assistant</p>
                                            <p className="text-sm">Done. Also, your attendance rate improved by 8% this month — keep it up! 🌿</p>
                                        </div>
                                    </div>
                                </Card>
                            </div>
                        </div>
                    </div>
                </section>
                
                {/* Features Section */}
                <section id="features" className="py-20 lg:py-24 bg-secondary/50">
                    <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center max-w-3xl mx-auto">
                            <h2 className="text-3xl md:text-4xl font-bold font-headline mb-4">Your Wellness Companion—On and Off the Court</h2>
                            <p className="text-muted-foreground text-lg">From scheduling to coaching, Match-Up turns sporadic play into a consistent wellness routine.</p>
                        </div>
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mt-12">
                            <FeatureCard icon={Zap} title="Create & Join Matches" description="Schedule matches in seconds. Invite friends or open a slot to your community—built for reliability with request approval & QR check-in." />
                            <FeatureCard icon={Shield} title="Smart Booking System" description="Venue-aware listings and slot optimization reduce cancellations and increase revenue for partners." />
                            <FeatureCard icon={BarChart2} title="Performance & Leaderboards" description="Track attendance, wins, and consistency. Earn recognition and access to rewards, coaching, and sponsorships." />
                            <FeatureCard icon={MessageSquare} title="Chat-first AI Assistant" description="Conversational booking, reminders, and simple coaching—perfect for users who prefer WhatsApp-like experiences." />
                            <FeatureCard icon={Users} title="Community & Wellness" description="Beyond sport: discover mindfulness classes, workshops, and local wellness experiences that complement your activity." />
                            <FeatureCard icon={Bot} title="Future: Video & AI Coaching" description="Upload short clips for automated form analysis and personalized drills—turning play into measurable improvement." />
                        </div>
                    </div>
                </section>

                {/* Impact Section */}
                 <section id="impact" className="py-20 lg:py-24">
                    <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="grid lg:grid-cols-2 gap-12 items-center">
                            <div>
                                <h2 className="text-3xl md:text-4xl font-bold font-headline mb-4">Why This Matters</h2>
                                <p className="text-muted-foreground text-lg mb-8">
                                    Karachi alone accounts for approximately <strong>37,500 hours</strong> of organized sports monthly. Yet coordination remains manual, and many players lack reliable ways to track improvement, stay motivated, or monetize their skills.
                                </p>
                                <div className="grid sm:grid-cols-2 gap-6">
                                    <StatCard value="37,500+" label="Hours of play monthly (Karachi)" />
                                    <StatCard value="~25%" label="Idle court hours due to poor coordination" />
                                </div>
                            </div>
                            <div className="relative h-80 rounded-2xl overflow-hidden shadow-xl">
                                <Image src="https://picsum.photos/seed/sportscommunity/800/600" alt="Community playing sports" layout="fill" objectFit="cover" data-ai-hint="sports community" />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                                <h3 className="absolute bottom-6 left-6 text-2xl font-bold text-white font-headline">Building Healthier Communities</h3>
                            </div>
                        </div>
                    </div>
                </section>

                 {/* CTA Section */}
                <section className="py-20 lg:py-24">
                    <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="bg-primary/10 border border-primary/20 rounded-2xl p-8 md:p-12 text-center">
                             <h2 className="text-3xl md:text-4xl font-bold font-headline mb-4">Ready to make play part of your wellness?</h2>
                            <p className="text-muted-foreground text-lg max-w-2xl mx-auto mb-8">Join early to help shape the AI coaching and community experience. A limited early access phase is open now.</p>
                            <Button onClick={handleEarlyAccessClick} size="lg" className="rounded-full bg-accent hover:bg-accent/90">
                                Get Early Access
                            </Button>
                        </div>
                    </div>
                </section>
            </main>

            {/* Footer */}
            <footer className="py-8 border-t">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center text-muted-foreground text-sm">
                    <p>&copy; {new Date().getFullYear()} MatchUp — Wellness Through Play. All rights reserved.</p>
                </div>
            </footer>
        </div>
    );
}


function FeatureCard({ icon: Icon, title, description }: { icon: React.ElementType, title: string, description: string }) {
    return (
        <Card className="p-6 text-center hover:shadow-primary/10 hover:-translate-y-1 transition-all duration-300">
            <div className="inline-block bg-primary/10 text-primary p-3 rounded-full mb-4">
                <Icon className="h-7 w-7" />
            </div>
            <h3 className="text-lg font-bold font-headline mb-2">{title}</h3>
            <p className="text-muted-foreground text-sm">{description}</p>
        </Card>
    );
}

function StatCard({ value, label }: { value: string, label: string }) {
    return (
        <div className="bg-secondary/50 p-6 rounded-xl">
            <p className="text-3xl font-bold text-primary font-headline">{value}</p>
            <p className="text-muted-foreground text-sm">{label}</p>
        </div>
    );
}


// The main page component that decides what to render.
export default function AppRootPage() {
    const { user, loading } = useAuth();
    const router = useRouter();

    if (loading) {
        return (
             <div className="flex h-screen w-screen items-center justify-center bg-background">
                <MatchUpLogo />
            </div>
        );
    }

    if (user) {
        // If user is logged in, AuthProvider will handle redirecting to /dashboard.
        // We render a loading state here to prevent flicker.
        return (
             <div className="flex h-screen w-screen items-center justify-center bg-background">
                <MatchUpLogo />
            </div>
        );
    }
    
    // If no user and not loading, show the new landing page.
    return <LandingPage />;
}
