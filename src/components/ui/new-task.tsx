import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "./button"
import { Field, FieldError, FieldGroup } from "./field"
import { Label } from "./label"
import { Input } from "./input"
import { Textarea } from "./textarea"
import z from 'zod'
import { useForm } from 'react-hook-form'
import { useState } from 'react'
import { toast } from 'sonner'
import { zodResolver } from '@hookform/resolvers/zod'
import { createTaskRequest } from "@/lib/api/task"
import { useBoard } from "@/context/user-context"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

import { Controller } from "react-hook-form"



const formSchema = z.object({
  title: z
    .string()
    .min(2, "Title must be at least 2 characters.")
    .max(100, "Title must be at most 100 characters."),

  description: z
    .string()
    .min(2, "Description must be at least 2 characters.")
    .max(100, "Description must be at most 100 characters."),
  
  status: z.enum(["PENDING", "IN_PROGRESS", "COMPLETED"]),
})



export const Newtask = ({lineId}: {lineId:number}) => {


const [openDialog, setOpenDialog] = useState<boolean>(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    mode: "onChange",
    defaultValues: {
      title: "",
      description: "",
      status: "PENDING",
    },
  });

  const { selectedBoard, reloadSelectedBoard, fetchBoards } = useBoard();
  
  const titleValue = form.watch("title");
  const descriptionValue = form.watch("description");
  

  async function onSubmit(data: z.infer<typeof formSchema>) { 

    try {
      await createTaskRequest({
      title: data.title,
      description: data.description,
      status: data.status,
      lineId,
    })

    fetchBoards();
    reloadSelectedBoard();
    form.reset();
    setOpenDialog(false);
    toast.success("Task has been created");
    } catch (error: any) {
      toast.error(error.message || "Error creating task");
    }
  }










  return <div>
    <Dialog open={openDialog} onOpenChange={(open) => {
      setOpenDialog(open);
      if (!open) {
        form.reset();
      }
    }}>
        
        <DialogTrigger asChild>
          <Button className='bg-dark3 w-full h-10 text-white-custom rounded-xl border-[1.25px] border-white/6 flex items-center justify-center' 
          variant="outline">+ Add Task</Button>
        </DialogTrigger>

        {/* <DialogContent className="sm:max-w-sm bg-dark2"> */}
        <DialogContent className="max-w-lg max-h-142.75 bg-dark2 p-6 rounded-[20px]">

          <DialogHeader className="">
            <DialogTitle className=" font-semibold text-xl text-white">New Task</DialogTitle>
            {/* <DialogDescription>
              Make changes to your profile here. Click save when you&apos;re
              done.
            </DialogDescription> */}
          </DialogHeader>
            
          <form onSubmit={form.handleSubmit(onSubmit)}>
          
            <FieldGroup className="">
              <Field>
                <Label htmlFor="title" className="text-white-custom text-xs">TITLE</Label>
                <Input 
                className="pl-4 text-white-custom " 
                id="title" 
                placeholder="Enter task title..." 
                {...form.register("title")}
                />

                {form.formState.errors.title?.message && (titleValue?.trim()?.length ?? 0) > 0 && (
                  <p className="text-red text-xs mt-1">
                    {form.formState.errors.title.message}
                  </p>
                )}

              </Field> 

              <Field>
                <Label htmlFor="description" className="text-white-custom text-xs">DESCRPTION</Label>
                <Textarea className="pl-4 h-30 resize-none overflow-y-auto text-white-custom rounded-xl border border-white/10 bg-transparent text-base focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-primary/44" 
                id="description" 
                placeholder="Add a drescription..." 
                {...form.register("description")}
                />
                
                {form.formState.errors.description?.message && (descriptionValue?.trim()?.length ?? 0) > 0 && (
                  <p className="text-red text-xs mt-1">
                    {form.formState.errors.description.message}
                  </p>
                )}
                
              </Field>




              <Field>
                <Label htmlFor="status" className="text-white-custom text-xs">STATUS</Label>
                {/* <Input className="text-white-custom " 
                id="status" 
                placeholder="" 
                {...form.register("status")}
                /> */}

                <Controller
                    name="status"
                    control={form.control}
                    render={({ field }) => (
                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
    
                      >
                        <SelectTrigger className="text-white-custom w-full h-12 rounded-xl border border-white/10 px-4 bg-transparent">
                          <SelectValue placeholder="Select status..." />
                        </SelectTrigger>

                        <SelectContent className="bg-dark2 text-white-custom">
                          <SelectItem value="PENDING">
                            Not Started
                          </SelectItem>

                          <SelectItem value="IN_PROGRESS">
                            In Progress
                          </SelectItem>

                          <SelectItem value="COMPLETED">
                            Completed
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />

                {form.formState.errors.status?.message && (
                  <p className="text-red text-xs mt-1">
                    {form.formState.errors.status.message}
                  </p>
                )}
              </Field>

            </FieldGroup>

            <DialogFooter>
              <DialogClose asChild>

                <Button 
                variant="outline" 
                className="flex-1 min-h-12 bg-dark3 text-white-custom text-base font-semibold border border-white/10"
                  onClick={() => {
                    form.reset();
                    setOpenDialog(false);
                  }}
                >Cancel</Button>

              </DialogClose>

              <Button 
              type="submit" 
              className="flex-1 min-h-12 bg-dark3 text-white-custom text-base font-semibold border border-white/10"
              >
              Create Task
              </Button>
            </DialogFooter>

          </form>
        </DialogContent>

    </Dialog>
  </div>
}
