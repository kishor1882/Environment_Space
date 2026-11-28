import React, { useState, useEffect } from 'react';
import Viewport from './components/Viewport.jsx';
import HUD from './components/HUD.jsx';
import ScheduleModal from './components/ScheduleModal.jsx';
import { ErrorBoundary } from './components/ErrorBoundary.jsx';
import {
  loadSchedule,
  saveSchedule,
  getActivityForTime
} from './state/ScheduleManager.js';

export default function App() {
  const [schedule, setSchedule] = useState(() => loadSchedule());
  const [isLiveSync, setIsLiveSync] = useState(true);
  const [isManualMode, setIsManualMode] = useState(false);
  const [followCharacter, setFollowCharacter] = useState(true);
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [weatherMode, setWeatherMode] = useState('thoothukudi');
  const [monologue, setMonologue] = useState('Waking up in cozy Thoothukudi... what a day.');
  const [isDiscoMode, setIsDiscoMode] = useState(false);
  const [droneTriggerCount, setDroneTriggerCount] = useState(0);
  const [starTriggerCount, setStarTriggerCount] = useState(0);
  const [weatherInfo, setWeatherInfo] = useState({
    city: 'Thoothukudi',
    region: 'Tamil Nadu, India',
    temperature: '30°C / 86°F',
    humidity: '74%',
    condition: 'Overcast & Monsoon Showers',
    wind: '8 mph Coastal Breeze'
  });

  // Initialize time from current date
  const [currentMinutes, setCurrentMinutes] = useState(() => {
    const now = new Date();
    return now.getHours() * 60 + now.getMinutes();
  });

  // Calculate initial active routine
  const [currentActivity, setCurrentActivity] = useState(() => {
    const now = new Date();
    const s = loadSchedule();
    const entry = getActivityForTime(s, now.getHours(), now.getMinutes());
    return entry?.activity || 'Idle';
  });

  // Live Clock Interval
  useEffect(() => {
    if (!isLiveSync) return;

    const tick = () => {
      const now = new Date();
      const mins = now.getHours() * 60 + now.getMinutes();
      setCurrentMinutes(mins);

      // If in automatic mode, follow schedule
      if (!isManualMode) {
        const entry = getActivityForTime(schedule, now.getHours(), now.getMinutes());
        if (entry && entry.activity !== currentActivity) {
          setCurrentActivity(entry.activity);
        }
      }
    };

    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [isLiveSync, isManualMode, schedule, currentActivity]);

  // When time scrubber is manually moved while in Auto mode
  useEffect(() => {
    if (isManualMode) return;
    const hours = Math.floor(currentMinutes / 60);
    const mins = currentMinutes % 60;
    const entry = getActivityForTime(schedule, hours, mins);
    if (entry && entry.activity !== currentActivity) {
      setCurrentActivity(entry.activity);
    }
  }, [currentMinutes, isManualMode, schedule]);

  const handleSelectActivity = (activity) => {
    setIsManualMode(true);
    setCurrentActivity(activity);
  };

  const handleSaveSchedule = (newSchedule) => {
    setSchedule(newSchedule);
    saveSchedule(newSchedule);
    if (!isManualMode) {
      const hours = Math.floor(currentMinutes / 60);
      const mins = currentMinutes % 60;
      const entry = getActivityForTime(newSchedule, hours, mins);
      if (entry) {
        setCurrentActivity(entry.activity);
      }
    }
  };

  return (
    <ErrorBoundary>
      <div style={{ width: '100vw', height: '100vh', position: 'relative', overflow: 'hidden' }}>
        <ErrorBoundary>
          <Viewport
            currentMinutes={currentMinutes}
            selectedActivity={currentActivity}
            followCharacter={followCharacter}
            isManualMode={isManualMode}
            onSelectActivity={handleSelectActivity}
            weatherMode={weatherMode}
            onWeatherInfo={setWeatherInfo}
            onMonologueUpdate={setMonologue}
            isDiscoMode={isDiscoMode}
            droneTriggerCount={droneTriggerCount}
            starTriggerCount={starTriggerCount}
          />
        </ErrorBoundary>

        <ErrorBoundary>
          <HUD
            currentMinutes={currentMinutes}
            setCurrentMinutes={setCurrentMinutes}
            isLiveSync={isLiveSync}
            setIsLiveSync={setIsLiveSync}
            isManualMode={isManualMode}
            setIsManualMode={setIsManualMode}
            currentActivity={currentActivity}
            onSelectActivity={handleSelectActivity}
            followCharacter={followCharacter}
            setFollowCharacter={setFollowCharacter}
            onOpenScheduleModal={() => setIsScheduleModalOpen(true)}
            weatherMode={weatherMode}
            onSelectWeatherMode={setWeatherMode}
            weatherInfo={weatherInfo}
            monologue={monologue}
            onNextMonologue={() => {}}
            isDiscoMode={isDiscoMode}
            onToggleDisco={() => setIsDiscoMode(prev => !prev)}
            onTriggerDrone={() => setDroneTriggerCount(c => c + 1)}
            onTriggerStar={() => setStarTriggerCount(c => c + 1)}
          />
        </ErrorBoundary>

        <ScheduleModal
          isOpen={isScheduleModalOpen}
          onClose={() => setIsScheduleModalOpen(false)}
          schedule={schedule}
          onSaveSchedule={handleSaveSchedule}
        />
      </div>
    </ErrorBoundary>
  );
}
