"use client"

import { useSidebar } from "../ui/sidebar"
import Image from 'next/image'

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ArrowUpDown, ChevronDown, ChevronUp, ChevronLeft, ChevronRight, Funnel, LogOut, Plus } from "lucide-react"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Board, getBoardRequest } from "@/lib/api/board"
import { Newboard } from "../ui/new-board"
import { useBoard } from "@/context/user-context"


export const Header = () => {
    const router = useRouter();
    const [error, setError] = useState<string | null>(null);

    const { selectedBoard, updateSelectedBoard, boards, currentUser } = useBoard();
    const { toggleSidebar, state } = useSidebar();
    const isCollapsed = state === "collapsed";

    const userInitial = currentUser?.name
        ? currentUser.name.trim().charAt(0).toUpperCase()
        : currentUser?.email
        ? currentUser.email.trim().charAt(0).toUpperCase()
        : "U";

    const formatCapitalizedName = (name: string) => {
        return name
            .split(" ")
            .filter(Boolean)
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
            .join(" ");
    };

    const userName = currentUser?.name ? formatCapitalizedName(currentUser.name) : "Sin nombre";
    const userEmail = currentUser?.email || "Sin email";

    
 

//   if (error) return <p>{error}</p>;


    const changeSelectedBoard = (board:Board) => {
        updateSelectedBoard(board)
    }



    const handleLogout = () => {
        document.cookie = "auth_token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT";
        router.push("/login");
    }

    return <div className="flex w-full items-center justify-between py-5 px-8 border-b border-white/6">
        <div className="flex items-center gap-4">
            <Button
                variant="outline"
                size="icon"
                onClick={toggleSidebar}
                className="bg-dark3 border-[1.25px] border-white/10 rounded-[10px] hover:bg-dark3/80 hover:text-white"
                title={isCollapsed ? "Expandir sidebar" : "Colapsar sidebar"}
            >
                {isCollapsed ? (
                    <ChevronRight className="size-4 text-white" />
                ) : (
                    <ChevronLeft className="size-4 text-white" />
                )}
                <span className="sr-only">Toggle Sidebar</span>
            </Button>
            <div>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button className="bg-dark3 text-white border-[1.25px] border-white/10 rounded-[10px] data-[state=open]:text-white" variant="outline">
                            <p className="">{selectedBoard?.name}</p>
                            <ChevronDown className="text-white-custom" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="bg-dark3 text-white">
                        {
                            boards?.map((board)=>{
                                return(<DropdownMenuItem 
                                className="hover:bg-white-custom/10 cursor-pointer" 
                                onClick={() => {changeSelectedBoard(board)}} 
                                key= {board.id}>
                                {board.name}
                                </DropdownMenuItem>)
                            })
                        }
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </div>

        <div className="flex items-center gap-3">
            <Newboard/>

            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button
                        variant="outline"
                        className="size-10 p-0 bg-dark3 border-[1.25px] border-white/10 rounded-[10px] hover:bg-dark3/80 hover:text-primary flex items-center justify-center font-bold text-base cursor-pointer"
                        title="Open profile"
                    >
                        <span className="text-primary uppercase select-none font-semibold">
                            {userInitial}
                        </span>
                        <span className="sr-only">Open profile</span>
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                    align="end"
                    sideOffset={8}
                    className="w-64 bg-dark2 border border-white/10 text-white p-2 rounded-xl shadow-2xl"
                >
                    <DropdownMenuGroup>
                        <DropdownMenuLabel className="font-normal px-2 py-2">
                            <div className="flex items-center gap-3">
                                <div className="size-10 rounded-lg bg-primary flex items-center justify-center text-dark1 font-bold text-base select-none shrink-0 uppercase">
                                    {userInitial}
                                </div>
                                <div className="flex flex-col space-y-1 min-w-0">
                                    <p className="text-sm font-medium leading-none text-white truncate">
                                        {userName}
                                    </p>
                                    <p className="text-xs leading-none text-white-custom truncate">
                                        {userEmail}
                                    </p>
                                </div>
                            </div>
                        </DropdownMenuLabel>
                    </DropdownMenuGroup>

                    <DropdownMenuSeparator className="bg-white/10 my-1" />

                    <DropdownMenuItem
                        onClick={handleLogout}
                        className="cursor-pointer text-red hover:text-red hover:bg-red/10 rounded-md px-2 py-1.5 text-sm font-medium flex items-center"
                    >
                        <LogOut className="size-4 mr-2 text-red" />
                        <span>Log out</span>
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    </div>
}