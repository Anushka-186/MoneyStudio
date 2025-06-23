
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import type { TransactionWithClient } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";
import { useEffect } from "react";


const paymentSchema = z.object({
  amount: z.coerce.number().positive({ message: "Payment amount must be positive." }),
});

type PaymentFormValues = z.infer<typeof paymentSchema>;

type AddPaymentDialogProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onAddPayment: (amount: number) => void;
  transaction: TransactionWithClient | undefined;
};

export function AddPaymentDialog({ isOpen, onOpenChange, onAddPayment, transaction }: AddPaymentDialogProps) {
  const { toast } = useToast();
  const form = useForm<PaymentFormValues>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      amount: 0,
    },
  });

  useEffect(() => {
    if (!isOpen) {
      form.reset();
    }
  }, [isOpen, form]);

  if (!transaction) return null;

  const totalPaid = (transaction.payments || []).reduce((sum, p) => sum + p.amount, 0);
  const totalDue = transaction.principal + transaction.interest;
  const remainingBalance = totalDue - totalPaid;

  const onSubmit = (data: PaymentFormValues) => {
    if (data.amount > remainingBalance) {
        form.setError("amount", { type: "manual", message: `Payment cannot exceed remaining balance of ${formatCurrency(remainingBalance)}` });
        return;
    }
    onAddPayment(data.amount);
    toast({
      title: "Payment Added",
      description: `Payment of ${formatCurrency(data.amount)} has been successfully recorded.`,
    });
    form.reset();
    onOpenChange(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add Payment for {transaction.clientName}</DialogTitle>
          <DialogDescription>
            Remaining Balance: {formatCurrency(remainingBalance)}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
            <FormField
              control={form.control}
              name="amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Payment Amount</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="Enter amount" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="submit">Record Payment</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
