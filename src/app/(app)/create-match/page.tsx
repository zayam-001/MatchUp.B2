
'use client';

import * as React from "react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { Calendar as CalendarIcon, Loader2 } from "lucide-react";
import { useAuth } from "@/context/auth-provider";
import { useToast } from "@/hooks/use-toast";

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
import { CITIES } from "@/lib/location-data";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";


const formSchema = z.object({
  sport: z.string({ required_error: "Please select a sport." }),
  city: z.enum(CITIES, { required_error: "Please select a city." }),
  date: z.date({ required_error: "A date is required." }),
  time: z.string().min(1, "A time is required."),
  duration: z.coerce.number().min(30, "Duration must be at least 30 minutes."),
  pmsEnabled: z.boolean().default(false),
  matchType: z.enum(['public', 'private']).default('public'),
});

const sportsList = ["Padel", "Cricket", "Football", "Tennis", "Badminton", "Snooker"];

export default function CreateMatchDetailsPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      sport: "Padel",
      city: "Karachi",
      date: new Date(),
      time: "18:00",
      duration: 90,
      pmsEnabled: false,
      matchType: 'public'
    },
  });
  
  function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    if (!user) {
      toast({ variant: "destructive", title: "Not logged in", description: "You must be logged in to create a match." });
      setLoading(false);
      return;
    }

    const params = new URLSearchParams({
        sport: values.sport,
        city: values.city,
        date: format(values.date, 'yyyy-MM-dd'),
        time: values.time,
        duration: String(values.duration),
        pmsEnabled: String(values.pmsEnabled),
        matchType: values.matchType,
    });
    
    router.push(`/create-match/select-venue?${params.toString()}`);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
            <h1 className="text-3xl font-bold font-headline">Create a Match (Step 1 of 3)</h1>
            <p className="text-muted-foreground">First, let's get the basic details for your game.</p>
        </div>
      </div>

       <Card>
        <CardHeader>
            <CardTitle>Match Details</CardTitle>
            <CardDescription>Select the sport, location, and time for your match.</CardDescription>
        </CardHeader>
        <CardContent>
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
                                {sportsList.map((sport) => (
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
                                <FormItem>
                                <FormLabel>Start Time</FormLabel>
                                <FormControl>
                                    <Input type="time" {...field} disabled={loading} />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>
                    
                    <FormField
                        control={form.control}
                        name="duration"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Duration (in minutes)</FormLabel>
                            <FormControl>
                                <Input type="number" step="30" {...field} disabled={loading} />
                            </FormControl>
                             <FormDescription>How long you plan to play.</FormDescription>
                            <FormMessage />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="pmsEnabled"
                        render={({ field }) => (
                            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                                <div className="space-y-0.5">
                                <FormLabel className="text-base">Enable Player Management Service (PMS)</FormLabel>
                                <FormDescription>
                                    This adds a 2% fee but enables advanced features like attendance tracking and automated reviews.
                                </FormDescription>
                                </div>
                                <FormControl>
                                <Switch
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                    disabled={loading}
                                />
                                </FormControl>
                            </FormItem>
                        )}
                    />

                    <div className="flex justify-end pt-4">
                        <Button type="submit" disabled={loading}>
                            {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                            Next: Select Venue
                        </Button>
                    </div>
                </form>
            </Form>
        </CardContent>
       </Card>
    </div>
  );
}
