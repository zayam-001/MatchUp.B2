"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { Calendar as CalendarIcon, Loader2, MapPin } from "lucide-react";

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
import { Textarea } from "@/components/ui/textarea";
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
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/auth-provider";
import { createMatch } from "@/app/actions/ai-actions";
import { CITIES } from "@/lib/location-data";
import { skillLevels } from "@/lib/onboarding-data";
import { Switch } from "@/components/ui/switch";

const formSchema = z.object({
  sport: z.string({ required_error: "Please select a sport." }),
  city: z.string({ required_error: "Please select a city." }),
  venue: z.string().min(3, { message: "Venue name is required." }),
  address: z.string().min(5, { message: "Please provide a valid address." }),
  date: z.date({
    required_error: "A date for the match is required.",
  }),
  time: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, { message: "Invalid time format. Use HH:MM." }),
  duration: z.coerce.number().int().min(30, { message: "Duration must be at least 30 minutes." }),
  maxParticipants: z.coerce.number().int().min(2, { message: "Must have at least 2 participants." }),
  skillLevel: z.string({ required_error: "Please select a skill level."}),
  matchType: z.enum(["public", "private"]).default("public"),
  pmsEnabled: z.boolean().default(false),
  totalCost: z.coerce.number().min(0, { message: "Total cost cannot be negative." }).optional(),
  bankDetails: z.string().optional(),
}).refine(data => !data.pmsEnabled || (data.pmsEnabled && data.bankDetails && data.bankDetails.length > 10), {
    message: "Bank details are required for PMS-enabled matches.",
    path: ["bankDetails"],
});

type MatchFormData = z.infer<typeof formSchema>;

export function CreateMatchForm() {
  const router = useRouter();
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = React.useState(false);
  const sports = ["Padel", "Football", "Badminton", "Cricket", "Tennis", "Table Tennis", "Squash"];

  const form = useForm<MatchFormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      sport: "",
      city: "",
      venue: "",
      address: "",
      time: "18:00",
      duration: 90,
      maxParticipants: 4,
      skillLevel: "All Levels",
      matchType: "public",
      pmsEnabled: false,
      totalCost: 0,
      bankDetails: "",
    },
  });

  const handleGetLocation = () => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                async (position) => {
                    // This is a placeholder for a real reverse geocoding API
                    toast({ title: "Location Captured", description: "Your current location has been recorded." });
                    form.setValue("address", `Lat: ${position.coords.latitude.toFixed(4)}, Lon: ${position.coords.longitude.toFixed(4)}`, { shouldValidate: true });
                },
                () => {
                    toast({ variant: "destructive", title: "Permission Denied", description: "Unable to retrieve your location." });
                }
            );
        } else {
            toast({ variant: "destructive", title: "Geolocation not supported", description: "Your browser does not support geolocation." });
        }
    };

  async function onSubmit(values: MatchFormData) {
    if (!user) {
      toast({
        variant: "destructive",
        title: "Not Authenticated",
        description: "You must be logged in to create a match.",
      });
      return;
    }
    setLoading(true);
    
    try {
        const matchData = {
            ...values,
            date: values.date.toISOString(),
            status: 'upcoming' as const,
            isPublicAndUpcoming: values.matchType === 'public',
        };
      
      const { matchId } = await createMatch(matchData, user.uid);

      toast({
        title: "Match Created!",
        description: "Your match has been published and is open for requests.",
      });
      router.push(`/match/${matchId}`);
    } catch (error) {
        console.error("Failed to create match:", error);
        const errorMessage = error instanceof Error ? error.message : "An unexpected error occurred.";
        toast({
            variant: "destructive",
            title: "Error Creating Match",
            description: errorMessage,
        });
    } finally {
        setLoading(false);
    }
  }
  
  const pmsEnabled = form.watch('pmsEnabled');
  const totalCost = form.watch('totalCost') || 0;
  const maxParticipants = form.watch('maxParticipants') || 1;
  const costPerPlayer = maxParticipants > 0 ? (totalCost / maxParticipants).toFixed(2) : 0;


  return (
    <Card>
      <CardContent className="pt-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
             <div className="grid md:grid-cols-2 gap-6">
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
                 <FormField
                    control={form.control}
                    name="skillLevel"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Skill Level</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value} disabled={loading}>
                            <FormControl>
                            <SelectTrigger>
                                <SelectValue placeholder="Select a skill level" />
                            </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                <SelectItem value="All Levels">All Levels</SelectItem>
                                {skillLevels.map((level) => (
                                    <SelectItem key={level} value={level}>{level}</SelectItem>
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
                        <FormLabel>Venue / Court</FormLabel>
                        <FormControl>
                            <Input placeholder="e.g., Karachi Padel Club, Court 1" {...field} disabled={loading}/>
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
            </div>

             <div>
                <FormField
                    control={form.control}
                    name="address"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Address</FormLabel>
                        <div className="flex gap-2">
                             <FormControl>
                                <Input placeholder="Venue's full address" {...field} disabled={loading}/>
                            </FormControl>
                            <Button type="button" variant="outline" size="icon" onClick={handleGetLocation} disabled={loading}>
                                <MapPin className="h-4 w-4" />
                            </Button>
                        </div>
                        <FormMessage />
                        </FormItem>
                    )}
                />
            </div>

            <div className="grid md:grid-cols-3 gap-6">
                <FormField
                control={form.control}
                name="date"
                render={({ field }) => (
                    <FormItem className="flex flex-col">
                    <FormLabel>Date</FormLabel>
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
                        <FormLabel>Start Time</FormLabel>
                        <FormControl>
                            <Input type="time" {...field} disabled={loading}/>
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
                 <FormField
                    control={form.control}
                    name="duration"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Duration (mins)</FormLabel>
                        <FormControl>
                            <Input type="number" step="15" {...field} disabled={loading}/>
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
            </div>
             <div className="grid md:grid-cols-2 gap-6">
                 <FormField
                    control={form.control}
                    name="maxParticipants"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Number of Players</FormLabel>
                        <FormControl>
                            <Input type="number" placeholder="e.g., 4 for 2v2 Padel" {...field} disabled={loading}/>
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="matchType"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Match Type</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value} disabled={loading}>
                                <FormControl>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                <SelectItem value="public">Public</SelectItem>
                                <SelectItem value="private">Private</SelectItem>
                                </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )}
                />
            </div>
            <div className="grid md:grid-cols-2 gap-6 items-end">
                <FormField
                    control={form.control}
                    name="totalCost"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Total Match Cost (PKR)</FormLabel>
                        <FormControl>
                            <Input type="number" placeholder="e.g., 4000" {...field} disabled={loading}/>
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
                <div className="rounded-md border bg-muted p-3 text-sm h-10 flex items-center">
                    <span className="text-muted-foreground">Cost Per Player:</span>
                    <span className="font-semibold ml-2">PKR {costPerPlayer}</span>
                </div>
            </div>
             <FormField
                control={form.control}
                name="pmsEnabled"
                render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                        <div className="space-y-0.5">
                            <FormLabel className="text-base">Enable Protected Match</FormLabel>
                            <FormDescription>
                                Require a small fee to protect against no-shows. Bank details will be required.
                            </FormDescription>
                        </div>
                        <FormControl>
                            <Switch checked={field.value} onCheckedChange={field.onChange} disabled={loading} />
                        </FormControl>
                    </FormItem>
                )}
             />
            {pmsEnabled && (
                <FormField
                    control={form.control}
                    name="bankDetails"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Banking / Payment Details</FormLabel>
                        <FormControl>
                            <Textarea placeholder="Provide your IBAN, Easypaisa, or other details for players to pay you." {...field} disabled={loading}/>
                        </FormControl>
                        <FormDescription>
                            Players will see this information to pay the protection fee.
                        </FormDescription>
                        <FormMessage />
                        </FormItem>
                    )}
                />
            )}
            
            <Button type="submit" className="w-full" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Publish Match
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}