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
    .min(2, "Title must be at least 2 characters.")
    .max(100, "Title must be at most 100 characters."),
  
  status: z.enum(["PENDING", "IN_PROGRESS", "COMPLETED"]),
})



export const Newtask = ({lineId}: {lineId:number}) => {


const [openDialog, setOpenDialog] = useState<boolean>(false);

  const form = useForm<z.infer<typeof formSchema>>({
  resolver: zodResolver(formSchema),
  defaultValues: {
    title: "",
    description: "",
    status: "PENDING",
  },
})

  const { selectedBoard, reloadSelectedBoard, fetchBoards } = useBoard();
  

  async function onSubmit(data: z.infer<typeof formSchema>) { 

    try {
      await createTaskRequest({
      title: data.title,
      description: data.description,
      status: data.status,
      lineId,
    })

    fetchBoards();
    
    reloadSelectedBoard()

    setOpenDialog(false) 

    } catch (error) {
      toast.error("Error creating task")
    }
  }










  return  <div>
    <Dialog>
        
        <DialogTrigger asChild>
          <Button className='bg-dark3 min-w-69 min-h-10 text-white-custom rounded-xl border-[1.25px] border-white/6 flex items-center justify-center' 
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

                <FieldError className="text-red" errors={[form.formState.errors.title]} />

              </Field> 

              <Field>
                <Label htmlFor="description" className="text-white-custom text-xs">DESCRPTION</Label>
                <Textarea className="pl-4 h-30 resize-none overflow-y-auto text-white-custom rounded-xl border border-white/10 bg-transparent text-base focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-primary/44" 
                id="description" 
                placeholder="Add a drescription..." 
                {...form.register("description")}
                />
                
                {/* <Textarea className="pl-4 text-white-custom resize-none h-12 rounded-xl w-full min-w-0 border border-white/10 bg-transparent text-base transition-colors outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-primary/44 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/30 dark:disabled:bg-input/80 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40" placeholder="Add a drescription..."/> */}
                <FieldError className="text-red" errors={[form.formState.errors.title]} />
                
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
                            Pending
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

                <FieldError className="text-red" errors={[form.formState.errors.title]} />
              </Field>

            </FieldGroup>

            <DialogFooter>
              <DialogClose asChild>

                <Button 
                variant="outline" 
                className="flex-1 min-h-12 bg-dark3 text-white-custom text-base font-semibold border border-white/10"
                  onClick={()=>{setOpenDialog(false)}}
                >Cancel</Button>

              </DialogClose>

              <Button 
              type="submit" 
              className="flex-1 min-h-12 bg-dark3 text-white-custom text-base font-semibold border border-white/10"
              onClick={() =>
                toast.success("Task has been created")
              }
              >
              Create Task
              </Button>
            </DialogFooter>

          </form>
        </DialogContent>

    </Dialog>
  </div>
}
