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
import { ArrowUpDown, ChevronDown, ChevronUp, ChevronLeft, ChevronRight, Funnel, Plus } from "lucide-react"
import { useEffect, useState } from "react"
import { Board, getBoardRequest } from "@/lib/api/board"
import { Newboard } from "../ui/new-board"
import { useBoard } from "@/context/user-context"


export const Header = () => {
    const [error, setError] = useState<string | null>(null);

    const { selectedBoard, updateSelectedBoard, boards} = useBoard();
    const { toggleSidebar, state } = useSidebar();
    const isCollapsed = state === "collapsed";

    
 

//   if (error) return <p>{error}</p>;


    const changeSelectedBoard = (board:Board) => {
        updateSelectedBoard(board)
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

        <div className="">
            <Newboard/>
        </div>
    </div>
}