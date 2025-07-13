
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import type { Client, TransactionWithClient } from "@/lib/types";
import { formatCurrency, formatDate, cn } from "@/lib/utils";
import { useEffect, useMemo, useState } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Check, ChevronsUpDown } from "lucide-react";

const paymentSchema = z.object({
  clientId: z.string().min(1, { message: "Please select a client." }),
  transactionId: z.string().min(1, { message: "Please select a loan." }),
  amount: z.coerce.number().int({ message: "Payment must be a whole number." }).positive({ message: "Payment amount must be positive." }),
});

type PaymentFormValues = z.infer<typeof paymentSchema>;

type AddPaymentDialogProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onAddPayment: (payment: { transactionId: string; amount: number }) => void;
  clients: Client[];
  transactions: TransactionWithClient[];
  transaction?: TransactionWithClient;
};

export function AddPaymentDialog({ isOpen, onOpenChange, onAddPayment, clients, transactions, transaction }: AddPaymentDialogProps) {
  const { toast } = useToast();
  const [isClientPopoverOpen, setClientPopoverOpen] = useState(false);

  const form = useForm<PaymentFormValues>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      clientId: undefined,
      transactionId: undefined,
      amount: undefined,
    },
  });
  
  const selectedClientId = form.watch("clientId");

  const pendingTransactionsForClient = useMemo(() => {
    return transactions.filter(t => t.clientId === selectedClientId && t.status === 'pending');
  }, [selectedClientId, transactions]);
  
  const selectedTransactionId = form.watch("transactionId");
  const selectedTransactionDetails = useMemo(() => {
      return transactions.find(t => t.id === selectedTransactionId);
  }, [selectedTransactionId, transactions]);

  const remainingBalance = useMemo(() => {
    if (!selectedTransactionDetails) return 0;
    const totalPaid = (selectedTransactionDetails.payments || []).reduce((sum, p) => sum + p.amount, 0);
    const totalDue = selectedTransactionDetails.principal + selectedTransactionDetails.interest;
    return totalDue - totalPaid;
  }, [selectedTransactionDetails]);


  useEffect(() => {
    if (isOpen) {
      if (transaction) {
        form.setValue("clientId", transaction.clientId);
        form.setValue("transactionId", transaction.id);
        form.setValue("amount", 0);
      } else {
        form.reset();
      }
    } else {
      form.reset();
    }
  }, [isOpen, transaction, form]);


  const onSubmit = (data: PaymentFormValues) => {
    if (data.amount > remainingBalance) {
        form.setError("amount", { type: "manual", message: `Payment cannot exceed remaining balance of ${formatCurrency(remainingBalance)}` });
        return;
    }
    onAddPayment({ transactionId: data.transactionId, amount: data.amount });
    toast({
      title: "Payment Added",
      description: `Payment of ${formatCurrency(data.amount)} has been successfully recorded.`,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]" onPointerDownOutside={(e) => {
          const target = e.target as HTMLElement;
          if (target.closest('[cmdk-root]')) {
            e.preventDefault();
          }
      }}>
        <DialogHeader>
          <DialogTitle>Record a Payment</DialogTitle>
          <DialogDescription>
            Select a client and their loan to record a new payment.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
            <FormField
              control={form.control}
              name="clientId"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Client</FormLabel>
                   <Popover open={isClientPopoverOpen} onOpenChange={setClientPopoverOpen}>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant="outline"
                          role="combobox"
                          className={cn(
                            "w-full justify-between",
                            !field.value && "text-muted-foreground"
                          )}
                        >
                          {field.value
                            ? clients.find(
                                (client) => client.id === field.value
                              )?.name
                            : "Select a client"}
                          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                      <Command>
                        <CommandInput placeholder="Search client..." />
                        <CommandList>
                            <CommandEmpty>No client found.</CommandEmpty>
                            <CommandGroup>
                            {clients.map((client) => (
                                <CommandItem
                                value={client.name}
                                key={client.id}
                                onSelect={() => {
                                    form.setValue("clientId", client.id);
                                    form.setValue("transactionId", "");
                                    form.clearErrors("transactionId");
                                    setClientPopoverOpen(false);
                                }}
                                >
                                <Check
                                    className={cn(
                                    "mr-2 h-4 w-4",
                                    client.id === field.value
                                        ? "opacity-100"
                                        : "opacity-0"
                                    )}
                                />
                                {client.name}
                                </CommandItem>
                            ))}
                            </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />

            {selectedClientId && (
              <FormField
                control={form.control}
                name="transactionId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Loan to Pay</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a pending loan" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {pendingTransactionsForClient.length > 0 ? (
                           pendingTransactionsForClient.map(t => {
                             const balance = t.principal + t.interest - (t.payments || []).reduce((sum, p) => sum + p.amount, 0);
                             const dueDate = t.dueDate instanceof Date ? t.dueDate : t.dueDate.toDate();
                             return (
                               <SelectItem key={t.id} value={t.id}>
                                 Due: {formatDate(dueDate)} - Rem: {formatCurrency(balance)}
                               </SelectItem>
                             )
                           })
                        ) : (
                            <SelectItem value="no-loans" disabled>No pending loans for this client</SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            {selectedTransactionId && (
               <FormField
                control={form.control}
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Payment Amount</FormLabel>
                     <p className="text-sm text-muted-foreground">Remaining Balance: {formatCurrency(remainingBalance)}</p>
                    <FormControl>
                      <Input
                        type="text"
                        inputMode="numeric"
                        placeholder="Enter amount"
                        {...field}
                        onChange={(e) => {
                          const { value } = e.target;
                          if (/^\d*$/.test(value)) {
                            field.onChange(value);
                          }
                        }}
                        value={field.value ?? ''}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <DialogFooter>
              <Button type="submit" disabled={!selectedTransactionId}>Record Payment</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
