
import { AppSidebar } from "@/components/app-sidebar";
import { Header } from "@/components/layout/header";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { BoardProvider } from "@/context/user-context";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export default async function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const token = (await cookies()).get("auth_token")?.value;

  if (!token) redirect("/login");

  return (
    <div className="h-screen w-screen overflow-hidden">
      <BoardProvider>
        <SidebarProvider className="h-full w-full">
          <AppSidebar />

          <div className="w-full min-w-0 h-full bg-dark1 flex flex-col overflow-hidden">
            <Header />

            <div className="w-full min-w-0 flex-1 overflow-hidden px-8">
              {children}
            </div>
          </div>
        </SidebarProvider>
      </BoardProvider>
    </div>
  );
}