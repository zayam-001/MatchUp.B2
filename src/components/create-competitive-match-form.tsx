
'use client';

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { sportsList, skillLevels, sportSkillTags } from '@/lib/onboarding-data';
import { Badge } from "./ui/badge";
import { Textarea } from "./ui/textarea";
import { RoleSelector } from "./role-selector";
import { Checkbox } from "./ui/checkbox";

const formSchema = z.object({
  sport: z.string({ required_error: "Please select a sport." }),
  skillLevel: z.string({ required_error: "Please select a skill level." }),
  requiredSkillTags: z.array(z.string()).optional(),
  requiredRoles: z.record(z.number()).default({}),
  description: z.string().optional(),
  isPublic: z.boolean().default(true),
});

type FormValues = z.infer<typeof formSchema>;

export function CreateCompetitiveMatchForm() {
  const router = useRouter();
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = React.useState(false);
  
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      sport: "Padel",
      skillLevel: "Intermediate",
      requiredRoles: { Player: 1 },
      isPublic: true,
    },
  });

  const selectedSport = form.watch("sport");
  const availableTags = sportSkillTags[selectedSport] || sportSkillTags.Default;

  function onSubmit(values: FormValues) {
    setLoading(true);
    if (!user) {
      toast({ variant: "destructive", title: "Not logged in", description: "You must be logged in to create a match." });
      setLoading(false);
      return;
    }

    const totalPlayers = Object.values(values.requiredRoles).reduce((acc, count) => acc + count, 0);

    const params = new URLSearchParams({
        sportName: values.sport,
        skillLevel: values.skillLevel,
        isPublic: String(values.isPublic),
        requiredRoles: JSON.stringify(values.requiredRoles),
        maxParticipants: String(totalPlayers + 1), // +1 for the creator
        matchType: "Competitive",
    });
    
    if (values.description) params.set('description', values.description);
    if (values.requiredSkillTags) params.set('requiredSkillTags', JSON.stringify(values.requiredSkillTags));

    // For competitive matches, we still need date/time/venue for the points confirmation page
    // This part of the flow needs to be reconciled with the 3-step process.
    // For now, let's add dummy data before moving to the points page.
    params.set('venue', 'TBD');
    params.set('location', 'TBD');
    params.set('dateTime', new Date().toISOString());

    router.push(`/create-match/confirm-points?${params.toString()}`);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="sport"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Select Sport</FormLabel>
              <Select onValueChange={field.onChange} value={field.value} disabled={loading}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a sport" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {sportsList.map((sport) => (
                    <SelectItem key={sport.name} value={sport.name}>
                       <div className="flex items-center gap-2">
                        <sport.icon className="h-4 w-4" />
                        {sport.name}
                      </div>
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
          name="requiredRoles"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Required Players</FormLabel>
                <RoleSelector 
                    sport={selectedSport}
                    roles={field.value}
                    onRolesChange={field.onChange}
                    disabled={loading}
                />
                 <FormDescription>
                    Total players to find: {Object.values(field.value).reduce((acc, count) => acc + count, 0)}. You are the creator.
                </FormDescription>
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
                <Select onValueChange={field.onChange} value={field.value} disabled={loading}>
                <FormControl>
                    <SelectTrigger>
                    <SelectValue placeholder="Select the desired skill level" />
                    </SelectTrigger>
                </FormControl>
                <SelectContent>
                    <SelectItem value="All Levels">All Levels</SelectItem>
                    {skillLevels.map(level => (
                        <SelectItem key={level} value={level}>{level}</SelectItem>
                    ))}
                </SelectContent>
                </Select>
                <FormMessage />
            </FormItem>
            )}
        />
        
        <FormField
            control={form.control}
            name="requiredSkillTags"
            render={({ field }) => (
                <FormItem>
                    <FormLabel>Required Skill Tags (Optional)</FormLabel>
                    <FormDescription>Select tags to find players with specific skills.</FormDescription>
                    <div className="flex flex-wrap gap-2">
                        {availableTags.map(tag => (
                            <Badge
                                key={tag}
                                variant={field.value?.includes(tag) ? "default" : "secondary"}
                                onClick={() => {
                                    const currentTags = field.value || [];
                                    const newTags = currentTags.includes(tag)
                                        ? currentTags.filter(t => t !== tag)
                                        : [...currentTags, tag];
                                    field.onChange(newTags);
                                }}
                                className="cursor-pointer"
                            >
                                {tag}
                            </Badge>
                        ))}
                    </div>
                    <FormMessage />
                </FormItem>
            )}
        />
        
        <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
                <FormItem>
                    <FormLabel>Description (Optional)</FormLabel>
                    <FormControl><Textarea placeholder="Any specific rules or details..." {...field} disabled={loading}/></FormControl>
                    <FormMessage/>
                </FormItem>
            )}
        />

        <FormField
          control={form.control}
          name="isPublic"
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
                <FormLabel>
                  Public Match
                </FormLabel>
                <FormDescription>
                  Make the match visible to everyone on the "Join Match" page.
                </FormDescription>
              </div>
            </FormItem>
          )}
        />

        <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => router.back()} disabled={loading}>Cancel</Button>
            <Button type="submit" disabled={loading}>
                {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Next: Confirm Points
            </Button>
        </div>
      </form>
    </Form>
  );
}
