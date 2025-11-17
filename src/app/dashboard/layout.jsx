import { Toaster } from "@/components/ui/toaster";

export default function DashboardLayout({
  children,
}) {
  return (
    <>
      {children}
      <Toaster />
    </>
  );
}
