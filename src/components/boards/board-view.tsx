"use client"

import { useState, useEffect, useRef } from "react";
import { useBoard } from "@/context/user-context";
import { Addcolumn } from "./add-column";
import { Column } from './column';
import { moveLineRequest } from "@/lib/api/line";
import { toast } from "sonner";
import { Line } from "@/lib/api/board";

export const Boardview = () => {
    const { selectedBoard, updateSelectedBoard, reloadSelectedBoard } = useBoard();
    const [lines, setLines] = useState<Line[]>([]);
    const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
    const scrollContainerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleWheel = (e: WheelEvent) => {
            const container = scrollContainerRef.current;
            if (!container) return;

            // Verificamos si el cursor está sobre el contenedor o si hay scroll horizontal
            const isOverContainer = container.contains(e.target as Node);
            if (isOverContainer) {
                const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
                if (delta !== 0) {
                    e.preventDefault();
                    container.scrollLeft += delta;
                }
            }
        };

        window.addEventListener("wheel", handleWheel, { passive: false });
        return () => {
            window.removeEventListener("wheel", handleWheel);
        };
    }, []);

    useEffect(() => {
        if (selectedBoard?.line) {
            const sortedLines = [...selectedBoard.line].sort(
                (a, b) => a.position - b.position
            );
            setLines(sortedLines);
        } else {
            setLines([]);
        }
    }, [selectedBoard?.line]);

    const handleDragStart = (e: React.DragEvent, index: number) => {
        setDraggedIndex(index);
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", index.toString());
    };

    const handleDragOver = (e: React.DragEvent, index: number) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
    };

    const handleDrop = async (e: React.DragEvent, targetIndex: number) => {
        e.preventDefault();
        if (draggedIndex === null || draggedIndex === targetIndex) {
            setDraggedIndex(null);
            return;
        }

        const sourceIndex = draggedIndex;
        const sourceLine = lines[sourceIndex];
        setDraggedIndex(null);

        const updatedLines = [...lines];
        const [removed] = updatedLines.splice(sourceIndex, 1);
        updatedLines.splice(targetIndex, 0, removed);
        
        const normalizedLines = updatedLines.map((col, idx) => ({
            ...col,
            position: idx,
        }));
        setLines(normalizedLines);

        if (selectedBoard) {
            updateSelectedBoard({
                ...selectedBoard,
                line: normalizedLines,
            });
        }

        try {
            await moveLineRequest(sourceLine.id, targetIndex);
        } catch (error) {
            toast.error("Error al mover la columna");
            reloadSelectedBoard();
        }
    };

    return (
        <div className="w-full min-w-0">   
            <div className="w-full flex justify-end py-5">
                <Addcolumn />
            </div>
            
            <div
                ref={scrollContainerRef}
                className="w-full min-w-0 overflow-x-auto custom-scrollbar mb-5"
                style={{
                    paddingBottom: "45px",
                }}>

                <div className="flex w-max gap-2">
                    {lines.map((line, index) => (
                        <Column
                            key={line.id}
                            column={line}
                            index={index}
                            onDragStart={handleDragStart}
                            onDragOver={handleDragOver}
                            onDrop={handleDrop}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
};
