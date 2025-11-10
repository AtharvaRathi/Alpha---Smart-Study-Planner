import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
  DialogTrigger,
} from '../components/ui/dialog';
import { useAuthStore } from '../store/auth';
import { usePomodoroStore } from '../store/pomodoro';
import { formatDuration, getInitials } from '../lib/utils';
import { Play, Pause, RotateCcw, Target, Clock, TrendingUp, Calendar } from 'lucide-react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { tasksApi, sessionsApi, streakApi, pomodoroApi } from '../lib/api';
import toast from 'react-hot-toast';

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const [taskDialogOpen, setTaskDialogOpen] = useState(false);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDescription, setTaskDescription] = useState('');
  const [taskPriority, setTaskPriority] = useState<'low' | 'medium' | 'high' | 'urgent'>('medium');
  const {
    isRunning,
    currentType,
    timeLeft,
    currentSession,
    start,
    pause,
    reset,
    settings,
  } = usePomodoroStore();

  // Fetch dashboard stats
  const { data: tasksData } = useQuery({
    queryKey: ['dashboard-tasks'],
    queryFn: async () => {
      const response = await tasksApi.getAll();
      return response.data.tasks || [];
    },
  });

  const { data: sessionsData } = useQuery({
    queryKey: ['dashboard-sessions'],
    queryFn: async () => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      const response = await sessionsApi.getRange(
        today.toISOString(),
        tomorrow.toISOString()
      );
      return response.data.data || [];
    },
  });

  const { data: streakData } = useQuery({
    queryKey: ['dashboard-streak'],
    queryFn: async () => {
      const response = await streakApi.getStreak();
      return response.data.data || { current: 0, longest: 0 };
    },
  });

  const { data: pomodoroStats } = useQuery({
    queryKey: ['dashboard-pomodoro'],
    queryFn: async () => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const response = await pomodoroApi.getStats({
        start: today.toISOString(),
        end: new Date().toISOString(),
      });
      return response.data.data || { totalFocusMins: 0 };
    },
  });

  // Calculate stats
  const completedTasks = tasksData?.filter((t: any) => t.status === 'done').length || 0;
  const totalTasks = tasksData?.length || 0;
  const todaySessions = sessionsData?.length || 0;
  const todayFocusMins = pomodoroStats?.totalFocusMins || 0;
  const currentStreak = streakData?.current || 0;

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) {
      toast.error('Title is required');
      return;
    }
    try {
      await tasksApi.create({
        title: taskTitle,
        description: taskDescription || undefined,
        priority: taskPriority,
        status: 'todo',
      });
      toast.success('Task created successfully!');
      setTaskDialogOpen(false);
      setTaskTitle('');
      setTaskDescription('');
      setTaskPriority('medium');
      // Invalidate queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['dashboard-tasks'] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Failed to create task');
    }
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getTimerColor = (): string => {
    if (currentType === 'break') return 'text-green-600';
    return 'text-blue-600';
  };

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Welcome back, {user?.name?.split(' ')[0]}!
          </h1>
          <p className="text-muted-foreground">
            Ready to crush your study goals today?
          </p>
        </div>
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground text-xl font-bold">
          {getInitials(user?.name || '')}
        </div>
      </div>

      {/* Pomodoro Timer Card */}
      <Card className="col-span-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Pomodoro Timer
          </CardTitle>
          <CardDescription>
            Session {currentSession} • {currentType === 'focus' ? 'Focus Time' : 'Break Time'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center space-y-6">
            <div className={`text-6xl font-mono font-bold ${getTimerColor()}`}>
              {formatTime(timeLeft)}
            </div>
            <div className="flex gap-2">
              <Button
                onClick={isRunning ? pause : start}
                size="lg"
                className="min-w-[100px]"
              >
                {isRunning ? (
                  <>
                    <Pause className="mr-2 h-4 w-4" />
                    Pause
                  </>
                ) : (
                  <>
                    <Play className="mr-2 h-4 w-4" />
                    Start
                  </>
                )}
              </Button>
              <Button onClick={reset} variant="outline" size="lg">
                <RotateCcw className="mr-2 h-4 w-4" />
                Reset
              </Button>
            </div>
            <div className="text-sm text-muted-foreground">
              Focus: {settings.focusMins}m • Short Break: {settings.shortBreakMins}m •
              Long Break: {settings.longBreakMins}m
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Focus</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatDuration(todayFocusMins)}</div>
            <p className="text-xs text-muted-foreground">
              {todayFocusMins > 0 ? 'Great progress!' : 'Start your first session'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tasks Completed</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completedTasks}</div>
            <p className="text-xs text-muted-foreground">
              {totalTasks > 0 ? `of ${totalTasks} total` : 'No tasks yet'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current Streak</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{currentStreak} {currentStreak === 1 ? 'day' : 'days'}</div>
            <p className="text-xs text-muted-foreground">
              {currentStreak > 0 ? 'Keep it up!' : 'Start your streak today!'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Sessions Today</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{todaySessions}</div>
            <p className="text-xs text-muted-foreground">
              {todaySessions > 0 ? 'Scheduled sessions' : 'No sessions today'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>
            Jump into your most common tasks
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-4">
            <Dialog open={taskDialogOpen} onOpenChange={setTaskDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" className="h-20 flex-col gap-2">
                  <Target className="h-6 w-6" />
                  Add Task
                </Button>
              </DialogTrigger>
              <DialogContent>
                <form onSubmit={handleCreateTask}>
                  <DialogHeader>
                    <DialogTitle>Create New Task</DialogTitle>
                    <DialogDescription>
                      Add a new task to your study planner
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid gap-2">
                      <Label htmlFor="task-title">Title *</Label>
                      <Input
                        id="task-title"
                        value={taskTitle}
                        onChange={(e) => setTaskTitle(e.target.value)}
                        placeholder="Enter task title"
                        required
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="task-description">Description</Label>
                      <Input
                        id="task-description"
                        value={taskDescription}
                        onChange={(e) => setTaskDescription(e.target.value)}
                        placeholder="Enter task description"
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="task-priority">Priority</Label>
                      <select
                        id="task-priority"
                        value={taskPriority}
                        onChange={(e) => setTaskPriority(e.target.value as any)}
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                      >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                        <option value="urgent">Urgent</option>
                      </select>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button type="button" variant="outline" onClick={() => setTaskDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit">Create Task</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
            <Button variant="outline" className="h-20 flex-col gap-2" onClick={() => navigate('/calendar')}>
              <Calendar className="h-6 w-6" />
              Schedule Session
            </Button>
            <Button variant="outline" className="h-20 flex-col gap-2" onClick={() => navigate('/calendar')}>
              <Clock className="h-6 w-6" />
              View Calendar
            </Button>
            <Button variant="outline" className="h-20 flex-col gap-2" onClick={() => navigate('/analytics')}>
              <TrendingUp className="h-6 w-6" />
              Check Analytics
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
