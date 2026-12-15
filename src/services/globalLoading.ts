
type Listener = (loading: boolean) => void;

let activeRequests = 0;
let isLoading = false;
let loadingTimer: ReturnType<typeof setTimeout> | null = null;

const listeners = new Set<Listener>();

const notify = () => {
  listeners.forEach((listener) => listener(isLoading));
};

export const subscribeToGlobalLoading = (listener: Listener) => {
  listeners.add(listener);
  listener(isLoading);

  return () => {
    listeners.delete(listener);
  };
};

export const startGlobalLoading = () => {
  activeRequests += 1;

  if (activeRequests === 1 && !isLoading) {
    loadingTimer = setTimeout(() => {
      if (activeRequests > 0) {
        isLoading = true;
        notify();
      }
    }, 180);
  }
};

export const stopGlobalLoading = () => {
  activeRequests = Math.max(0, activeRequests - 1);

  if (activeRequests === 0) {
    if (loadingTimer) {
      clearTimeout(loadingTimer);
      loadingTimer = null;
    }

    if (isLoading) {
      isLoading = false;
      notify();
    }
  }
};
