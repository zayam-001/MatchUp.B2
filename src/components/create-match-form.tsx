"use client";

import * as React from "react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { Calendar as CalendarIcon, Loader2, Globe, Lock, Link as LinkIcon, ShieldCheck } from "lucide-react";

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
import { useToast } from "@/hooks/use-toast";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { CITIES, AREAS } from "@/lib/location-data";

// Define the schema with conditional validation for skill level
const formSchema = z.object({
  sport: z.string({ required_error: "Please select a sport." }),
  city: z.enum(CITIES, { required_error: "Please select a city." }),
  venue: z.string().min(2, { message: "Please select a venue." }),
  date: z.date({
    required_error: "A date for the match is required.",
  }),
  time: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, { message: "Invalid time format. Use HH:MM." }),
  duration: z.string({ required_error: "Please select a duration." }),
  maxParticipants: z.coerce.number().int().min(2, { message: "Must have at least 2 participants." }),
  matchType: z.enum(["public", "private"]).default("public"),
  skillLevel: z.enum(["Beginner", "Intermediate", "Advanced", "Pro", "National", "All Levels"]),
  pmsEnabled: z.boolean().default(false),
}).superRefine((data, ctx) => {
  if (data.matchType === 'public' && !data.skillLevel) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["skillLevel"],
      message: "Skill level is required for public matches.",
    });
  }
});


export function CreateMatchForm() {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const sports = ["Table Tennis", "Badminton", "Padel", "Pickleball", "Football", "Cricket", "Snooker"];


  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      sport: "",
      city: undefined,
      venue: "",
      time: "18:00",
      duration: "90",
      maxParticipants: 10,
      matchType: "public",
      skillLevel: "All Levels",
      pmsEnabled: false,
    },
  });

  const selectedCity = form.watch("city");
  const matchType = form.watch("matchType");
  const availableAreas = selectedCity ? AREAS[selectedCity] : [];

  React.useEffect(() => {
    form.resetField("venue", { defaultValue: "" });
  }, [selectedCity, form]);


  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    
    // In a real application, you would send this data to your backend
    console.log("New Match Data:", values);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));

    toast({
      title: "Match Details Submitted!",
      description: `Proceeding to find a venue for your ${values.sport} match.`,
    });
    
    setLoading(false);
    // In a real app, this would navigate to a venue selection page
    // For now, we go back to the dashboard
    router.push("/dashboard");
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <FormField
              control={form.control}
              name="matchType"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <FormLabel className="text-base flex items-center">
                      {field.value === 'public' ? <Globe className="mr-2 h-5 w-5 text-primary" /> : <Lock className="mr-2 h-5 w-5 text-muted-foreground" />}
                      {field.value === 'public' ? 'Public Match' : 'Private Match'}
                    </FormLabel>
                    <FormDescription>
                      {field.value === 'public' 
                        ? "Visible to everyone on MatchUp." 
                        : "Only people with the invite link can join."}
                    </FormDescription>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value === 'public'}
                      onCheckedChange={(checked) => field.onChange(checked ? 'public' : 'private')}
                      disabled={loading}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            
            <div className="space-y-6">
                <FormField
                  control={form.control}
                  name="sport"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Sport</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value} disabled={loading}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a sport" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {sports.map((sport) => (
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
                <div className="grid md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="city"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>City</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value} disabled={loading}>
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
                    <FormField
                      control={form.control}
                      name="venue"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Near-by Location</FormLabel>
                           <Select onValueChange={field.onChange} value={field.value || ''} disabled={loading || !selectedCity}>
                              <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder={!selectedCity ? "Select a city first" : "Select an area/zone"} />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {availableAreas.map((area) => (
                                  <SelectItem key={area} value={area}>{area}</SelectItem>
                                ))}
                              </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                    <FormField
                    control={form.control}
                    name="date"
                    render={({ field }) => (
                        <FormItem className="flex flex-col">
                        <FormLabel>Preferred Date</FormLabel>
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
                                    format(field.value, "PPP")
                                ) : (
                                    <span>Pick a date</span>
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
                                disabled={(date) =>
                                date < new Date(new Date().setHours(0,0,0,0))
                                }
                                initialFocus
                            />
                            </PopoverContent>
                        </Popover>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                    <FormField
                        control={form.control}
                        name="time"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Preferred Start Time</FormLabel>
                            <FormControl>
                                <Input type="time" {...field} disabled={loading}/>
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>

                 <div className="grid md:grid-cols-2 gap-6">
                     <FormField
                        control={form.control}
                        name="duration"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Duration</FormLabel>
                             <Select onValueChange={field.onChange} defaultValue={field.value} disabled={loading}>
                                <FormControl>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select match duration" />
                                    </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    <SelectItem value="60">60 minutes</SelectItem>
                                    <SelectItem value="90">90 minutes</SelectItem>
                                    <SelectItem value="120">120 minutes</SelectItem>
                                </SelectContent>
                            </Select>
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
                            <FormControl>
                                <Input type="number" placeholder="e.g., 4 for 2v2" {...field} disabled={loading}/>
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>

                {matchType === 'public' && (
                    <FormField
                        control={form.control}
                        name="skillLevel"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Required Skill Level</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value} disabled={loading}>
                                <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select a minimum skill level" />
                                </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    <SelectItem value="All Levels">All Levels</SelectItem>
                                    <SelectItem value="Beginner">Beginner</SelectItem>
                                    <SelectItem value="Intermediate">Intermediate</SelectItem>
                                    <SelectItem value="Advanced">Advanced</SelectItem>
                                    <SelectItem value="Pro">Pro</SelectItem>
                                    <SelectItem value="National">National</SelectItem>
                                </SelectContent>
                            </Select>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                )}

                {matchType === 'private' && (
                  <div className="p-4 bg-secondary rounded-lg border">
                    <div className="flex items-start gap-3">
                        <LinkIcon className="h-5 w-5 text-muted-foreground mt-1"/>
                        <div>
                            <h4 className="font-semibold">Invite via Shareable Link</h4>
                            <p className="text-sm text-muted-foreground">
                                After creating the match, you'll get a unique link to share with your friends. Only players with this link can join.
                            </p>
                        </div>
                    </div>
                  </div>
                )}
            </div>

             <FormField
                control={form.control}
                name="pmsEnabled"
                render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                    <FormControl>
                        <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        disabled={loading}
                        />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                        <Label className="flex items-center">
                            <ShieldCheck className="mr-2 h-4 w-4 text-primary"/>
                            Enable Protected Match Status (PMS)
                        </Label>
                        <FormDescription>
                            No-shows forfeit their fee, which gets paid out to attendees. A 2% service fee applies.
                        </FormDescription>
                    </div>
                    </FormItem>
                )}
            />
            
            <Button type="submit" className="w-full bg-accent hover:bg-accent/90" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Find a Venue & Continue
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
