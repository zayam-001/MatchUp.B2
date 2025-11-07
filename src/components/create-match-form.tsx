

"use client";

import * as React from "react";
import { useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { Calendar as CalendarIcon, Loader2, Plus, Minus, X, MapPin } from "lucide-react";
import { useAuth } from "@/context/auth-provider";
import { useToast } from "@/hooks/use-toast";

import { createMatch } from "@/app/actions/ai-actions";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { CITIES } from "@/lib/location-data";
import { skillLevels, sportSkillTags } from "@/lib/onboarding-data";
import { RadioGroup, RadioGroupItem } from "./ui/radio-group";


const formSchema = z.object({
  sportName: z.string({ required_error: "Please select a sport." }),
  location: z.enum(CITIES, { required_error: "Please select a city." }),
  venue: z.string().min(1, "Venue name is required."),
  dateTime: z.date({ required_error: "Please select a date and time." }),
  maxParticipants: z.coerce.number().min(2, "At least 2 players are needed."),
  skillLevel: z.string({ required_error: "Please select a skill level." }),
  matchType: z.enum(["Friendly", "Competitive"], { required_error: "Please select a match type."}),
  requiredTags: z.array(z.string()).optional(),
  description: z.string().optional(),
  isPublic: z.boolean().default(true),
});

const sportsWithPositions: Record<string, string[]> = {
    "Football": ["Goalkeeper", "Defender", "Midfielder", "Forward"],
    "Cricket": ["Batsman", "Bowler", "All-rounder", "Wicketkeeper"],
    "Basketball": ["Point Guard", "Shooting Guard", "Small Forward", "Power Forward", "Center"],
    "Padel": ["Player"],
    "Tennis": ["Player"],
    "Badminton": ["Player"],
    "Table Tennis": ["Player"],
    "Pickleball": ["Player"],
    "Snooker": ["Player"],
};

export function CreateMatchForm() {
  const router = useRouter();
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      sportName: "Padel",
      location: "Karachi",
      venue: "",
      dateTime: undefined,
      maxParticipants: 2,
      skillLevel: "Intermediate",
      matchType: "Friendly",
      requiredTags: [],
      description: "",
      isPublic: true,
    },
  });

  const selectedSport = form.watch("sportName");
  
  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    if (!user) {
      toast({ variant: "destructive", title: "Not logged in", description: "You must be logged in to create a match." });
      setLoading(false);
      return;
    }

    // If the match is competitive, redirect to confirmation page
    if (values.matchType === 'Competitive') {
      const params = new URLSearchParams();
      Object.entries(values).forEach(([key, value]) => {
        if (key === 'dateTime' && value instanceof Date) {
          params.set(key, value.toISOString());
        } else if (typeof value !== 'undefined') {
          params.set(key, String(value));
        }
      });
      router.push(`/create-match/confirm-points?${params.toString()}`);
      return;
    }

    // Otherwise, create friendly match directly
    try {
      const matchCreationData = {
          ...values,
          dateTime: values.dateTime.toISOString(),
      };
      
      const { matchId } = await createMatch(matchCreationData, user.uid);
      
      const confirmationParams = new URLSearchParams();
      confirmationParams.set('isPrivate', (!values.isPublic).toString());
      confirmationParams.set('sportName', values.sportName);
      confirmationParams.set('matchId', matchId);

      router.push(`/create-match/confirmation?${confirmationParams.toString()}`);

    } catch (error) {
        console.error("Failed to create friendly match:", error);
        const errorMessage = error instanceof Error ? error.message : "There was a problem saving your match. Please try again.";
        toast({
            variant: "destructive",
            title: "Error creating match",
            description: errorMessage,
        })
    } finally {
        setLoading(false);
    }
  }

  const handleTagToggle = (tag: string) => {
    const currentTags = form.getValues('requiredTags') || [];
    const newTags = currentTags.includes(tag) ? currentTags.filter(t => t !== tag) : [...currentTags, tag];
    form.setValue('requiredTags', newTags);
  };

  return (
    <Card>
      <CardContent className="pt-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <div className="grid md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="sportName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Sport</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value} disabled={loading}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a sport" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {Object.keys(sportsWithPositions).map((sport) => (
                            <SelectItem key={sport} value={sport}>
                              {sport}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>City</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value} disabled={loading}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a city" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {CITIES.map((city) => (
                            <SelectItem key={city} value={city}>
                              {city}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
            </div>
            
            <FormField control={form.control} name="venue" render={({ field }) => (
                <FormItem>
                    <FormLabel>Venue Name</FormLabel>
                    <FormControl><Input placeholder="e.g., City Sports Complex" {...field} disabled={loading}/></FormControl>
                    <FormMessage />
                </FormItem>
            )}/>
            
            <div className="grid md:grid-cols-2 gap-6">
                 <FormField
                    control={form.control}
                    name="dateTime"
                    render={({ field }) => (
                        <FormItem className="flex flex-col">
                        <FormLabel>Date & Time</FormLabel>
                        <Popover>
                            <PopoverTrigger asChild>
                            <FormControl>
                                <Button
                                variant={"outline"}
                                className={cn(
                                    "pl-3 text-left font-normal",
                                    !field.value && "text-muted-foreground"
                                )}
                                disabled={loading}
                                >
                                {field.value ? (
                                    format(field.value, "PPPp")
                                ) : (
                                    <span>Pick a date and time</span>
                                )}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                </Button>
                            </FormControl>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                                mode="single"
                                selected={field.value}
                                onSelect={field.onChange}
                                disabled={(date) => date < new Date(new Date().setHours(0,0,0,0)) }
                                initialFocus
                            />
                            <div className="p-3 border-t border-border">
                                <input 
                                    type="time"
                                    className="w-full bg-transparent border-input p-1 rounded-md"
                                    value={field.value ? format(field.value, "HH:mm") : ""}
                                    onChange={(e) => {
                                        const newTime = e.target.value;
                                        const oldDate = field.value || new Date();
                                        const [hours, minutes] = newTime.split(':');
                                        oldDate.setHours(parseInt(hours), parseInt(minutes));
                                        field.onChange(new Date(oldDate));
                                    }}
                                />
                            </div>
                            </PopoverContent>
                        </Popover>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                <FormField
                    control={form.control}
                    name="maxParticipants"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Number of Players</FormLabel>
                            <FormControl><Input type="number" {...field} disabled={loading}/></FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
            </div>
            
            <FormField
              control={form.control}
              name="skillLevel"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Skill Level</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value} disabled={loading}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select required skill level" />
                      </Trigge
                        r>
                    </FormControl>
                    <SelectContent>
                      {["All Levels", ...skillLevels].map((level) => (
                        <SelectItem key={level} value={level}>
                          {level}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="matchType"
              render={({ field }) => (
                <FormItem className="space-y-3">
                  <FormLabel>Match Type</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      className="flex flex-col space-y-1"
                      disabled={loading}
                    >
                      <FormItem className="flex items-center space-x-3 space-y-0">
                        <FormControl>
                          <RadioGroupItem value="Friendly" />
                        </FormControl>
                        <FormLabel className="font-normal">
                         Friendly - A casual game, no points required.
                        </FormLabel>
                      </FormItem>
                      <FormItem className="flex items-center space-x-3 space-y-0">
                        <FormControl>
                          <RadioGroupItem value="Competitive" />
                        </FormControl>
                        <FormLabel className="font-normal">
                          Competitive - Costs 250 MatchPoints to create.
                        </FormLabel>
                      </FormItem>
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div>
                <FormLabel>Required Skill Tags (Optional)</FormLabel>
                <FormDescription>Select tags to find players with specific skills.</FormDescription>
                <div className="flex flex-wrap gap-2 pt-2">
                    {(sportSkillTags[selectedSport] || sportSkillTags.Default).map(tag => (
                        <Button
                            type="button"
                            key={tag}
                            variant={(form.watch('requiredTags') || []).includes(tag) ? 'default' : 'secondary'}
                            onClick={() => handleTagToggle(tag)}
                            size="sm"
                        >
                            {tag}
                        </Button>
                    ))}
                </div>
            </div>

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description (Optional)</FormLabel>
                  <FormControl>
                    <Textarea placeholder="e.g., Casual weekend game, bring your own gear." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
                control={form.control}
                name="isPublic"
                render={({ field }) => (
                    <FormItem className="flex flex-row items-center space-x-3 space-y-0">
                    <FormControl>
                        <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        disabled={loading}
                        />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                        <FormLabel>
                           Public Match (visible to everyone)
                        </FormLabel>
                    </div>
                    </FormItem>
                )}
            />

            <div className="flex justify-end gap-2 pt-4">
                 <Button type="button" variant="ghost" onClick={() => router.back()} disabled={loading}>
                    Cancel
                </Button>
                <Button type="submit" disabled={loading}>
                    {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                    {form.getValues('matchType') === 'Competitive' ? 'Proceed to Confirmation' : 'Create Friendly Match'}
                </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
