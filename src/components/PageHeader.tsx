
"use client";

import { Button } from "@/components/ui/button";
import { Landmark, PlusCircle, Wallet } from "lucide-react";

type PageHeaderProps = {
  onAddClient: () => void;
  onAddPayment: () => void;
};

export function PageHeader({ onAddClient, onAddPayment }: PageHeaderProps) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-background px-4 md:px-6">
      <div className="flex items-center gap-3">
        <Landmark className="h-8 w-8 text-primary" />
        <h1 className="text-xl font-bold text-foreground sm:text-2xl">Billionaire</h1>
      </div>
      <div className="flex w-full items-center gap-4 md:ml-auto md:gap-2 lg:gap-4">
        <div className="ml-auto flex-1 sm:flex-initial">
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={onAddClient} size="sm">
              <PlusCircle className="h-4 w-4 sm:mr-2" />
              <span className="hidden sm:inline">Add Client</span>
            </Button>
            <Button onClick={onAddPayment} size="sm" className="bg-accent text-accent-foreground hover:bg-accent/90">
              <Wallet className="h-4 w-4 sm:mr-2" />
              <span className="hidden sm:inline">Record Payment</span>
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
