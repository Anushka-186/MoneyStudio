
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
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import type { Client, Transaction } from "@/lib/types";
import { cn, formatDate } from "@/lib/utils";
import { CalendarIcon, Check, ChevronsUpDown } from "lucide-react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useEffect, useState } from "react";
import { differenceInCalendarDays } from "date-fns";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";

const transactionSchema = z.object({
  clientId: z.string({ required_error: "Please select a client." }),
  principal: z.coerce.number().int({ message: "Principal must be a whole number." }).positive({ message: "Principal must be a positive number." }),
  dueDate: z.date({ required_error: "A due date is required." }),
  interestType: z.enum(['amount', 'rate']).default('amount'),
  interestAmount: z.coerce.number().int({ message: "Interest must be a whole number." }).min(0, { message: "Interest must be non-negative." }).optional(),
  interestRate: z.coerce.number().min(0).optional(),
}).superRefine((data, ctx) => {
    if (data.interestType === 'amount' && (data.interestAmount === undefined || data.interestAmount < 0)) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['interestAmount'],
            message: 'Interest amount is required and must be non-negative.',
        });
    }
    if (data.interestType === 'rate' && (data.interestRate === undefined || data.interestRate < 0)) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['interestRate'],
            message: 'Interest rate is required and must be non-negative.',
        });
    }
});


type TransactionFormValues = z.infer<typeof transactionSchema>;

type AddTransactionDialogProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onAddTransaction: (transaction: Omit<Transaction, "id" | "payments" | "creationDate">) => void;
  clients: Client[];
  preselectedClientId?: string | null;
  onAddNewClient: () => void;
};

export function AddTransactionDialog({
  isOpen,
  onOpenChange,
  onAddTransaction,
  clients,
  preselectedClientId,
  onAddNewClient,
}: AddTransactionDialogProps) {
  const [isClientPopoverOpen, setClientPopoverOpen] = useState(false);
  const [isCalendarOpen, setCalendarOpen] = useState(false);
  const form = useForm<TransactionFormValues>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      clientId: undefined,
      principal: undefined,
      dueDate: undefined,
      interestType: 'amount',
      interestAmount: undefined,
      interestRate: undefined,
    },
  });

  const interestType = form.watch("interestType");
  const dueDateValue = form.watch("dueDate");
  const [dueDateString, setDueDateString] = useState("");

  useEffect(() => {
    if (dueDateValue instanceof Date && !isNaN(dueDateValue)) {
      setDueDateString(formatDate(dueDateValue));
    } else {
      setDueDateString("");
    }
  }, [dueDateValue]);

  useEffect(() => {
    form.reset({
      clientId: preselectedClientId ?? undefined,
      principal: undefined,
      dueDate: undefined,
      interestType: 'amount',
      interestAmount: undefined,
      interestRate: undefined,
    });
    setDueDateString("");
  }, [isOpen, preselectedClientId, form]);


  const onSubmit = (data: TransactionFormValues) => {
    let interest = 0;
    if (data.interestType === 'amount' && data.interestAmount !== undefined) {
      interest = data.interestAmount;
    } else if (data.interestType === 'rate' && data.interestRate !== undefined && data.dueDate) {
      const startDate = new Date();
      const daysDiff = differenceInCalendarDays(data.dueDate, startDate);

      if (daysDiff > 0) {
        const annualRateAsDecimal = data.interestRate / 100;
        interest = data.principal * annualRateAsDecimal * (daysDiff / 365);
        interest = Math.ceil(interest);
      }
    }

    onAddTransaction({ 
        clientId: data.clientId,
        principal: data.principal,
        interest,
        dueDate: data.dueDate,
        status: 'pending',
        interestType: data.interestType,
        interestRate: data.interestRate
    });

    onOpenChange(false);
  };

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      setIsAddingClientFromTransaction(false);
    }
    onOpenChange(open);
  }
  
  const [isAddingClientFromTransaction, setIsAddingClientFromTransaction] = useState(false);

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent
        className="sm:max-w-[425px]"
        onPointerDownOutside={(e) => {
          if (e.target.closest('[cmdk-root]')) {
            e.preventDefault();
          }
        }}
      >
        <DialogHeader>
          <DialogTitle>New Loan Transaction</DialogTitle>
          <DialogDescription>
            Fill in the details for the new loan.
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
                          aria-expanded={isClientPopoverOpen}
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
                    <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0">
                      <Command>
                        <CommandInput placeholder="Search client..." />
                        <CommandList>
                          <CommandEmpty>
                             <div className="py-2 text-center text-sm">
                              No client found.
                              <Button
                                type="button"
                                variant="link"
                                className="mt-1 h-auto p-0"
                                onClick={() => {
                                  setClientPopoverOpen(false);
                                  onAddNewClient();
                                  setIsAddingClientFromTransaction(true);
                                }}
                              >
                                Add a new client?
                              </Button>
                            </div>
                          </CommandEmpty>
                          <CommandGroup>
                            {clients.map((client) => (
                              <CommandItem
                                value={client.name}
                                key={client.id}
                                onSelect={() => {
                                  form.setValue("clientId", client.id);
                                  setClientPopoverOpen(false);
                                }}
                                onClick={() => {
                                  form.setValue("clientId", client.id);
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
             <FormField
              control={form.control}
              name="principal"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Principal Amount</FormLabel>
                  <FormControl>
                    <Input
                      type="text"
                      inputMode="numeric"
                      placeholder="1000"
                      {...field}
                      onChange={(e) => {
                        const { value } = e.target;
                        if (/^\d*$/.test(value)) {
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

            <FormField
              control={form.control}
              name="interestType"
              render={({ field }) => (
                <FormItem className="space-y-2">
                  <FormLabel>Interest Type</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      className="flex gap-4"
                    >
                      <FormItem className="flex items-center space-x-2 space-y-0">
                        <FormControl>
                          <RadioGroupItem value="amount" />
                        </FormControl>
                        <FormLabel className="font-normal">Amount</FormLabel>
                      </FormItem>
                      <FormItem className="flex items-center space-x-2 space-y-0">
                        <FormControl>
                          <RadioGroupItem value="rate" />
                        </FormControl>
                        <FormLabel className="font-normal">Rate (%)</FormLabel>
                      </FormItem>
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            {interestType === 'amount' ? (
              <FormField
                control={form.control}
                name="interestAmount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Interest Amount</FormLabel>
                    <FormControl>
                      <Input
                        type="text"
                        inputMode="numeric"
                        placeholder="100"
                        {...field}
                        onChange={(e) => {
                          const { value } = e.target;
                          if (/^\d*$/.test(value)) {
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
            ) : (
              <FormField
                control={form.control}
                name="interestRate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Interest Rate (% per year)</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="10" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <FormField
              control={form.control}
              name="dueDate"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Due Date</FormLabel>
                   <Popover open={isCalendarOpen} onOpenChange={setCalendarOpen}>
                     <div className="relative">
                        <FormControl>
                          <Input
                            placeholder="Pick or type a date"
                            className="pr-8"
                            value={dueDateString}
                            onChange={(e) => setDueDateString(e.target.value)}
                            onBlur={(e) => {
                              const parsedDate = new Date(e.target.value);
                              form.setValue(
                                "dueDate",
                                !isNaN(parsedDate.getTime()) ? parsedDate : undefined,
                                { shouldValidate: true }
                              );
                            }}
                          />
                        </FormControl>
                        <PopoverTrigger asChild>
                          <Button
                            variant={"ghost"}
                            className="absolute right-1 top-1/2 h-7 w-7 -translate-y-1/2 p-0"
                            onClick={() => setCalendarOpen((prev) => !prev)}
                          >
                            <CalendarIcon className="h-4 w-4" />
                          </Button>
                        </PopoverTrigger>
                     </div>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={(date) => {
                          if (date) {
                             form.setValue("dueDate", date, { shouldValidate: true });
                          }
                          setCalendarOpen(false);
                        }}
                        disabled={(date) => date < new Date(new Date().setHours(0,0,0,0))}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="submit" className="bg-accent text-accent-foreground hover:bg-accent/90">Save Transaction</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
