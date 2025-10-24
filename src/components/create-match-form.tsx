
"use client";

import * as React from "react";
import { useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { Calendar as CalendarIcon, Loader2, Plus, Minus, X } from "lucide-react";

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
import { CITIES, AREAS } from "@/lib/location-data";

const playerRoleSchema = z.object({
  name: z.string().min(1, "Role name is required"),
  count: z.number().min(1, "At least one player is needed for a role"),
});

const formSchema = z.object({
  sport: z.string({ required_error: "Please select a sport." }),
  city: z.enum(CITIES, { required_error: "Please select a city." }),
  playerRoles: z.array(playerRoleSchema).min(1, "At least one player role must be defined."),
  venue: z.string().optional(),
  court: z.string().optional(),
  dateTime: z.date({ required_error: "Please select a date and time." }),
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

export function CreateMatchForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      sport: "Padel",
      city: "Karachi",
      playerRoles: [{ name: "Player", count: 2 }],
      dateTime: new Date(),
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
    // Reset roles when sport changes
    remove(); // remove all existing roles
    if (selectedSport === 'Football' || selectedSport === 'Cricket' || selectedSport === 'Basketball') {
         append({ name: defaultRoles[0], count: 1 });
    } else {
        append({ name: "Player", count: 2 });
    }
  }, [selectedSport, append, remove]);


  const totalPlayers = fields.reduce((acc, role) => acc + role.count, 0);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    
    const params = new URLSearchParams();
    params.append("sport", values.sport);
    params.append("city", values.city);
    params.append("date", format(values.dateTime, "yyyy-MM-dd"));
    params.append("time", format(values.dateTime, "HH:mm"));
    params.append("maxParticipants", String(totalPlayers));
    params.append("matchType", values.isPrivate ? "private" : "public");

    // Hardcoded duration for now as it's not in the new form
    params.append("duration", "90"); 

    router.push(`/create-match/select-venue?${params.toString()}`);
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
                        <FormLabel>Venue</FormLabel>
                        <FormControl><Input placeholder="e.g., City Sports Complex" {...field} disabled={loading}/></FormControl>
                        <FormMessage />
                    </FormItem>
                )}/>
                 <FormField control={form.control} name="court" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Court/Field (Optional)</FormLabel>
                        <FormControl><Input placeholder="e.g., Court 1, Field A" {...field} disabled={loading}/></FormControl>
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
                                        format(field.value, "PPp")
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
                                <div className="p-3 border-t border-border">
                                    <Input 
                                        type="time" 
                                        value={format(field.value, "HH:mm")}
                                        onChange={(e) => {
                                            const [hours, minutes] = e.target.value.split(':');
                                            const newDate = new Date(field.value);
                                            newDate.setHours(parseInt(hours), parseInt(minutes));
                                            field.onChange(newDate);
                                        }}
                                    />
                                </div>
                                </PopoverContent>
                            </Popover>
                            <FormMessage />
                            </FormItem>
                        )}
                        />
                    <FormField control={form.control} name="venueCost" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Venue Cost (PKR)</FormLabel>
                            <FormControl><Input type="number" {...field} disabled={loading}/></FormControl>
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
                        Publish Match
                    </Button>
                </div>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
