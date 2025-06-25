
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

const adjustmentSchema = z.object({
  amount: z.coerce.number().int({ message: "Adjustment must be a whole number." }).refine(val => val !== 0, { message: "Adjustment amount cannot be zero." }),
});

type AdjustmentFormValues = z.infer<typeof adjustmentSchema>;

type AdjustLoanDialogProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onAdjustLoan: (amount: number) => void;
  transaction: TransactionWithClient | undefined;
};

export function AdjustLoanDialog({ isOpen, onOpenChange, onAdjustLoan, transaction }: AdjustLoanDialogProps) {
  const { toast } = useToast();
  const form = useForm<AdjustmentFormValues>({
    resolver: zodResolver(adjustmentSchema),
    defaultValues: {
      amount: 0,
    },
  });

  useEffect(() => {
    if (!isOpen) {
      form.reset({ amount: 0 });
    }
  }, [isOpen, form]);

  if (!transaction) return null;

  const onSubmit = (data: AdjustmentFormValues) => {
    if (transaction.principal + data.amount < 0) {
        form.setError("amount", { type: "manual", message: `Adjustment cannot make principal negative.` });
        return;
    }
    onAdjustLoan(data.amount);
    toast({
      title: "Loan Adjusted",
      description: `The principal has been adjusted by ${formatCurrency(data.amount)}.`,
    });
    form.reset({ amount: 0 });
    onOpenChange(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Adjust Loan for {transaction.clientName}</DialogTitle>
          <DialogDescription>
            Current Principal: {formatCurrency(transaction.principal)}. Enter an amount to add to (positive) or subtract from (negative) the principal.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
            <FormField
              control={form.control}
              name="amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Adjustment Amount</FormLabel>
                  <FormControl>
                    <Input
                      type="text"
                      inputMode="numeric"
                      placeholder="e.g. -50 or 100"
                      {...field}
                      onChange={(e) => {
                        const { value } = e.target;
                        if (/^-?\d*$/.test(value)) {
                            field.onChange(value);
                        }
                      }}
                      value={field.value ?? ""}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="submit">Adjust Principal</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

    