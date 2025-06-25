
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
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useToast } from "@/hooks/use-toast";
import type { TransactionWithClient } from "@/lib/types";
import { cn, formatDate } from "@/lib/utils";
import { useEffect, useState } from "react";
import { CalendarIcon } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";

const alterDateSchema = z.object({
  dueDate: z.date({ required_error: "A due date is required." }),
});

type AlterDateFormValues = z.infer<typeof alterDateSchema>;

type AlterDateDialogProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onAlterDate: (details: { newDate: Date; recalculateInterest: boolean }) => void;
  transaction: TransactionWithClient | undefined;
};

export function AlterDateDialog({ isOpen, onOpenChange, onAlterDate, transaction }: AlterDateDialogProps) {
  const { toast } = useToast();
  const [recalculateInterest, setRecalculateInterest] = useState(true);
  const [isCalendarOpen, setCalendarOpen] = useState(false);
  
  const form = useForm<AlterDateFormValues>({
    resolver: zodResolver(alterDateSchema),
  });

  useEffect(() => {
    if (transaction) {
      form.setValue("dueDate", transaction.dueDate);
    }
    if (!isOpen) {
        form.reset();
        setRecalculateInterest(true);
    }
  }, [isOpen, transaction, form]);

  if (!transaction) return null;

  const onSubmit = (data: AlterDateFormValues) => {
    onAlterDate({ 
        newDate: data.dueDate, 
        recalculateInterest: transaction.interestType === 'rate' && recalculateInterest 
    });
    toast({
      title: "Date Altered",
      description: `The due date for ${transaction.clientName} has been successfully updated.`,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Alter Due Date for {transaction.clientName}</DialogTitle>
          <DialogDescription>
            Current Due Date: {formatDate(transaction.dueDate)}. Select a new date below.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
             <FormField
              control={form.control}
              name="dueDate"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>New Due Date</FormLabel>
                   <Popover open={isCalendarOpen} onOpenChange={setCalendarOpen}>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant={"outline"}
                          className={cn(
                            "w-full pl-3 text-left font-normal",
                            !field.value && "text-muted-foreground"
                          )}
                        >
                          {field.value ? (
                            formatDate(field.value)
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
                        onSelect={(date) => {
                          field.onChange(date);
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
            {transaction.interestType === 'rate' && (
              <div className="flex items-center space-x-2 pt-2">
                <Checkbox
                  id="recalculate-interest"
                  checked={recalculateInterest}
                  onCheckedChange={(checked) => setRecalculateInterest(Boolean(checked))}
                />
                <label
                  htmlFor="recalculate-interest"
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  Recalculate interest for the new period
                </label>
              </div>
            )}
            <DialogFooter>
              <Button type="submit">Save New Date</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
