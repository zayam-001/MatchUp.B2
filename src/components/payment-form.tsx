
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader2, CreditCard } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const paymentSchema = z.object({
  cardholderName: z.string().min(3, "Name is required."),
  cardNumber: z.string().transform(val => val.replace(/\s/g, '')).pipe(z.string().length(16, "Invalid card number. Must be 16 digits.")),
  expiryDate: z.string().regex(/^(0[1-9]|1[0-2])\/?([0-9]{2})$/, "Invalid format. Use MM/YY.").transform(val => {
      const parts = val.split('/');
      if (parts.length === 1 && parts[0].length === 4) {
          return `${parts[0].slice(0, 2)}/${parts[0].slice(2)}`;
      }
      return val;
  }),
  cvc: z.string().regex(/^\d{3}$/, "Invalid CVC. Must be 3 digits."),
});

interface PaymentFormProps {
    paymentDetails: Record<string, string>;
}

export function PaymentForm({ paymentDetails }: PaymentFormProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const form = useForm<z.infer<typeof paymentSchema>>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      cardholderName: "",
      cardNumber: "",
      expiryDate: "",
      cvc: "",
    },
  });

  async function onSubmit(values: z.infer<typeof paymentSchema>) {
    setLoading(true);
    // Simulate payment processing is now removed for speed.
    setLoading(false);

    toast({
      title: "Payment Successful!",
      description: "Your match has been booked.",
    });
    
    const params = new URLSearchParams(paymentDetails);
    router.push(`/create-match/confirmation?${params.toString()}`);
  }

    const formatCardNumber = (value: string) => {
        const cleaned = value.replace(/\D/g, '');
        const formatted = cleaned.match(/.{1,4}/g)?.join(' ') || '';
        return formatted;
    };

    const formatExpiryDate = (value: string) => {
        const cleaned = value.replace(/\D/g, '');
        if (cleaned.length >= 3) {
            return `${cleaned.slice(0, 2)}/${cleaned.slice(2, 4)}`;
        }
        return cleaned;
    };


  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline flex items-center gap-2">
            <CreditCard className="h-6 w-6"/>
            Payment Details
        </CardTitle>
        <CardDescription>Enter your card details. This is a dummy form.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="cardholderName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Cardholder Name</FormLabel>
                  <FormControl>
                    <Input placeholder="John Doe" {...field} disabled={loading} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="cardNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Card Number</FormLabel>
                  <FormControl>
                    <Input 
                        placeholder="0000 0000 0000 0000" 
                        {...field} 
                        onChange={(e) => field.onChange(formatCardNumber(e.target.value))}
                        maxLength={19}
                        disabled={loading} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="expiryDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Expiry (MM/YY)</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="MM/YY" 
                        {...field} 
                        onChange={(e) => field.onChange(formatExpiryDate(e.target.value))}
                        maxLength={5}
                        disabled={loading} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="cvc"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>CVC</FormLabel>
                    <FormControl>
                      <Input placeholder="123" {...field} disabled={loading} maxLength={3} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <Button type="submit" className="w-full bg-accent hover:bg-accent/90" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Pay Now
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
