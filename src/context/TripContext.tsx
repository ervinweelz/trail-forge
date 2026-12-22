import { createStore } from '@/utils/store';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useState, useSyncExternalStore } from 'react';

export type Day = {
  id: number;
  distanceKm: number;
  notes: string;
};

export type Waypoint = {
  id: number;
  name: string;
  notes: string;
  lat: number;
  lng: number;
  dayId: number | null;
};

type TripContextType = {
  tripName: string;
  setTripName: (name: string) => void;
  days: Day[];
  addDay: () => void;
  updateDay: (id: number, field: 'distanceKm' | 'notes', value: string | number) => void;
  deleteDay: (id: number) => void;
  waypoints: Waypoint[];
  addWaypoint: (lat: number, lng: number) => void;
  updateWaypoint: (id: number, field: 'name' | 'notes', value: string) => void;
  assignWaypoint: (id: number, dayId: number | null) => void;
  deleteWaypoint: (id: number) => void;
};

const TripContext = createContext<TripContextType | null>(null);

type TripState = {
  tripName: string;
  days: Day[];
  waypoints: Waypoint[];
};

function createTripStore() {
  return createStore<TripState>(
    { tripName: 'My Trip', days: [], waypoints: [] },
    {
      async load(update) {
        const [savedName, savedDays, savedWaypoints] = await Promise.all([
          AsyncStorage.getItem('trip-name'),
          AsyncStorage.getItem('trip-days'),
          AsyncStorage.getItem('waypoints'),
        ]);
        if (savedName) update(prev => ({ ...prev, tripName: savedName }));
        if (savedDays) {
          const days: Day[] = JSON.parse(savedDays);
          update(prev => ({ ...prev, days }));
        }
        if (savedWaypoints) {
          const waypoints: Waypoint[] = JSON.parse(savedWaypoints);
          update(prev => ({ ...prev, waypoints }));
        }
      },
      save({ tripName, days, waypoints }) {
        AsyncStorage.setItem('trip-name', tripName);
        AsyncStorage.setItem('trip-days', JSON.stringify(days));
        AsyncStorage.setItem('waypoints', JSON.stringify(waypoints));
      },
    },
  );
}

export function TripProvider({ children }: { children: React.ReactNode }) {
  const [store] = useState(createTripStore);
  const { tripName, days, waypoints } = useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    store.getSnapshot,
  );

  function setTripName(name: string) {
    store.update(prev => name === prev.tripName ? prev : { ...prev, tripName: name });
  }

  function setDays(change: (prev: Day[]) => Day[]) {
    store.update(prev => ({ ...prev, days: change(prev.days) }));
  }

  function setWaypoints(change: (prev: Waypoint[]) => Waypoint[]) {
    store.update(prev => ({ ...prev, waypoints: change(prev.waypoints) }));
  }

  function addDay() {
    setDays(prev => [...prev, { id: Date.now(), distanceKm: 0, notes: '' }]);
  }

  function updateDay(id: number, field: 'distanceKm' | 'notes', value: string | number) {
    setDays(prev => prev.map(d => d.id === id ? { ...d, [field]: value } : d));
  }

  function deleteDay(id: number) {
    // One update, so storage never sees a waypoint pointing at a deleted day.
    store.update(prev => ({
      ...prev,
      days: prev.days.filter(d => d.id !== id),
      waypoints: prev.waypoints.map(w => w.dayId === id ? { ...w, dayId: null } : w),
    }));
  }

  function addWaypoint(lat: number, lng: number) {
    setWaypoints(prev => [...prev, {
      id: Date.now(),
      name: `Waypoint ${prev.length + 1}`,
      notes: '',
      lat,
      lng,
      dayId: null,
    }]);
  }

  function updateWaypoint(id: number, field: 'name' | 'notes', value: string) {
    setWaypoints(prev => prev.map(w => w.id === id ? { ...w, [field]: value } : w));
  }

  function assignWaypoint(id: number, dayId: number | null) {
    setWaypoints(prev => prev.map(w => w.id === id ? { ...w, dayId } : w));
  }

  function deleteWaypoint(id: number) {
    setWaypoints(prev => prev.filter(w => w.id !== id));
  }

  return (
    <TripContext.Provider value={{
      tripName, setTripName,
      days, addDay, updateDay, deleteDay,
      waypoints, addWaypoint, updateWaypoint, assignWaypoint, deleteWaypoint,
    }}>
      {children}
    </TripContext.Provider>
  );
}

export function useTripContext() {
  const ctx = useContext(TripContext);
  if (!ctx) throw new Error('useTripContext must be used inside TripProvider');
  return ctx;
}