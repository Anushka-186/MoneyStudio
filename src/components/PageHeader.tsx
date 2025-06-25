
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
        <h1 className="text-2xl font-bold text-foreground">Billionaire</h1>
      </div>
      <div className="flex w-full items-center gap-4 md:ml-auto md:gap-2 lg:gap-4">
        <div className="ml-auto flex-1 sm:flex-initial">
          <div className="flex items-center gap-4">
            <Button variant="outline" onClick={onAddClient}>
              <PlusCircle className="mr-2 h-4 w-4" /> Add Client
            </Button>
            <Button onClick={onAddPayment} className="bg-accent text-accent-foreground hover:bg-accent/90">
              <Wallet className="mr-2 h-4 w-4" /> Record Payment
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
