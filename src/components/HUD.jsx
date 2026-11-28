import React, { useState } from 'react';
import {
  Sun,
  Moon,
  Clock,
  Play,
  Pause,
  Coffee,
  Briefcase,
  Home,
  Smile,
  Compass,
  Settings,
  UserCheck,
  Bot,
  CloudRain,
  Cloud,
  Sparkles,
  MapPin,
  Droplets,
  Wind,
  RefreshCw,
  Package,
  Star,
  PartyPopper
} from 'lucide-react';
import { minutesToTime, getTimePhase } from '../state/ScheduleManager.js';

export default function HUD({
  currentMinutes,
  setCurrentMinutes,
  isLiveSync,
  setIsLiveSync,
  isManualMode,
  setIsManualMode,
  currentActivity,
  onSelectActivity,
  followCharacter,
  setFollowCharacter,
  onOpenScheduleModal,
  weatherMode = 'thoothukudi',
  onSelectWeatherMode,
  weatherInfo,
  monologue,
  isDiscoMode,
  onToggleDisco,
  onTriggerDrone,
  onTriggerStar
}) {
  const hours = Math.floor(currentMinutes / 60);
  const mins = currentMinutes % 60;
  const timePhase = getTimePhase(hours, mins);

  const phaseColors = {
    morning: '#f59e0b',
    afternoon: '#38bdf8',
    evening: '#f97316',
    night: '#818cf8'
  };

  const activities = [
    { label: 'Sleep', icon: Moon, desc: 'Bedroom (Bed)' },
    { label: 'Wake', icon: Sun, desc: 'Bedroom' },
    { label: 'Eat', icon: Coffee, desc: 'Kitchen (Dining)' },
    { label: 'Work', icon: Briefcase, desc: 'Office (Desk)' },
    { label: 'Walk', icon: Compass, desc: 'Outdoor Path' },
    { label: 'Home', icon: Home, desc: 'Living Room (Sofa)' },
    { label: 'Play', icon: Smile, desc: 'Garden Area' }
  ];

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 10,
        pointerEvents: 'none',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: 20,
        boxSizing: 'border-box'
      }}
    >
      {/* Top Header Card */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
          width: '100%'
        }}
      >
        {/* Left: Clock & Time Phase Badge */}
        <div
          style={{
            pointerEvents: 'auto',
            background: 'rgba(15, 23, 42, 0.85)',
            backdropFilter: 'blur(12px)',
            borderRadius: 16,
            padding: '12px 20px',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.4)',
            display: 'flex',
            alignItems: 'center',
            gap: 16
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {timePhase === 'night' ? (
              <Moon size={24} color="#818cf8" />
            ) : (
              <Sun size={24} color={phaseColors[timePhase]} />
            )}
            <div>
              <div style={{ fontSize: 24, fontWeight: 700, color: '#f8fafc', letterSpacing: '-0.5px' }}>
                {minutesToTime(currentMinutes)}
              </div>
              <div
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: '1px',
                  color: phaseColors[timePhase]
                }}
              >
                {timePhase}
              </div>
            </div>
          </div>

          <div style={{ height: 28, width: 1, background: 'rgba(255, 255, 255, 0.15)' }} />

          {/* Current Activity Status */}
          <div>
            <div style={{ fontSize: 11, color: '#94a3b8', textTransform: 'uppercase', fontWeight: 600 }}>
              Activity
            </div>
            <div style={{ fontSize: 15, fontWeight: 600, color: '#38bdf8' }}>
              {currentActivity}
            </div>
          </div>
        </div>

        {/* Center: Live Thoothukudi, Tamil Nadu Automatic Climate Card */}
        <div
          style={{
            pointerEvents: 'auto',
            background: 'rgba(15, 23, 42, 0.88)',
            backdropFilter: 'blur(14px)',
            borderRadius: 16,
            padding: '10px 18px',
            border: '1px solid rgba(56, 189, 248, 0.3)',
            boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.4)',
            display: 'flex',
            alignItems: 'center',
            gap: 16
          }}
        >
          {/* Location & Real-Time Weather */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                background: 'rgba(56, 189, 248, 0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '1px solid rgba(56, 189, 248, 0.35)'
              }}
            >
              {weatherInfo?.icon === 'sun' ? (
                <Sun size={22} color="#facc15" />
              ) : weatherInfo?.icon === 'cloud' ? (
                <Cloud size={22} color="#94a3b8" />
              ) : (
                <CloudRain size={22} color="#38bdf8" />
              )}
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: '#38bdf8', fontWeight: 600 }}>
                <MapPin size={12} />
                <span>Thoothukudi, Tamil Nadu</span>
                <span style={{ color: '#64748b' }}>•</span>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    color: '#10b981',
                    fontWeight: 700,
                    fontSize: 10,
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px'
                  }}
                >
                  <span
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: '50%',
                      background: '#10b981',
                      boxShadow: '0 0 6px #10b981'
                    }}
                  />
                  Live Auto-Sync
                </span>
              </div>
              <div style={{ fontSize: 16, fontWeight: 700, color: '#f8fafc', display: 'flex', alignItems: 'center', gap: 6 }}>
                <span>{weatherInfo?.temperature || '30°C / 86°F'}</span>
                <span style={{ fontSize: 12, fontWeight: 500, color: '#94a3b8' }}>• {weatherInfo?.condition || 'Overcast & Passing Showers'}</span>
              </div>
            </div>
          </div>

          <div style={{ height: 28, width: 1, background: 'rgba(255, 255, 255, 0.15)' }} />

          {/* Automatic Live Telemetry (Humidity, Wind, Status) */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: '#cbd5e1', fontWeight: 500 }}>
                <Droplets size={12} color="#38bdf8" />
                <span>{weatherInfo?.humidity || '74%'} Humidity</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: '#cbd5e1', fontWeight: 500 }}>
                <Wind size={12} color="#38bdf8" />
                <span>{weatherInfo?.wind || '13 km/h Coastal Breeze'}</span>
              </div>
            </div>

            <div
              style={{
                fontSize: 10,
                color: '#64748b',
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: 8,
                padding: '4px 8px',
                textAlign: 'center'
              }}
              title="Automatically updates from Thoothukudi station every 5 minutes"
            >
              <div>Auto Sync</div>
              <div style={{ color: '#94a3b8', fontWeight: 600 }}>{weatherInfo?.lastUpdated || 'Active'}</div>
            </div>
          </div>
        </div>

        {/* Right: Controls & Routine Mode */}
        <div
          style={{
            pointerEvents: 'auto',
            display: 'flex',
            alignItems: 'center',
            gap: 10
          }}
        >
          {/* Mode Switch (Auto vs Manual) */}
          <div
            style={{
              background: 'rgba(15, 23, 42, 0.85)',
              backdropFilter: 'blur(12px)',
              borderRadius: 14,
              padding: 4,
              border: '1px solid rgba(255, 255, 255, 0.1)',
              display: 'flex',
              gap: 4
            }}
          >
            <button
              onClick={() => setIsManualMode(false)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 14px',
                borderRadius: 10,
                border: 'none',
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: 13,
                transition: 'all 0.2s',
                background: !isManualMode ? '#2563eb' : 'transparent',
                color: !isManualMode ? '#ffffff' : '#94a3b8'
              }}
            >
              <Bot size={16} /> Auto Routine
            </button>
            <button
              onClick={() => setIsManualMode(true)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 14px',
                borderRadius: 10,
                border: 'none',
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: 13,
                transition: 'all 0.2s',
                background: isManualMode ? '#2563eb' : 'transparent',
                color: isManualMode ? '#ffffff' : '#94a3b8'
              }}
            >
              <UserCheck size={16} /> Manual
            </button>
          </div>

          {/* Camera Follow Toggle */}
          <button
            onClick={() => setFollowCharacter(!followCharacter)}
            title={followCharacter ? 'Camera Following Character' : 'Free Camera'}
            style={{
              background: followCharacter ? '#0284c7' : 'rgba(15, 23, 42, 0.85)',
              color: '#ffffff',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: 12,
              padding: '10px 14px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 13,
              fontWeight: 600
            }}
          >
            <Compass size={16} />
            {followCharacter ? 'Focus: Character' : 'Focus: Free'}
          </button>

          {/* Schedule Settings Button */}
          <button
            onClick={onOpenScheduleModal}
            title="Configure Daily Schedule"
            style={{
              background: 'rgba(15, 23, 42, 0.85)',
              color: '#cbd5e1',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: 12,
              padding: 10,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <Settings size={18} />
          </button>

          {/* Micro-Event Entertainment Buttons */}
          <div style={{ height: 28, width: 1, background: 'rgba(255, 255, 255, 0.15)' }} />

          <button
            onClick={onToggleDisco}
            title="Toggle 3D Disco Party Mode (Mirrored Ball, Lasers, Confetti, Dance!)"
            style={{
              background: isDiscoMode
                ? 'linear-gradient(135deg, #ec4899, #8b5cf6)'
                : 'rgba(15, 23, 42, 0.85)',
              color: '#ffffff',
              border: isDiscoMode ? '1px solid #f472b6' : '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: 12,
              padding: '10px 14px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 13,
              fontWeight: 700,
              boxShadow: isDiscoMode ? '0 0 16px rgba(236, 72, 153, 0.6)' : 'none',
              transition: 'all 0.2s'
            }}
          >
            <PartyPopper size={16} />
            {isDiscoMode ? 'Stop Disco' : 'Disco Party!'}
          </button>

          <button
            onClick={onTriggerDrone}
            title="Summon Drone Air-Drop Delivery (Spinning Rotors & Parachute Box)"
            style={{
              background: 'rgba(15, 23, 42, 0.85)',
              color: '#f8fafc',
              border: '1px solid rgba(56, 189, 248, 0.3)',
              borderRadius: 12,
              padding: '10px 12px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 13,
              fontWeight: 600,
              transition: 'all 0.2s'
            }}
          >
            <Package size={16} color="#38bdf8" />
            <span>Drop Parcel</span>
          </button>

          <button
            onClick={onTriggerStar}
            title="Make a Wish: Launch Shooting Star across the sky"
            style={{
              background: 'rgba(15, 23, 42, 0.85)',
              color: '#f8fafc',
              border: '1px solid rgba(250, 204, 21, 0.3)',
              borderRadius: 12,
              padding: '10px 12px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 13,
              fontWeight: 600,
              transition: 'all 0.2s'
            }}
          >
            <Star size={16} color="#facc15" />
            <span>Wish</span>
          </button>
        </div>
      </div>

      {/* Point & Click Interactive Guidance Pill */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          pointerEvents: 'none',
          marginTop: -8,
          marginBottom: 'auto'
        }}
      >
        <div
          style={{
            background: 'rgba(15, 23, 42, 0.8)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(56, 189, 248, 0.25)',
            borderRadius: 24,
            padding: '6px 18px',
            fontSize: 12,
            fontWeight: 500,
            color: '#e2e8f0',
            boxShadow: '0 4px 16px rgba(0,0,0,0.3)',
            display: 'flex',
            alignItems: 'center',
            gap: 8
          }}
        >
          <Sparkles size={14} color="#38bdf8" />
          <span>Point & Click: Click any object in the 3D scene (Bed, Desk, TV, Fire Pit, Fountain) to direct your character</span>
        </div>
      </div>

      {/* Bottom Floating Bar: Activities & Time Scrubber */}
      <div
        style={{
          width: 'min(94vw, 840px)',
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          gap: 10
        }}
      >
        {/* 4th-Wall Inner Monologue Comic Strip */}
        <div
          style={{
            pointerEvents: 'auto',
            background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.95), rgba(15, 23, 42, 0.92))',
            backdropFilter: 'blur(16px)',
            borderRadius: 16,
            padding: '10px 18px',
            border: '1px solid rgba(168, 85, 247, 0.35)',
            boxShadow: '0 8px 30px rgba(0, 0, 0, 0.45), 0 0 15px rgba(168, 85, 247, 0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 14,
            position: 'relative',
            overflow: 'hidden'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1, minWidth: 0 }}>
            <div
              style={{
                background: 'rgba(168, 85, 247, 0.2)',
                border: '1px solid rgba(168, 85, 247, 0.4)',
                borderRadius: 12,
                padding: '6px 10px',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                fontSize: 11,
                fontWeight: 700,
                color: '#c084fc',
                textTransform: 'uppercase',
                letterSpacing: '0.6px',
                whiteSpace: 'nowrap',
                flexShrink: 0
              }}
            >
              <span>💭</span>
              <span>Inner Mind</span>
            </div>

            <div
              style={{
                color: '#f1f5f9',
                fontSize: 13.5,
                fontWeight: 500,
                fontStyle: 'italic',
                lineHeight: 1.4,
                textShadow: '0 1px 2px rgba(0,0,0,0.5)',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis'
              }}
            >
              "{monologue || "I wonder what the person looking through the screen is planning next..."}"
            </div>
          </div>

          {/* Quick interactive world badges */}
          <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
            <span
              style={{
                fontSize: 11,
                color: '#94a3b8',
                background: 'rgba(255, 255, 255, 0.05)',
                padding: '4px 8px',
                borderRadius: 8,
                border: '1px solid rgba(255, 255, 255, 0.08)'
              }}
            >
              📺 Click TV: 4 Channels
            </span>
            <span
              style={{
                fontSize: 11,
                color: '#94a3b8',
                background: 'rgba(255, 255, 255, 0.05)',
                padding: '4px 8px',
                borderRadius: 8,
                border: '1px solid rgba(255, 255, 255, 0.08)'
              }}
            >
              🐱 Whiskers the Cat is roaming
            </span>
          </div>
        </div>

        {/* Manual Activity Buttons */}
        <div
          style={{
            pointerEvents: 'auto',
            background: 'rgba(15, 23, 42, 0.9)',
            backdropFilter: 'blur(16px)',
            borderRadius: 20,
            padding: '10px 14px',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            boxShadow: '0 20px 30px -10px rgba(0, 0, 0, 0.5)',
            display: 'flex',
            justifyContent: 'space-between',
            gap: 8,
            overflowX: 'auto'
          }}
        >
          {activities.map(act => {
            const Icon = act.icon;
            const isSelected = currentActivity === act.label;
            return (
              <button
                key={act.label}
                onClick={() => onSelectActivity(act.label)}
                style={{
                  flex: 1,
                  minWidth: 80,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 4,
                  padding: '8px 10px',
                  borderRadius: 14,
                  border: isSelected ? '1px solid #38bdf8' : '1px solid transparent',
                  background: isSelected ? 'rgba(56, 189, 248, 0.18)' : 'rgba(255, 255, 255, 0.03)',
                  color: isSelected ? '#38bdf8' : '#94a3b8',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
              >
                <Icon size={18} />
                <span style={{ fontSize: 12, fontWeight: 600 }}>{act.label}</span>
              </button>
            );
          })}
        </div>

        {/* Time Scrubber Bar */}
        <div
          style={{
            pointerEvents: 'auto',
            background: 'rgba(15, 23, 42, 0.9)',
            backdropFilter: 'blur(16px)',
            borderRadius: 16,
            padding: '10px 18px',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            display: 'flex',
            alignItems: 'center',
            gap: 16
          }}
        >
          {/* Live Sync Toggle */}
          <button
            onClick={() => setIsLiveSync(!isLiveSync)}
            style={{
              background: isLiveSync ? 'rgba(16, 185, 129, 0.2)' : 'rgba(255, 255, 255, 0.05)',
              border: isLiveSync ? '1px solid #10b981' : '1px solid rgba(255, 255, 255, 0.1)',
              color: isLiveSync ? '#10b981' : '#94a3b8',
              borderRadius: 10,
              padding: '6px 12px',
              fontSize: 12,
              fontWeight: 600,
              cursor: 'pointer',
              whiteSpace: 'nowrap'
            }}
          >
            {isLiveSync ? '● Live Time' : 'Manual Time'}
          </button>

          {/* Time Scrubber Slider */}
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 11, color: '#64748b', fontWeight: 600 }}>00:00</span>
            <input
              type="range"
              min={0}
              max={1439}
              value={currentMinutes}
              disabled={isLiveSync}
              onChange={e => setCurrentMinutes(Number(e.target.value))}
              style={{
                flex: 1,
                cursor: isLiveSync ? 'not-allowed' : 'pointer',
                accentColor: '#38bdf8'
              }}
            />
            <span style={{ fontSize: 11, color: '#64748b', fontWeight: 600 }}>23:59</span>
          </div>

          {/* Quick Time Phase Jumpers */}
          <div style={{ display: 'flex', gap: 4 }}>
            {[
              { label: '07:00', m: 420 },
              { label: '12:00', m: 720 },
              { label: '17:30', m: 1050 },
              { label: '22:00', m: 1320 }
            ].map(preset => (
              <button
                key={preset.label}
                disabled={isLiveSync}
                onClick={() => setCurrentMinutes(preset.m)}
                style={{
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  color: '#cbd5e1',
                  borderRadius: 8,
                  padding: '4px 8px',
                  fontSize: 11,
                  cursor: isLiveSync ? 'not-allowed' : 'pointer'
                }}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
