"use client"

import { useState, useEffect, useRef } from "react";
import { useBoard } from "@/context/user-context";
import { Addcolumn } from "./add-column";
import { Column } from './column';
import { moveLineRequest } from "@/lib/api/line";
import { moveTaskRequest } from "@/lib/api/task";
import { toast } from "sonner";
import { Line } from "@/lib/api/board";

export type DraggedTaskInfo = {
    taskId: number;
    sourceColumnId: number;
    sourceIndex: number;
};

export type DropTargetInfo = {
    columnId: number;
    index: number;
};

export const Boardview = () => {
    const { selectedBoard, updateSelectedBoard, reloadSelectedBoard } = useBoard();
    const [lines, setLines] = useState<Line[]>([]);
    const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
    const [draggedTask, setDraggedTask] = useState<DraggedTaskInfo | null>(null);
    const [dropTarget, setDropTarget] = useState<DropTargetInfo | null>(null);
    const scrollContainerRef = useRef<HTMLDivElement>(null);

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
        setDraggedTask(null);
        setDropTarget(null);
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
        if (draggedTask) {
            return;
        }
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

    const handleTaskDragStart = (
        e: React.DragEvent,
        taskId: number,
        sourceColumnId: number,
        sourceIndex: number
    ) => {
        e.stopPropagation();
        setDraggedIndex(null);
        setDraggedTask({ taskId, sourceColumnId, sourceIndex });
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", taskId.toString());
    };

    const handleTaskDragOver = (
        e: React.DragEvent,
        columnId: number,
        targetIndex: number
    ) => {
        if (!draggedTask) return;
        e.preventDefault();
        e.stopPropagation();
        e.dataTransfer.dropEffect = "move";

        if (
            dropTarget?.columnId !== columnId ||
            dropTarget?.index !== targetIndex
        ) {
            setDropTarget({ columnId, index: targetIndex });
        }
    };

    const handleTaskDragEnd = () => {
        setDraggedTask(null);
        setDropTarget(null);
    };

    const handleTaskDrop = async (
        e: React.DragEvent,
        targetColumnId: number,
        targetIndex: number
    ) => {
        e.preventDefault();
        e.stopPropagation();

        if (!draggedTask) {
            setDropTarget(null);
            return;
        }

        const { taskId, sourceColumnId, sourceIndex } = draggedTask;
        setDraggedTask(null);
        setDropTarget(null);

        const isSameColumn = sourceColumnId === targetColumnId;
        if (
            isSameColumn &&
            (sourceIndex === targetIndex || sourceIndex + 1 === targetIndex)
        ) {
            return;
        }

        const finalIndex =
            isSameColumn && sourceIndex < targetIndex
                ? targetIndex - 1
                : targetIndex;

        let movedTaskItem: Line["task"][number] | undefined;

        const updatedLines = lines.map((col) => {
            const tasks = [...(col.task ?? [])].sort(
                (a, b) => (a.position ?? 0) - (b.position ?? 0)
            );
            if (col.id === sourceColumnId) {
                const idx = tasks.findIndex((t) => t.id === taskId);
                if (idx !== -1) {
                    [movedTaskItem] = tasks.splice(idx, 1);
                }
            }
            return { ...col, task: tasks };
        });

        if (!movedTaskItem) return;

        const finalLines = updatedLines.map((col) => {
            if (col.id === targetColumnId) {
                const tasks = [...col.task];
                tasks.splice(finalIndex, 0, movedTaskItem!);
                return {
                    ...col,
                    task: tasks.map((t, idx) => ({ ...t, position: idx })),
                };
            }
            if (col.id === sourceColumnId) {
                return {
                    ...col,
                    task: col.task.map((t, idx) => ({ ...t, position: idx })),
                };
            }
            return col;
        });

        setLines(finalLines);

        if (selectedBoard) {
            updateSelectedBoard({
                ...selectedBoard,
                line: finalLines,
            });
        }

        try {
            await moveTaskRequest(taskId, finalIndex, targetColumnId);
        } catch (error) {
            toast.error("Error moving task");
            reloadSelectedBoard();
        }
    };

    return (
        <div className="w-full h-full min-w-0 flex flex-col overflow-hidden pb-2">   
            <div className="w-full flex justify-end py-5 shrink-0">
                <Addcolumn />
            </div>
            
            <div
                ref={scrollContainerRef}
                className="w-full min-w-0 flex-1 overflow-x-auto overflow-y-auto custom-scrollbar pb-2"
            >
                <div className="flex w-max min-h-full gap-3 items-start pb-4">
                    {lines.map((line, index) => (
                        <Column
                            key={line.id}
                            column={line}
                            index={index}
                            onDragStart={handleDragStart}
                            onDragOver={handleDragOver}
                            onDrop={handleDrop}
                            isDraggingTask={draggedTask !== null}
                            dropTarget={dropTarget}
                            onTaskDragStart={handleTaskDragStart}
                            onTaskDragOver={handleTaskDragOver}
                            onTaskDrop={handleTaskDrop}
                            onTaskDragEnd={handleTaskDragEnd}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
};
