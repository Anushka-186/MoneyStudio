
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
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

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

  const dueDateValue = form.watch("dueDate");
  const [dueDateString, setDueDateString] = useState("");

  useEffect(() => {
    if (isOpen && transaction) {
      const dueDate = transaction.dueDate instanceof Date ? transaction.dueDate : transaction.dueDate.toDate();
      form.setValue("dueDate", dueDate);
    }
    if (!isOpen) {
        form.reset();
        setRecalculateInterest(true);
    }
  }, [isOpen, transaction, form]);

  useEffect(() => {
    if (dueDateValue instanceof Date && !isNaN(dueDateValue)) {
      setDueDateString(formatDate(dueDateValue));
    } else {
      setDueDateString("");
    }
  }, [dueDateValue]);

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
  
  const transactionDueDate = transaction.dueDate instanceof Date ? transaction.dueDate : transaction.dueDate.toDate();


  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Alter Due Date for {transaction.clientName}</DialogTitle>
          <DialogDescription>
            Current Due Date: {formatDate(transactionDueDate)}. Select a new date below.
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
            
            <div className="flex items-center space-x-2 pt-2">
              <Switch
                id="recalculate-interest"
                checked={recalculateInterest}
                onCheckedChange={setRecalculateInterest}
                disabled={transaction.interestType !== 'rate'}
              />
              <Label 
                htmlFor="recalculate-interest"
                className={cn(transaction.interestType !== 'rate' && 'text-muted-foreground cursor-not-allowed')}
              >
                Recalculate interest for the new period
              </Label>
            </div>

            <DialogFooter>
              <Button type="submit">Save New Date</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
