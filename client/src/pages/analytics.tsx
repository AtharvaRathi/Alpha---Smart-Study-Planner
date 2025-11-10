import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { BarChart3, Target, Clock, TrendingUp, CheckSquare } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { analyticsApi, tasksApi, pomodoroApi } from '../lib/api';
import { formatDuration } from '../lib/utils';

export const Analytics: React.FC = () => {
  const { data: analyticsData, isLoading } = useQuery({
    queryKey: ['analytics'],
    queryFn: async () => {
      const response = await analyticsApi.getOverview({ range: 7 });
      return response.data.data || {};
    },
  });

  const { data: tasksData } = useQuery({
    queryKey: ['analytics-tasks'],
    queryFn: async () => {
      const response = await tasksApi.getAll();
      return response.data.tasks || [];
    },
  });

  const { data: pomodoroStats } = useQuery({
    queryKey: ['analytics-pomodoro'],
    queryFn: async () => {
      const response = await pomodoroApi.getStats({});
      return response.data.data || {};
    },
  });

  const completedTasks = tasksData?.filter((t: any) => t.status === 'done').length || 0;
  const totalTasks = tasksData?.length || 0;
  const focusBySubject = analyticsData?.focusBySubject || [];
  const totalFocusMins = pomodoroStats?.totalFocusMins || 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
        <p className="text-muted-foreground">
          Track your study progress and insights
        </p>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <p className="text-muted-foreground">Loading analytics...</p>
        </div>
      ) : (
        <>
          {/* Stats Grid */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Focus Time</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatDuration(totalFocusMins)}</div>
                <p className="text-xs text-muted-foreground">
                  All time focus sessions
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Tasks Completed</CardTitle>
                <CheckSquare className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{completedTasks}</div>
                <p className="text-xs text-muted-foreground">
                  {totalTasks > 0 ? `of ${totalTasks} total tasks` : 'No tasks yet'}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0}%
                </div>
                <p className="text-xs text-muted-foreground">
                  Task completion percentage
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Subjects</CardTitle>
                <Target className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{focusBySubject.length}</div>
                <p className="text-xs text-muted-foreground">
                  Subjects with focus time
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Focus by Subject */}
          {focusBySubject.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Focus Time by Subject (Last 7 Days)
                </CardTitle>
                <CardDescription>
                  Breakdown of your study time by subject
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {focusBySubject.map((item: any, index: number) => (
                    <div key={index} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div
                            className="w-4 h-4 rounded-full"
                            style={{ backgroundColor: item.subjectColor || '#3B82F6' }}
                          />
                          <span className="font-medium">
                            {item.subjectName || 'Unassigned'}
                          </span>
                        </div>
                        <span className="text-sm font-bold">
                          {formatDuration(item.focusMins || 0)}
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="h-2 rounded-full"
                          style={{
                            width: `${totalFocusMins > 0 ? (item.focusMins / totalFocusMins) * 100 : 0}%`,
                            backgroundColor: item.subjectColor || '#3B82F6',
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {focusBySubject.length === 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Study Analytics
                </CardTitle>
                <CardDescription>
                  Your study statistics and insights
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-center h-64 text-muted-foreground">
                  No analytics data yet. Start studying to see your progress!
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
};

