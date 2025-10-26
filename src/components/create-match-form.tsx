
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
import { cn } from "@/lib/utils";
import { CITIES } from "@/lib/location-data";

const playerRoleSchema = z.object({
  name: z.string().min(1, "Role name is required"),
  count: z.number().min(1, "At least one player is needed for a role"),
});

const formSchema = z.object({
  sport: z.string({ required_error: "Please select a sport." }),
  city: z.enum(CITIES, { required_error: "Please select a city." }),
  playerRoles: z.array(playerRoleSchema).min(1, "At least one player role must be defined."),
  venue: z.string().min(1, "Venue name is required."),
  address: z.string().min(1, "Venue address is required."),
  locationCaptured: z.boolean().default(false),
  court: z.string().optional(),
  date: z.date({ required_error: "Please select a date." }),
  time: z.string({ required_error: "Please select a time." }),
  duration: z.coerce.number().min(30, "Duration must be at least 30 minutes."),
  venueCost: z.coerce.number().min(0).default(0),
  isPrivate: z.boolean().default(false),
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

function TimePicker({ value, onChange, disabled }: { value: string, onChange: (value: string) => void, disabled?: boolean }) {
    const [hour, minute, period] = value.split(/[: ]/);

    const handleHourChange = (newHour: string) => {
        onChange(`${newHour}:${minute} ${period}`);
    };

    const handleMinuteChange = (newMinute: string) => {
        onChange(`${hour}:${newMinute} ${period}`);
    };

    const handlePeriodChange = (newPeriod: string) => {
        onChange(`${hour}:${minute} ${newPeriod}`);
    };

    return (
        <div className="flex items-center gap-2">
            <Select value={hour} onValueChange={handleHourChange} disabled={disabled}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                    {Array.from({ length: 12 }, (_, i) => (i + 1).toString().padStart(2, '0')).map(h => <SelectItem key={h} value={h}>{h}</SelectItem>)}
                </SelectContent>
            </Select>
            <span>:</span>
            <Select value={minute} onValueChange={handleMinuteChange} disabled={disabled}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                    {['00', '15', '30', '45'].map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                </SelectContent>
            </Select>
            <Select value={period} onValueChange={handlePeriodChange} disabled={disabled}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                    <SelectItem value="AM">AM</SelectItem>
                    <SelectItem value="PM">PM</SelectItem>
                </SelectContent>
            </Select>
        </div>
    );
}

export function CreateMatchForm() {
  const router = useRouter();
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      sport: "Padel",
      city: "Karachi",
      playerRoles: [{ name: "Player", count: 2 }],
      venue: "",
      address: "",
      locationCaptured: false,
      date: undefined,
      time: '06:00 PM',
      duration: 90,
      venueCost: 0,
      isPrivate: false,
    },
  });

  const { fields, append, remove, update } = useFieldArray({
    control: form.control,
    name: "playerRoles",
  });

  const selectedSport = form.watch("sport");

  React.useEffect(() => {
    const defaultRoles = sportsWithPositions[selectedSport] || ["Player"];
    remove(); 
    if (selectedSport === 'Football' || selectedSport === 'Cricket' || selectedSport === 'Basketball') {
         append({ name: defaultRoles[0], count: 1 });
    } else {
        append({ name: "Player", count: 2 });
    }
  }, [selectedSport, append, remove]);


  const totalPlayers = fields.reduce((acc, role) => acc + role.count, 0);

  const handleGetLocation = () => {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                const address = `Lat: ${latitude.toFixed(4)}, Lng: ${longitude.toFixed(4)}`;
                form.setValue("address", address);
                form.setValue("locationCaptured", true);
                toast({ title: "Location Captured", description: "Your current location has been recorded as the venue address." });
            },
            () => {
                toast({ variant: "destructive", title: "Permission Denied", description: "Unable to retrieve your location. Please enter the address manually." });
            }
        );
    };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    if (!user) {
      toast({ variant: "destructive", title: "Not logged in", description: "You must be logged in to create a match." });
      setLoading(false);
      return;
    }

    try {
      const matchCreationData = {
          sport: values.sport,
          city: values.city,
          venue: values.venue,
          address: values.address,
          date: format(values.date, "yyyy-MM-dd"),
          time: values.time,
          duration: values.duration,
          maxParticipants: totalPlayers,
          matchType: values.isPrivate ? 'private' : 'public',
          pricePerHour: values.venueCost,
          pmsEnabled: false, // Defaulting as it's not in the new form
          skillLevel: 'All Levels' as const // Defaulting
      };
      
      const { matchId } = await createMatch(matchCreationData, user.uid);
      
      const confirmationParams = new URLSearchParams();
      confirmationParams.set('matchType', values.isPrivate ? 'private' : 'public');
      confirmationParams.set('sport', values.sport);
      confirmationParams.set('matchId', matchId);

      router.push(`/create-match/confirmation?${confirmationParams.toString()}`);

    } catch (error) {
        console.error("Failed to create match:", error);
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

  return (
    <Card>
      <CardContent className="pt-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <div className="grid md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="sport"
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
                  name="city"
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
            
            <div>
              <FormLabel>Players</FormLabel>
              <div className="space-y-2 pt-2">
                {fields.map((field, index) => (
                  <div key={field.id} className="flex items-center justify-between p-3 rounded-lg border bg-secondary/30">
                    <span className="font-medium">{field.name}</span>
                    <div className="flex items-center gap-2">
                        <Button type="button" variant="outline" size="icon" className="h-7 w-7" onClick={() => update(index, { name: field.name, count: Math.max(1, field.count - 1) })}>
                            <Minus className="h-4 w-4"/>
                        </Button>
                        <span className="w-6 text-center font-bold">{field.count}</span>
                        <Button type="button" variant="outline" size="icon" className="h-7 w-7" onClick={() => update(index, { name: field.name, count: field.count + 1 })}>
                            <Plus className="h-4 w-4"/>
                        </Button>
                        <Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => remove(index)}>
                            <X className="h-4 w-4 text-destructive"/>
                        </Button>
                    </div>
                  </div>
                ))}
                {(selectedSport === 'Football' || selectedSport === 'Cricket' || selectedSport === 'Basketball') && (
                     <Select onValueChange={(value) => append({ name: value, count: 1 })}>
                        <SelectTrigger>
                            <SelectValue placeholder="Add another position..." />
                        </SelectTrigger>
                        <SelectContent>
                            {sportsWithPositions[selectedSport]
                                .filter(pos => !fields.some(f => f.name === pos))
                                .map(pos => <SelectItem key={pos} value={pos}>{pos}</SelectItem>)
                            }
                        </SelectContent>
                    </Select>
                )}
              </div>
              <p className="text-right text-sm font-medium text-muted-foreground mt-2">Total Players: {totalPlayers}</p>
            </div>


            <div className="space-y-6">
                <FormField control={form.control} name="venue" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Venue Name</FormLabel>
                        <FormControl><Input placeholder="e.g., City Sports Complex" {...field} disabled={loading}/></FormControl>
                        <FormMessage />
                    </FormItem>
                )}/>
                <FormField control={form.control} name="address" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Address</FormLabel>
                        <div className="flex gap-2">
                            <FormControl>
                                <Input
                                    placeholder="Click pin to capture or enter manually"
                                    {...field}
                                    disabled={loading || form.getValues("locationCaptured")}
                                    readOnly={form.getValues("locationCaptured")}
                                />
                            </FormControl>
                            <Button type="button" variant="outline" size="icon" onClick={handleGetLocation} disabled={loading || form.getValues("locationCaptured")}>
                                <MapPin className="h-4 w-4" />
                            </Button>
                        </div>
                        <FormMessage />
                    </FormItem>
                )}/>
                 <FormField control={form.control} name="court" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Court/Field (Optional)</FormLabel>
                        <FormControl><Input placeholder="e.g., Court 1, Field A" {...field} value={field.value ?? ''} disabled={loading}/></FormControl>
                        <FormMessage />
                    </FormItem>
                )}/>
                <div className="grid md:grid-cols-2 gap-6">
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
                                    disabled={(date) => date < new Date(new Date().setHours(0,0,0,0)) }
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
                            <FormItem className="flex flex-col">
                                <FormLabel>Time</FormLabel>
                                <TimePicker value={field.value} onChange={field.onChange} disabled={loading}/>
                                <FormMessage />
                            </FormItem>
                        )}
                        />
                    <FormField
                        control={form.control}
                        name="duration"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Duration</FormLabel>
                                <Select onValueChange={(value) => field.onChange(parseInt(value))} defaultValue={field.value.toString()} disabled={loading}>
                                    <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select duration" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        {[60, 90, 120, 150, 180].map(d => (
                                            <SelectItem key={d} value={d.toString()}>{d} minutes</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField control={form.control} name="venueCost" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Total Cost (PKR)</FormLabel>
                            <FormControl><Input type="number" {...field} disabled={loading}/></FormControl>
                            <FormDescription>The full cost for booking the venue.</FormDescription>
                            <FormMessage />
                        </FormItem>
                    )}/>
                </div>

                 <FormField
                    control={form.control}
                    name="isPrivate"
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
                                Make this a private match (invite only)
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
                        Create Match
                    </Button>
                </div>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
