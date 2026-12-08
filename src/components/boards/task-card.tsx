'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { ChevronDown, Pencil, Trash2 } from 'lucide-react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import z from 'zod';
import { toast } from 'sonner';

import { Task } from '@/lib/api/board';
import { deleteTaskRequest, moveTaskRequest, updateTaskRequest, TaskStatus } from '@/lib/api/task';
import { useBoard } from '@/context/user-context';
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
import { Button } from '@/components/ui/button';
import { Field, FieldError, FieldGroup } from '@/components/ui/field';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

const editTaskSchema = z.object({
    title: z
        .string()
        .min(2, "Title must be at least 2 characters.")
        .max(100, "Title must be at most 100 characters."),
    description: z
        .string()
        .min(2, "Description must be at least 2 characters.")
        .max(100, "Description must be at most 100 characters."),
    status: z.enum(["PENDING", "IN_PROGRESS", "COMPLETED"]),
});

type EditTaskFormValues = z.infer<typeof editTaskSchema>;

export const TaskCard = ({
    task,
    columnId,
    index,
    onTaskDragStart,
    onTaskDragOver,
    onTaskDrop,
    onTaskDragEnd,
}: {
    task: Task;
    columnId?: number;
    index?: number;
    onTaskDragStart?: (e: React.DragEvent, taskId: number, columnId: number, index: number) => void;
    onTaskDragOver?: (e: React.DragEvent, columnId: number, targetIndex: number) => void;
    onTaskDrop?: (e: React.DragEvent, columnId: number, targetIndex: number) => void;
    onTaskDragEnd?: () => void;
}) => {
    const { selectedBoard, reloadSelectedBoard, fetchBoards } = useBoard();
    const [openDetailDialog, setOpenDetailDialog] = useState(false);
    const [openEditDialog, setOpenEditDialog] = useState(false);
    const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
    const [targetMoveColumn, setTargetMoveColumn] = useState<{ id: number; name: string } | null>(null);
    const [currentStatus, setCurrentStatus] = useState<TaskStatus>(task.status);

    useEffect(() => {
        setCurrentStatus(task.status);
    }, [task.status]);

    const formattedCreatedAt = task.createdAt
        ? new Date(task.createdAt).toLocaleDateString("es-ES", {
              day: "2-digit",
              month: "short",
              year: "numeric",
          })
        : "";

    const form = useForm<EditTaskFormValues>({
        resolver: zodResolver(editTaskSchema),
        defaultValues: {
            title: task.title,
            description: task.description,
            status: (task.status as TaskStatus) || "PENDING",
        },
    });

    const handleOpenEdit = () => {
        form.reset({
            title: task.title,
            description: task.description,
            status: (task.status as TaskStatus) || "PENDING",
        });
        setOpenEditDialog(true);
    };

    const onUpdateSubmit = async (data: EditTaskFormValues) => {
        try {
            await updateTaskRequest(task.id, {
                title: data.title,
                description: data.description,
                status: data.status,
            });
            toast.success("Task updated");
            reloadSelectedBoard();
            fetchBoards();
            setOpenEditDialog(false);
        } catch (error) {
            toast.error("Error updating task");
        }
    };

    const handleDeleteTask = async () => {
        try {
            await deleteTaskRequest(task.id);
            setOpenDeleteDialog(false);
            toast.success("Task deleted");
            reloadSelectedBoard();
            fetchBoards();
        } catch (error: any) {
            toast.error(error.message || "Error deleting task");
        }
    };

    const handleConfirmMoveTask = async () => {
        if (!targetMoveColumn) return;
        const targetCol = selectedBoard?.line?.find((l) => l.id === targetMoveColumn.id);
        const newPosition = targetCol?.task?.length ?? 0;

        try {
            await moveTaskRequest(task.id, newPosition, targetMoveColumn.id);
            setTargetMoveColumn(null);
            setOpenDetailDialog(false);
            toast.success(`Task moved to "${targetMoveColumn.name}"`);
            reloadSelectedBoard();
            fetchBoards();
        } catch (error: any) {
            toast.error(error.message || "Error moving task");
        }
    };

    const handleQuickStatusChange = async (newStatus: TaskStatus) => {
        if (newStatus === currentStatus) return;
        const previousStatus = currentStatus;
        setCurrentStatus(newStatus);
        try {
            const res = await updateTaskRequest(task.id, {
                title: task.title,
                description: task.description,
                status: newStatus,
            });
            if (res && res.success === false) {
                setCurrentStatus(previousStatus);
                toast.error(res.message || "Error updating status");
                return;
            }
            toast.success("Status updated");
            reloadSelectedBoard();
            fetchBoards();
        } catch (error: any) {
            setCurrentStatus(previousStatus);
            toast.error(error.message || "Error updating status");
        }
    };

    // Color del badge del status según la condición solicitada:
    // "pending" -> fondo color primary
    // "in progress" -> fondo amarillo
    // "completed" -> fondo verde
    const getStatusBadgeStyle = (status: string) => {
        switch (status) {
            case "PENDING":
                return "bg-[#71717A]/20 text-[#A1A1AA] border border-[#71717A]/40 font-medium";
            case "IN_PROGRESS":
                return "bg-[#EAB308]/20 text-[#FACC15] border border-[#EAB308]/40 font-medium";
            case "COMPLETED":
                return "bg-[#10B981]/20 text-[#34D399] border border-[#10B981]/40 font-medium";
            default:
                return "bg-[#71717A]/20 text-[#A1A1AA] border border-[#71717A]/40 font-medium";
        }
    };

    const getStatusLabel = (status: string) => {
        switch (status) {
            case "IN_PROGRESS":
                return "In Progress";
            case "COMPLETED":
                return "Completed";
            case "PENDING":
            default:
                return "Not Started";
        }
    };

    const getTargetIndexFromEvent = (e: React.DragEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const isTopHalf = e.clientY < rect.top + rect.height / 2;
        const baseIndex = index ?? 0;
        return isTopHalf ? baseIndex : baseIndex + 1;
    };

    return (
        <>
        <div
            draggable
            onDragStart={(e) => {
                if (columnId !== undefined && index !== undefined) {
                    onTaskDragStart?.(e, task.id, columnId, index);
                }
            }}
            onDragOver={(e) => {
                if (columnId !== undefined && index !== undefined) {
                    onTaskDragOver?.(e, columnId, getTargetIndexFromEvent(e));
                }
            }}
            onDrop={(e) => {
                if (columnId !== undefined && index !== undefined) {
                    onTaskDrop?.(e, columnId, getTargetIndexFromEvent(e));
                }
            }}
            onDragEnd={() => onTaskDragEnd?.()}
            onClick={() => setOpenDetailDialog(true)}
            className="flex flex-col p-3 text-white-custom border-[1.25px] border-white/5 rounded-[10px] bg-dark3/30 relative cursor-pointer hover:border-white/15 transition-colors"
        >
            {/* Header del Task: Título centrado horizontalmente manteniendo distancia superior, y botón a la derecha idéntico al de Column */}
            <div className="relative flex items-center justify-center pb-3 min-h-6">
                <p
                    className="font-medium text-white px-7 text-center truncate max-w-full"
                    title={task.title}
                >
                    {task.title}
                </p>

                <div
                    className="absolute right-0 top-1/2 -translate-y-1/2"
                    onClick={(e) => e.stopPropagation()}
                >
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <button
                                type="button"
                                className="cursor-pointer p-1 -m-1 rounded-md hover:bg-dark3 transition-colors shrink-0 outline-none flex items-center justify-center"
                                title="Task options"
                            >
                                <Image
                                    src="/image/columnboards2.svg"
                                    width={16}
                                    height={16}
                                    alt="task options"
                                    className="shrink-0"
                                />
                            </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                            align="end"
                            sideOffset={6}
                            className="w-44 bg-dark3 border border-white/10 text-white p-1 rounded-[10px] shadow-xl z-50"
                        >
                            <DropdownMenuItem
                                onClick={handleOpenEdit}
                                className="cursor-pointer text-white-custom hover:text-white hover:bg-white/10 rounded-md px-2.5 py-1.5 text-sm font-medium flex items-center gap-2"
                            >
                                <Pencil className="size-4" />
                                <span>Edit Task</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                onClick={() => setOpenDeleteDialog(true)}
                                className="cursor-pointer text-red hover:text-red hover:bg-red/10 rounded-md px-2.5 py-1.5 text-sm font-medium flex items-center gap-2"
                            >
                                <Trash2 className="size-4 text-red" />
                                <span>Delete Task</span>
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>

            {/* Fecha de creación y Status Badge */}
            <div className="flex items-center justify-between pt-2 gap-2">
                <span className="text-xs text-white/50">
                    {formattedCreatedAt}
                </span>
                <span className={`text-xs px-2.5 py-1 rounded-lg ${getStatusBadgeStyle(currentStatus)}`}>
                    {getStatusLabel(currentStatus)}
                </span>
            </div>
        </div>

            {/* Modal Detalle del Task */}
            <Dialog open={openDetailDialog} onOpenChange={setOpenDetailDialog}>
                <DialogContent
                    onClick={(e) => e.stopPropagation()}
                    className="max-w-lg bg-dark2 p-6 rounded-[20px] border border-white/10"
                >
                    <DialogHeader>
                        <div className="flex items-start justify-between gap-2 pr-8">
                            <DialogTitle className="font-semibold text-xl text-white break-words">
                                {task.title}
                            </DialogTitle>

                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        className="h-7 px-2.5 bg-dark3 text-white-custom hover:bg-dark3/80 hover:text-white data-[state=open]:bg-dark3 data-[state=open]:text-white border border-white/10 rounded-lg text-xs font-medium flex items-center gap-1 shrink-0 cursor-pointer"
                                    >
                                        <span>Mover a</span>
                                        <ChevronDown className="size-3.5" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent
                                    align="end"
                                    sideOffset={6}
                                    className="w-44 max-h-34 overflow-y-auto custom-scrollbar bg-dark3 border border-white/10 text-white p-1 rounded-[10px] shadow-xl z-50"
                                >
                                    {[...(selectedBoard?.line ?? [])]
                                        .sort((a, b) => a.position - b.position)
                                        .filter((col) => col.id !== columnId)
                                        .map((col) => (
                                            <DropdownMenuItem
                                                key={col.id}
                                                onClick={() =>
                                                    setTargetMoveColumn({ id: col.id, name: col.name })
                                                }
                                                className="cursor-pointer text-white-custom hover:text-white hover:bg-white/10 rounded-md px-2.5 py-1.5 text-sm font-medium truncate"
                                            >
                                                {col.name}
                                            </DropdownMenuItem>
                                        ))}
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                        <div className="flex items-center justify-between pt-2 gap-2">
                            <span className="text-xs text-white/50">
                                {formattedCreatedAt}
                            </span>
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <button
                                        type="button"
                                        className={`text-xs px-2.5 py-1 rounded-lg cursor-pointer outline-none transition-opacity hover:opacity-85 ${getStatusBadgeStyle(currentStatus)}`}
                                    >
                                        {getStatusLabel(currentStatus)}
                                    </button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent
                                    align="end"
                                    sideOffset={6}
                                    className="w-36 bg-dark3 border border-white/10 text-white p-1.5 rounded-[10px] shadow-xl z-50 flex flex-col gap-1"
                                >
                                    {(["PENDING", "IN_PROGRESS", "COMPLETED"] as TaskStatus[]).map((statusOption) => (
                                        <DropdownMenuItem
                                            key={statusOption}
                                            onClick={() => handleQuickStatusChange(statusOption)}
                                            className="cursor-pointer p-0 focus:bg-transparent"
                                        >
                                            <span className={`w-full text-center text-xs px-2.5 py-1 rounded-lg ${getStatusBadgeStyle(statusOption)}`}>
                                                {getStatusLabel(statusOption)}
                                            </span>
                                        </DropdownMenuItem>
                                    ))}
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </DialogHeader>

                    <div className="mt-4 pt-4 border-t border-white/10">
                        <p className="text-xs text-white-custom uppercase mb-2">
                            Description
                        </p>
                        <p className="text-sm text-white/85 whitespace-pre-wrap break-words max-h-72 overflow-y-auto custom-scrollbar">
                            {task.description}
                        </p>
                    </div>
                </DialogContent>
            </Dialog>

            {/* Modal Editar Task */}
            <Dialog open={openEditDialog} onOpenChange={setOpenEditDialog}>
                <DialogContent className="max-w-lg max-h-142.75 bg-dark2 p-6 rounded-[20px]">
                    <DialogHeader>
                        <DialogTitle className="font-semibold text-xl text-white">
                            Edit Task
                        </DialogTitle>
                    </DialogHeader>

                    <form onSubmit={form.handleSubmit(onUpdateSubmit)}>
                        <FieldGroup>
                            <Field>
                                <Label htmlFor={`edit-task-title-${task.id}`} className="text-white-custom text-xs">
                                    TITLE
                                </Label>
                                <Input
                                    id={`edit-task-title-${task.id}`}
                                    placeholder="Enter task title..."
                                    maxLength={100}
                                    className="pl-4 text-white-custom"
                                    {...form.register("title")}
                                />
                                <FieldError className="text-red" errors={[form.formState.errors.title]} />
                            </Field>

                            <Field>
                                <Label htmlFor={`edit-task-desc-${task.id}`} className="text-white-custom text-xs">
                                    DESCRIPTION
                                </Label>
                                <Textarea
                                    id={`edit-task-desc-${task.id}`}
                                    placeholder="Add a description..."
                                    className="pl-4 h-30 resize-none overflow-y-auto text-white-custom rounded-xl border border-white/10 bg-transparent text-base focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-primary/44"
                                    {...form.register("description")}
                                />
                                <FieldError className="text-red" errors={[form.formState.errors.description]} />
                            </Field>

                            <Field>
                                <Label htmlFor={`edit-task-status-${task.id}`} className="text-white-custom text-xs">
                                    STATUS
                                </Label>
                                <Controller
                                    name="status"
                                    control={form.control}
                                    render={({ field }) => (
                                        <Select value={field.value} onValueChange={field.onChange}>
                                            <SelectTrigger
                                                id={`edit-task-status-${task.id}`}
                                                className="text-white-custom w-full h-12 rounded-xl border border-white/10 px-4 bg-transparent"
                                            >
                                                <SelectValue placeholder="Select status..." />
                                            </SelectTrigger>
                                            <SelectContent className="bg-dark2 text-white-custom">
                                                <SelectItem value="PENDING">Not Started</SelectItem>
                                                <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                                                <SelectItem value="COMPLETED">Completed</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    )}
                                />
                                <FieldError className="text-red" errors={[form.formState.errors.status]} />
                            </Field>
                        </FieldGroup>

                        <DialogFooter className="mt-6 flex flex-row items-center gap-3">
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
                                Update Task
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Modal Borrar Task con confirmación */}
            <Dialog open={openDeleteDialog} onOpenChange={setOpenDeleteDialog}>
                <DialogContent className="max-w-md bg-dark2 p-6 rounded-[20px]">
                    <DialogHeader>
                        <DialogTitle className="font-semibold text-xl text-white">
                            Delete Task
                        </DialogTitle>
                        <DialogDescription className="text-white-custom text-sm pt-2">
                            Are you sure you want to delete <span className="font-semibold text-white">"{task.title}"</span>? This action cannot be undone.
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
                            onClick={handleDeleteTask}
                            className="h-9 w-24 bg-transparent text-red hover:text-red hover:bg-red/10 text-sm font-medium border border-red/30 rounded-[10px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                        >
                            <Trash2 className="size-3.5 text-red" />
                            <span>Delete</span>
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Modal Confirmación Mover Task */}
            <Dialog
                open={targetMoveColumn !== null}
                onOpenChange={(open) => {
                    if (!open) setTargetMoveColumn(null);
                }}
            >
                <DialogContent className="max-w-md bg-dark2 p-6 rounded-[20px]">
                    <DialogHeader>
                        <DialogTitle className="font-semibold text-xl text-white">
                            Move Task
                        </DialogTitle>
                        <DialogDescription className="text-white-custom text-sm pt-2">
                            Are you sure you want to move <span className="font-semibold text-white">"{task.title}"</span> to <span className="font-semibold text-white">"{targetMoveColumn?.name}"</span>?
                        </DialogDescription>
                    </DialogHeader>

                    <DialogFooter className="mt-6 flex flex-row items-center justify-end gap-4">
                        <DialogClose asChild>
                            <Button
                                type="button"
                                variant="outline"
                                className="h-9 w-24 bg-dark3 text-white-custom hover:text-white text-sm font-medium border border-white/10 rounded-[10px]"
                                onClick={() => setTargetMoveColumn(null)}
                            >
                                Cancel
                            </Button>
                        </DialogClose>

                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleConfirmMoveTask}
                            className="h-9 w-24 bg-dark3 text-primary hover:text-primary hover:bg-primary/10 text-sm font-medium border border-primary/30 rounded-[10px] flex items-center justify-center transition-colors cursor-pointer"
                        >
                            Move
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
};
