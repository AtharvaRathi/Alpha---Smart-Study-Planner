import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import toast from 'react-hot-toast';

interface PomodoroSettings {
  focusMins: number;
  shortBreakMins: number;
  longBreakMins: number;
  longBreakEvery: number;
}

interface PomodoroState {
  isRunning: boolean;
  currentType: 'focus' | 'break';
  timeLeft: number;
  currentSession: number;
  settings: PomodoroSettings;
  start: () => void;
  pause: () => void;
  reset: () => void;
  skip: () => void;
  updateSettings: (settings: Partial<PomodoroSettings>) => void;
  tick: () => void;
  nextSession: () => void;
  completeSession: () => void;
  logSession: () => void;
}

export const usePomodoroStore = create<PomodoroState>()(
  persist(
    (set, get) => ({
      isRunning: false,
      currentType: 'focus',
      timeLeft: 25 * 60, // 25 minutes in seconds
      currentSession: 1,
      settings: {
        focusMins: 25,
        shortBreakMins: 5,
        longBreakMins: 15,
        longBreakEvery: 4,
      },

      start: () => {
        set({ isRunning: true });
      },

      pause: () => {
        set({ isRunning: false });
      },

      reset: () => {
        const { settings } = get();
        set({
          isRunning: false,
          currentType: 'focus',
          timeLeft: settings.focusMins * 60,
          currentSession: 1,
        });
      },

      skip: () => {
        get().nextSession();
      },

      updateSettings: (newSettings) => {
        const { settings } = get();
        const updatedSettings = { ...settings, ...newSettings };
        set({ settings: updatedSettings });

        // Update current time if not running
        if (!get().isRunning) {
          const { currentType } = get();
          const timeLeft = currentType === 'focus'
            ? updatedSettings.focusMins * 60
            : currentType === 'break' && get().currentSession % updatedSettings.longBreakEvery === 0
            ? updatedSettings.longBreakMins * 60
            : updatedSettings.shortBreakMins * 60;
          set({ timeLeft });
        }
      },

      tick: () => {
        const { timeLeft, isRunning } = get();
        if (!isRunning || timeLeft <= 0) return;

        const newTimeLeft = timeLeft - 1;
        set({ timeLeft: newTimeLeft });

        if (newTimeLeft === 0) {
          get().completeSession();
        }
      },

      nextSession: () => {
        const { currentSession, settings } = get();
        const nextSession = currentSession + 1;
        const isLongBreak = nextSession % settings.longBreakEvery === 0;

        set({
          currentType: 'break',
          timeLeft: isLongBreak ? settings.longBreakMins * 60 : settings.shortBreakMins * 60,
          currentSession: nextSession,
          isRunning: false,
        });

        toast.success(isLongBreak ? 'Time for a long break!' : 'Time for a short break!');
      },

      completeSession: () => {
        const { currentType, currentSession, settings } = get();

        if (currentType === 'focus') {
          // Log focus session
          get().logSession();

          // Move to break
          const isLongBreak = currentSession % settings.longBreakEvery === 0;
          set({
            currentType: 'break',
            timeLeft: isLongBreak ? settings.longBreakMins * 60 : settings.shortBreakMins * 60,
            isRunning: false,
          });

          toast.success(
            `Focus session ${currentSession} completed! ${
              isLongBreak ? 'Time for a long break!' : 'Time for a short break!'
            }`
          );
        } else {
          // Break completed, start next focus session
          set({
            currentType: 'focus',
            timeLeft: settings.focusMins * 60,
            isRunning: false,
          });

          toast.success('Break completed! Ready for another focus session?');
        }
      },

      logSession: () => {
        // This would typically call an API to log the session
        // For now, we'll just store in local state or send to API
        const { currentType, currentSession, settings } = get();
        const duration = currentType === 'focus' ? settings.focusMins : 0;

        // TODO: Send to API
        console.log('Logging session:', {
          type: currentType,
          session: currentSession,
          duration,
          timestamp: new Date().toISOString(),
        });
      },
    }),
    {
      name: 'pomodoro-storage',
      partialize: (state) => ({
        settings: state.settings,
        currentSession: state.currentSession,
      }),
    }
  )
);

// Timer effect
let timerInterval: NodeJS.Timeout | null = null;

export const startTimer = () => {
  if (timerInterval) return;

  timerInterval = setInterval(() => {
    usePomodoroStore.getState().tick();
  }, 1000);
};

export const stopTimer = () => {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
};

// Auto-start timer when running
usePomodoroStore.subscribe((state) => {
  if (state.isRunning) {
    startTimer();
  } else {
    stopTimer();
  }
});
