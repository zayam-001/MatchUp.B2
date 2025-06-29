"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Wand2 } from "lucide-react";
import { runSmartMatchRecommendations } from "@/app/actions/ai-actions";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";

type RecommendedMatch = {
  sport: string;
  city: string;
  skillLevel: string;
  reason: string;
}

export default function SmartRecommendations() {
  const [loading, setLoading] = useState(false);
  const [recommendations, setRecommendations] = useState<RecommendedMatch[]>([]);
  const { toast } = useToast();

  const handleGetRecommendations = async () => {
    setLoading(true);
    setRecommendations([]);
    try {
      const result = await runSmartMatchRecommendations();
      // The AI output is a string, which we attempt to parse as JSON.
      // This is based on the assumption that the GenAI flow provides a JSON-formatted string.
      const parsed = JSON.parse(result.recommendedMatches);
      setRecommendations(Array.isArray(parsed) ? parsed : []);
    } catch (error) {
      console.error("Failed to get recommendations:", error);
      toast({
        variant: "destructive",
        title: "Oh no! Something went wrong.",
        description: "Could not parse AI recommendations. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="bg-card">
      <CardHeader>
        <div className="flex items-center gap-4">
            <div className="bg-accent/20 p-3 rounded-full">
                <Wand2 className="h-6 w-6 text-accent" />
            </div>
            <div>
                <CardTitle className="font-headline">Smart Recommendations</CardTitle>
                <CardDescription>Let our AI find the perfect matches for you.</CardDescription>
            </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col items-start gap-4">
            <Button onClick={handleGetRecommendations} disabled={loading} className="bg-accent hover:bg-accent/90">
            {loading ? (
                <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Analyzing...
                </>
            ) : (
                "Get AI Recommendations"
            )}
            </Button>
            {recommendations.length > 0 && (
            <div className="space-y-4 w-full pt-4">
                <h3 className="font-semibold font-headline">Here are your top picks:</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {recommendations.map((rec, index) => (
                        <Card key={index} className="p-4 bg-background">
                            <h4 className="font-bold">{rec.sport} in {rec.city}</h4>
                            <p className="text-sm text-muted-foreground mt-1">{rec.reason}</p>
                            <Badge variant="secondary" className="mt-2">{rec.skillLevel}</Badge>
                        </Card>
                    ))}
                </div>
            </div>
            )}
        </div>
      </CardContent>
    </Card>
  );
}
