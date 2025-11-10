import React, { useState, useMemo } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
// FullCalendar CSS is imported via main CSS or can be added to index.html
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../components/ui/dialog';
import { Calendar as CalendarIcon } from 'lucide-react';
import { tasksApi, subjectsApi } from '../lib/api';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import type { EventClickArg, DateSelectArg } from '@fullcalendar/core';

export const Calendar: React.FC = () => {
  const [selectedEvent, setSelectedEvent] = useState<any>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [newEventDialogOpen, setNewEventDialogOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const queryClient = useQueryClient();

  const { data: tasksData } = useQuery({
    queryKey: ['calendar-tasks'],
    queryFn: async () => {
      const response = await tasksApi.getAll();
      return response.data.tasks || [];
    },
  });

  const { data: subjectsData } = useQuery({
    queryKey: ['calendar-subjects'],
    queryFn: async () => {
      const response = await subjectsApi.getAll();
      return response.data.subjects || [];
    },
  });

  const updateTask = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      return await tasksApi.update(id, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['calendar-tasks'] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      toast.success('Task updated successfully!');
      setEditDialogOpen(false);
      setSelectedEvent(null);
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to update task');
    },
  });

  // Convert tasks to calendar events
  const events = useMemo(() => {
    if (!tasksData || !subjectsData) return [];
    
    return tasksData
      .filter((task: any) => task.dueDate)
      .map((task: any) => {
        const subject = subjectsData.find((s: any) => s._id === task.subjectId || s.id === task.subjectId);
        const color = subject?.color || '#3B82F6';
        
        return {
          id: task._id || task.id,
          title: task.title,
          start: task.dueDate,
          end: task.dueDate,
          backgroundColor: color,
          borderColor: color,
          extendedProps: {
            task,
            subject,
          },
        };
      });
  }, [tasksData, subjectsData]);

  const handleEventClick = (clickInfo: EventClickArg) => {
    const task = clickInfo.event.extendedProps.task;
    setSelectedEvent(task);
    setEditDialogOpen(true);
  };

  const handleDateSelect = (selectInfo: DateSelectArg) => {
    setSelectedDate(selectInfo.start);
    setNewEventDialogOpen(true);
  };

  const handleEventDrop = async (dropInfo: any) => {
    const task = dropInfo.event.extendedProps.task;
    const newDate = dropInfo.event.start;
    
    try {
      await updateTask.mutateAsync({
        id: task._id || task.id,
        data: { dueDate: newDate?.toISOString() },
      });
    } catch (error) {
      dropInfo.revert();
    }
  };


  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Calendar</h1>
        <p className="text-muted-foreground">
          View and manage your study tasks and sessions
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CalendarIcon className="h-5 w-5" />
            Study Calendar
          </CardTitle>
          <CardDescription>
            Click on a date to add a task, or click on an event to edit it
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="p-4">
            <FullCalendar
              plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
              initialView="dayGridMonth"
              headerToolbar={{
                left: 'prev,next today',
                center: 'title',
                right: 'dayGridMonth,timeGridWeek,timeGridDay',
              }}
              events={events}
              editable={true}
              droppable={true}
              selectable={true}
              selectMirror={true}
              eventClick={handleEventClick}
              select={handleDateSelect}
              eventDrop={handleEventDrop}
              height="auto"
            />
          </div>
        </CardContent>
      </Card>

      {/* Edit Task Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent>
          {selectedEvent && (
            <>
              <DialogHeader>
                <DialogTitle>Edit Task</DialogTitle>
                <DialogDescription>
                  Update task details
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label>Title</Label>
                  <Input value={selectedEvent.title} disabled />
                </div>
                <div className="grid gap-2">
                  <Label>Due Date</Label>
                  <Input
                    type="datetime-local"
                    value={selectedEvent.dueDate ? new Date(selectedEvent.dueDate).toISOString().slice(0, 16) : ''}
                    onChange={(e) => {
                      setSelectedEvent({
                        ...selectedEvent,
                        dueDate: e.target.value ? new Date(e.target.value).toISOString() : null,
                      });
                    }}
                  />
                </div>
                <div className="grid gap-2">
                  <Label>Status</Label>
                  <select
                    value={selectedEvent.status}
                    onChange={(e) => {
                      setSelectedEvent({
                        ...selectedEvent,
                        status: e.target.value,
                      });
                    }}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  >
                    <option value="todo">Todo</option>
                    <option value="in_progress">In Progress</option>
                    <option value="done">Done</option>
                  </select>
                </div>
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setEditDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => {
                    updateTask.mutate({
                      id: selectedEvent._id || selectedEvent.id,
                      data: {
                        dueDate: selectedEvent.dueDate,
                        status: selectedEvent.status,
                      },
                    });
                  }}
                >
                  Save Changes
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* New Task Dialog */}
      <Dialog open={newEventDialogOpen} onOpenChange={setNewEventDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Task</DialogTitle>
            <DialogDescription>
              Add a task for the selected date
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label>Title *</Label>
              <Input
                id="new-task-title"
                placeholder="Enter task title"
                required
              />
            </div>
            <div className="grid gap-2">
              <Label>Due Date & Time</Label>
              <Input
                type="datetime-local"
                defaultValue={selectedDate ? new Date(selectedDate).toISOString().slice(0, 16) : ''}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setNewEventDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                const titleInput = document.getElementById('new-task-title') as HTMLInputElement;
                const dateInput = document.querySelector('input[type="datetime-local"]') as HTMLInputElement;
                
                if (titleInput?.value) {
                  tasksApi.create({
                    title: titleInput.value,
                    dueDate: dateInput?.value ? new Date(dateInput.value).toISOString() : undefined,
                    status: 'todo',
                  }).then(() => {
                    queryClient.invalidateQueries({ queryKey: ['calendar-tasks'] });
                    toast.success('Task created!');
                    setNewEventDialogOpen(false);
                  });
                }
              }}
            >
              Create Task
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
