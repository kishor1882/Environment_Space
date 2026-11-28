import React, { useState } from 'react';
import { X, RotateCcw, Save } from 'lucide-react';
import { DEFAULT_SCHEDULE } from '../state/ScheduleManager.js';

export default function ScheduleModal({ isOpen, onClose, schedule, onSaveSchedule }) {
  if (!isOpen) return null;

  const [currentSchedule, setCurrentSchedule] = useState([...schedule]);

  const handleTimeChange = (id, newTime) => {
    setCurrentSchedule(prev =>
      prev.map(item => (item.id === id ? { ...item, time: newTime } : item))
    );
  };

  const handleReset = () => {
    setCurrentSchedule([...DEFAULT_SCHEDULE]);
  };

  const handleSave = () => {
    onSaveSchedule(currentSchedule);
    onClose();
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 50,
        background: 'rgba(0, 0, 0, 0.65)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20
      }}
    >
      <div
        style={{
          background: '#0f172a',
          borderRadius: 20,
          border: '1px solid rgba(255, 255, 255, 0.12)',
          width: 'min(92vw, 540px)',
          maxHeight: '85vh',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7)'
        }}
      >
        {/* Modal Header */}
        <div
          style={{
            padding: '20px 24px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}
        >
          <div>
            <h2 style={{ margin: 0, fontSize: 18, color: '#f8fafc', fontWeight: 700 }}>
              Daily Routine Schedule
            </h2>
            <p style={{ margin: '4px 0 0', fontSize: 13, color: '#94a3b8' }}>
              Configure times for automated daily activities
            </p>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#94a3b8',
              cursor: 'pointer',
              padding: 6
            }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Schedule List */}
        <div style={{ padding: '16px 24px', overflowY: 'auto', flex: 1 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {currentSchedule.map(item => (
              <div
                key={item.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  background: 'rgba(255, 255, 255, 0.03)',
                  padding: '10px 16px',
                  borderRadius: 12,
                  border: '1px solid rgba(255, 255, 255, 0.06)'
                }}
              >
                <div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: '#f1f5f9' }}>
                    {item.label}
                  </div>
                  <div style={{ fontSize: 12, color: '#64748b' }}>
                    {item.activity} • {item.targetZone.replace('_', ' ')}
                  </div>
                </div>

                <input
                  type="time"
                  value={item.time}
                  onChange={e => handleTimeChange(item.id, e.target.value)}
                  style={{
                    background: '#1e293b',
                    color: '#f8fafc',
                    border: '1px solid #334155',
                    borderRadius: 8,
                    padding: '6px 10px',
                    fontSize: 14,
                    fontWeight: 600,
                    outline: 'none',
                    cursor: 'pointer'
                  }}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Modal Footer */}
        <div
          style={{
            padding: '16px 24px',
            borderTop: '1px solid rgba(255, 255, 255, 0.08)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}
        >
          <button
            onClick={handleReset}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              background: 'transparent',
              border: '1px solid #334155',
              color: '#94a3b8',
              borderRadius: 10,
              padding: '8px 14px',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            <RotateCcw size={15} /> Reset Defaults
          </button>

          <button
            onClick={handleSave}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              background: '#2563eb',
              border: 'none',
              color: '#ffffff',
              borderRadius: 10,
              padding: '8px 18px',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            <Save size={15} /> Save Schedule
          </button>
        </div>
      </div>
    </div>
  );
}
