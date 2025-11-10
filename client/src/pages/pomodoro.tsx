import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Timer } from 'lucide-react';
import { usePomodoroStore } from '../store/pomodoro';
import { Button } from '../components/ui/button';
import { Play, Pause, RotateCcw } from 'lucide-react';

export const Pomodoro: React.FC = () => {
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
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Pomodoro Timer</h1>
        <p className="text-muted-foreground">
          Focus on your studies with the Pomodoro technique
        </p>
      </div>

      <Card className="col-span-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Timer className="h-5 w-5" />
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
    </div>
  );
};


