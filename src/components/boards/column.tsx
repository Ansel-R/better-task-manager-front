
import Image from 'next/image';
import { Newtask } from '../ui/new-task';
import { Line } from '@/lib/api/board';

export const Column = ({ column }: { column: Line }) => {
    return (
        <div className="flex flex-col justify-between h-full bg-dark2 rounded-[20px] border-[1.25px] border-white/6 min-w-80 min-h-100 p-5">

            <div className="flex items-center justify-between pb-4">
                <Image
                    src="/image/columnboards1.svg"
                    width={16}
                    height={16}
                    alt="icon"
                />

                <p className="text-white-custom pl-2 min-w-48">
                    {column.name}
                </p>

                <p className="min-w-8 flex items-center justify-center text-primary px-2 py-1 rounded-lg bg-dark3">
                    {column.task?.length ?? 0}
                </p>

                <Image
                    src="/image/columnboards2.svg"
                    width={16}
                    height={16}
                    alt="icon"
                />
            </div>

            <div className="flex flex-col gap-3">
                {column.task?.length > 0 ? (
                    column.task.map((task) => (
                        <div
                            key={task.id}
                            className="flex flex-col p-3 text-white-custom border-[1.25px] border-white/5 rounded-[10px]"
                        >
                            <div className="flex self-center pb-4">
                                {task.title}
                            </div>

                            <p className="text-sm text-white/70">
                                {task.description}
                            </p>

                            <div className="flex self-end pt-4 text-sm">
                                {task.status === "IN_PROGRESS"
                                    ? "In Progress"
                                    : task.status === "COMPLETED"
                                    ? "Completed"
                                    : "Pending"}
                            </div>
                        </div>
                    ))
                ) : (
                    <p className="min-w-64 min-h-20 text-white-custom flex items-center justify-center">
                        No Task Yet
                    </p>
                )}
            </div>

            <div className="pt-4">
                <Newtask lineId={column.id} />
            </div>

        </div>
    );
};
