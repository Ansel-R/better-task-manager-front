import Image from "next/image";
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Column } from "@/components/boards/column";
import { Newtask } from "@/components/ui/new-task";
import { Addcolumn } from "@/components/boards/add-column";
import { Boardview } from "@/components/boards/board-view";


export default function Home() {
  return (
    <div className="w-full h-full min-w-0 bg-dark1 overflow-hidden">
      <main className="w-full h-full flex flex-col min-w-0 overflow-hidden">
        <Boardview />
      </main>
    </div>
  );
}