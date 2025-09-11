"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { Calendar as CalendarIcon, Loader2 } from "lucide-react";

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

const formSchema = z.object({
  sport: z.string({ required_error: "Please select a sport." }),
  venue: z.string().min(3, { message: "Venue name is required." }),
  date: z.date({
    required_error: "A date for the match is required.",
  }),
  time: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, { message: "Invalid time format. Use HH:MM." }),
  maxParticipants: z.coerce.number().int().min(2, { message: "Must have at least 2 participants." }),
  totalCost: z.coerce.number().min(0, { message: "Cost must be a positive number." }),
  bankDetails: z.string().min(10, { message: "Please provide payment details." }),
  scoringType: z.enum(["individual", "team"]).default("individual"),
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
      venue: "",
      time: "18:00",
      maxParticipants: 4,
      totalCost: 0,
      bankDetails: "",
      scoringType: "individual",
    },
  });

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

    const dateTime = new Date(values.date);
    const [hours, minutes] = values.time.split(':').map(Number);
    dateTime.setHours(hours, minutes);

    try {
        const matchData = {
            sport: values.sport,
            venue: values.venue,
            time: dateTime,
            maxParticipants: values.maxParticipants,
            totalCost: values.totalCost,
            bankDetails: values.bankDetails,
            scoringType: values.scoringType,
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
            </div>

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
                        Players will see this information after being accepted into the match.
                    </FormDescription>
                    <FormMessage />
                    </FormItem>
                )}
            />
            
            <FormField
              control={form.control}
              name="scoringType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Scoring Preference</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value} disabled={loading}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="individual">Individual</SelectItem>
                      <SelectItem value="team">Team-based</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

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
