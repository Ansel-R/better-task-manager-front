
import { useState } from 'react';
import Image from 'next/image';
import { Newtask } from '../ui/new-task';
import { Line } from '@/lib/api/board';
import { TaskCard } from './task-card';
import type { DropTargetInfo } from './board-view';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '../ui/button';
import { Field, FieldError, FieldGroup } from '../ui/field';
import { Label } from '../ui/label';
import { Input } from '../ui/input';
import { Pencil, Trash2 } from 'lucide-react';
import { deleteLineRequest, updateLineRequest } from '@/lib/api/line';
import { useBoard } from '@/context/user-context';
import { toast } from 'sonner';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import z from 'zod';

const formSchema = z.object({
    title: z
        .string()
        .min(2, "Title must be at least 2 characters.")
        .max(20, "Title must be at most 20 characters."),
});

export const Column = ({
    column,
    index,
    onDragStart,
    onDragOver,
    onDrop,
    isDraggingTask,
    dropTarget,
    onTaskDragStart,
    onTaskDragOver,
    onTaskDrop,
    onTaskDragEnd,
}: {
    column: Line;
    index?: number;
    onDragStart?: (e: React.DragEvent, index: number) => void;
    onDragOver?: (e: React.DragEvent, index: number) => void;
    onDrop?: (e: React.DragEvent, index: number) => void;
    isDraggingTask?: boolean;
    dropTarget?: DropTargetInfo | null;
    onTaskDragStart?: (e: React.DragEvent, taskId: number, columnId: number, index: number) => void;
    onTaskDragOver?: (e: React.DragEvent, columnId: number, targetIndex: number) => void;
    onTaskDrop?: (e: React.DragEvent, columnId: number, targetIndex: number) => void;
    onTaskDragEnd?: () => void;
}) => {
    const { reloadSelectedBoard, fetchBoards } = useBoard();
    const [openEditDialog, setOpenEditDialog] = useState<boolean>(false);
    const [openDeleteDialog, setOpenDeleteDialog] = useState<boolean>(false);

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            title: column.name,
        },
    });

    const handleOpenEdit = () => {
        form.setValue("title", column.name);
        setOpenEditDialog(true);
    };

    const onUpdateSubmit = async (data: z.infer<typeof formSchema>) => {
        try {
            await updateLineRequest(column.id, {
                name: data.title,
                position: column.position,
            });
            toast.success("Column name updated");
            reloadSelectedBoard();
            setOpenEditDialog(false);
        } catch (error) {
            toast.error("Error updating column");
        }
    };

    const handleDeleteColumn = async () => {
        try {
            await deleteLineRequest(column.id);
            toast.success("Column deleted");
            reloadSelectedBoard();
            fetchBoards();
            setOpenDeleteDialog(false);
        } catch (error) {
            toast.error("Error deleting column");
        }
    };

    return (
        <div
            onDragOver={(e) => onDragOver?.(e, index ?? 0)}
            onDrop={(e) => onDrop?.(e, index ?? 0)}
            className="flex flex-col justify-between min-h-100 bg-dark2 rounded-[20px] border-[1.25px] border-white/6 w-70 min-w-70 max-w-70 shrink-0 p-4 transition-shadow"
        >
            <div className="flex items-center justify-between pb-4 gap-2 shrink-0">
                <div
                    draggable
                    onDragStart={(e) => onDragStart?.(e, index ?? 0)}
                    className="cursor-grab active:cursor-grabbing p-1 -m-1 rounded-md hover:bg-dark3 transition-colors shrink-0"
                    title="Arrastrar columna"
                >
                    <Image
                        src="/image/columnboards1.svg"
                        width={16}
                        height={16}
                        alt="drag column"
                        className="shrink-0 pointer-events-none select-none"
                    />
                </div>

                <p className="text-white-custom px-2 flex-1 min-w-0 text-center truncate" title={column.name}>
                    {column.name}
                </p>

                <p className="min-w-8 shrink-0 flex items-center justify-center text-primary px-2 py-1 rounded-lg bg-dark3">
                    {column.task?.length ?? 0}
                </p>

                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <button
                            type="button"
                            className="cursor-pointer p-1 -m-1 rounded-md hover:bg-dark3 transition-colors shrink-0 outline-none flex items-center justify-center"
                            title="Column options"
                        >
                            <Image
                                src="/image/columnboards2.svg"
                                width={16}
                                height={16}
                                alt="column options"
                                className="shrink-0"
                            />
                        </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                        align="end"
                        sideOffset={6}
                        className="w-44 bg-dark3 border border-white/10 text-white p-1 rounded-[10px] shadow-xl"
                    >
                        <DropdownMenuItem
                            onClick={handleOpenEdit}
                            className="cursor-pointer text-white-custom hover:text-white hover:bg-white/10 rounded-md px-2.5 py-1.5 text-sm font-medium flex items-center gap-2"
                        >
                            <Pencil className="size-4" />
                            <span>Edit Column</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            onClick={() => setOpenDeleteDialog(true)}
                            className="cursor-pointer text-red hover:text-red hover:bg-red/10 rounded-md px-2.5 py-1.5 text-sm font-medium flex items-center gap-2"
                        >
                            <Trash2 className="size-4 text-red" />
                            <span>Delete Column</span>
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>

                <Dialog open={openEditDialog} onOpenChange={setOpenEditDialog}>
                    <DialogContent className="max-w-lg max-h-142.75 bg-dark2 p-6 rounded-[20px]">
                        <DialogHeader>
                            <DialogTitle className="font-semibold text-xl text-white">
                                Edit Column Name
                            </DialogTitle>
                        </DialogHeader>

                        <form onSubmit={form.handleSubmit(onUpdateSubmit)}>
                            <FieldGroup>
                                <Field>
                                    <Label htmlFor={`edit-title-${column.id}`} className="text-white-custom text-xs">
                                        TITLE
                                    </Label>

                                    <Input
                                        id={`edit-title-${column.id}`}
                                        placeholder="Enter column title..."
                                        maxLength={20}
                                        className="pl-4 text-white-custom"
                                        {...form.register("title")}
                                    />

                                    <FieldError className="text-red" errors={[form.formState.errors.title]} />
                                </Field>
                            </FieldGroup>

                            <DialogFooter>
                                <DialogClose asChild>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        className="flex-1 min-h-12 bg-dark3 text-white-custom text-base font-semibold border border-white/10"
                                        onClick={() => setOpenEditDialog(false)}
                                    >
                                        Cancel
                                    </Button>
                                </DialogClose>

                                <Button
                                    type="submit"
                                    className="flex-1 min-h-12 bg-dark3 text-white-custom text-base font-semibold border border-white/10"
                                >
                                    Update Name
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
                
                <Dialog open={openDeleteDialog} onOpenChange={setOpenDeleteDialog}>
                    <DialogContent className="max-w-md bg-dark2 p-6 rounded-[20px]">
                        <DialogHeader>
                            <DialogTitle className="font-semibold text-xl text-white">
                                Delete Column
                            </DialogTitle>
                            <DialogDescription className="text-white-custom text-sm pt-2">
                                Are you sure you want to delete <span className="font-semibold text-white">"{column.name}"</span>? This will also remove all tasks inside it.
                            </DialogDescription>
                        </DialogHeader>

                        <DialogFooter className="mt-6 flex flex-row items-center justify-end gap-4">
                            <DialogClose asChild>
                                <Button
                                    type="button"
                                    variant="outline"
                                    className="h-9 w-24 bg-dark3 text-white-custom hover:text-white text-sm font-medium border border-white/10 rounded-[10px]"
                                    onClick={() => setOpenDeleteDialog(false)}
                                >
                                    Cancel
                                </Button>
                            </DialogClose>

                            <Button
                                type="button"
                                variant="outline"
                                onClick={handleDeleteColumn}
                                className="h-9 w-24 bg-transparent text-red hover:text-red hover:bg-red/10 text-sm font-medium border border-red/30 rounded-[10px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                            >
                                <Trash2 className="size-3.5 text-red" />
                                <span>Delete</span>
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>

            <div
                className="flex flex-col gap-3 flex-1"
                onDragOver={(e) => {
                    if (isDraggingTask) {
                        const taskCount = column.task?.length ?? 0;
                        onTaskDragOver?.(e, column.id, taskCount);
                    }
                }}
                onDrop={(e) => {
                    if (isDraggingTask) {
                        const taskCount = column.task?.length ?? 0;
                        onTaskDrop?.(e, column.id, taskCount);
                    }
                }}
            >
                {(() => {
                    const sortedTasks = [...(column.task ?? [])].sort(
                        (a, b) => (a.position ?? 0) - (b.position ?? 0)
                    );
                    const showIndicatorAt = (idx: number) =>
                        isDraggingTask &&
                        dropTarget?.columnId === column.id &&
                        dropTarget?.index === idx;

                    if (sortedTasks.length === 0) {
                        return (
                            <div className="w-full flex flex-col items-center justify-center min-h-48">
                                {showIndicatorAt(0) && (
                                    <div className="h-[2px] w-full bg-primary rounded-full shadow-[0_0_8px_var(--primary)] mb-3" />
                                )}
                                <p className="text-white-custom text-sm">
                                    No Task Yet
                                </p>
                            </div>
                        );
                    }

                    return (
                        <>
                            {sortedTasks.map((task, taskIdx) => (
                                <div key={task.id} className="flex flex-col gap-3">
                                    {showIndicatorAt(taskIdx) && (
                                        <div className="h-[2px] w-full bg-primary rounded-full shadow-[0_0_8px_var(--primary)]" />
                                    )}
                                    <TaskCard
                                        task={task}
                                        columnId={column.id}
                                        index={taskIdx}
                                        onTaskDragStart={onTaskDragStart}
                                        onTaskDragOver={onTaskDragOver}
                                        onTaskDrop={onTaskDrop}
                                        onTaskDragEnd={onTaskDragEnd}
                                    />
                                </div>
                            ))}
                            {showIndicatorAt(sortedTasks.length) && (
                                <div className="h-[2px] w-full bg-primary rounded-full shadow-[0_0_8px_var(--primary)]" />
                            )}
                        </>
                    );
                })()}
            </div>

            <div className="pt-4">
                <Newtask lineId={column.id} />
            </div>

        </div>
    );
};
