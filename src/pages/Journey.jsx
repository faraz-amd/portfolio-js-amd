import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

const STORAGE_KEY = 'faraz-portfolio-journey-v1';
const TRACKS = ['Automation', 'Linux', 'Android', 'IoT', 'Agentic AI', 'Career'];
const APPLICATION_STATUSES = [
  'Interested',
  'Applied',
  'Interview',
  'Offer',
  'Closed',
];
const EMPTY_TRACKER = {
  goals: [],
  learning: [],
  applications: [],
  journal: [],
  focusSessions: [],
};

function readTracker() {
  let saved;
  try {
    saved = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return {
      data: EMPTY_TRACKER,
      message: 'Browser storage is unavailable. Changes may not be saved.',
    };
  }

  if (!saved) return { data: EMPTY_TRACKER, message: '' };

  try {
    const parsed = JSON.parse(saved);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error('Invalid tracker data');
    }

    const data = {};
    for (const key of Object.keys(EMPTY_TRACKER)) {
      if (Array.isArray(parsed[key])) {
        data[key] = parsed[key];
      } else {
        data[key] = [];
      }
    }

    const hasInvalidCollection = Object.keys(EMPTY_TRACKER).some(
      (key) => !Array.isArray(parsed[key]),
    );

    return {
      data,
      message: hasInvalidCollection
        ? 'Some saved tracker data could not be read and was left out.'
        : '',
    };
  } catch {
    return {
      data: EMPTY_TRACKER,
      message: 'Saved tracker data could not be read. New entries will start fresh.',
    };
  }
}

function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function getLocalDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getSafeWebUrl(value) {
  if (!value) return '';
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:'
      ? url.toString()
      : '';
  } catch {
    return '';
  }
}

function formatDuration(minutes) {
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  if (hours === 0) return `${remainingMinutes}m`;
  if (remainingMinutes === 0) return `${hours}h`;
  return `${hours}h ${remainingMinutes}m`;
}

function formatDate(value, options = { month: 'short', day: 'numeric' }) {
  if (!value) return '';
  const date = /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? new Date(`${value}T12:00:00`)
    : new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString(undefined, options);
}

function FocusTimer({ activeGoals, onFocusComplete }) {
  const [mode, setMode] = useState('focus');
  const [remainingSeconds, setRemainingSeconds] = useState(25 * 60);
  const [deadline, setDeadline] = useState(null);
  const [focusGoalId, setFocusGoalId] = useState('');
  const [notice, setNotice] = useState('');
  const completedDeadline = useRef(null);
  const durationSeconds = mode === 'focus' ? 25 * 60 : 5 * 60;

  useEffect(() => {
    if (!deadline) return undefined;

    const updateTimer = () => {
      const next = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setRemainingSeconds(next);

      if (next === 0 && completedDeadline.current !== deadline) {
        completedDeadline.current = deadline;
        setDeadline(null);
        setRemainingSeconds(durationSeconds);
        setNotice(
          mode === 'focus'
            ? 'Focus session complete. Take a short break.'
            : 'Break complete. Ready for another focus session?',
        );
        if (mode === 'focus') onFocusComplete(focusGoalId);
      }
    };

    const intervalId = window.setInterval(updateTimer, 1000);
    updateTimer();
    return () => window.clearInterval(intervalId);
  }, [deadline, durationSeconds, focusGoalId, mode, onFocusComplete]);

  const selectMode = (nextMode) => {
    setDeadline(null);
    setMode(nextMode);
    setRemainingSeconds(nextMode === 'focus' ? 25 * 60 : 5 * 60);
    setNotice('');
  };

  const startTimer = () => {
    if (remainingSeconds <= 0) {
      setRemainingSeconds(durationSeconds);
      return;
    }
    completedDeadline.current = null;
    setNotice('');
    setDeadline(Date.now() + remainingSeconds * 1000);
  };

  const pauseTimer = () => {
    if (deadline) {
      setRemainingSeconds(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));
      setDeadline(null);
    }
  };

  const resetTimer = () => {
    setDeadline(null);
    setRemainingSeconds(durationSeconds);
    setNotice('');
  };

  const minutes = String(Math.floor(remainingSeconds / 60)).padStart(2, '0');
  const seconds = String(remainingSeconds % 60).padStart(2, '0');
  const progress = Math.round(
    ((durationSeconds - remainingSeconds) / durationSeconds) * 100,
  );

  return (
    <section className="journey-panel timer-panel" aria-labelledby="timer-heading">
      <div className="journey-panel-heading">
        <div>
          <span className="journey-kicker">FOCUS BLOCK</span>
          <h2 id="timer-heading">Make time for the work</h2>
        </div>
        <span className="journey-icon" aria-hidden="true">◷</span>
      </div>

      <div className="timer-modes" aria-label="Timer mode">
        <button
          type="button"
          className={mode === 'focus' ? 'is-selected' : ''}
          aria-pressed={mode === 'focus'}
          disabled={Boolean(deadline)}
          onClick={() => selectMode('focus')}
        >
          Focus · 25 min
        </button>
        <button
          type="button"
          className={mode === 'break' ? 'is-selected' : ''}
          aria-pressed={mode === 'break'}
          disabled={Boolean(deadline)}
          onClick={() => selectMode('break')}
        >
          Break · 5 min
        </button>
      </div>

      <div
        className="timer-dial"
        role="timer"
        aria-label={`${minutes} minutes ${seconds} seconds remaining`}
        style={{ '--timer-progress': `${progress}%` }}
      >
        <div className="timer-dial-inner">
          <span>{minutes}:{seconds}</span>
          <small>{mode === 'focus' ? 'FOCUS' : 'BREAK'}</small>
        </div>
      </div>

      <label className="journey-field timer-goal-select">
        <span>Link this session to a goal</span>
        <select
          value={focusGoalId}
          onChange={(event) => setFocusGoalId(event.target.value)}
        >
          <option value="">Independent focus</option>
          {activeGoals.map((goal) => (
            <option key={goal.id} value={goal.id}>{goal.title}</option>
          ))}
        </select>
      </label>

      <div className="timer-actions">
        {deadline ? (
          <button type="button" className="journey-button journey-button-primary" onClick={pauseTimer}>
            Pause
          </button>
        ) : (
          <button type="button" className="journey-button journey-button-primary" onClick={startTimer}>
            {remainingSeconds === durationSeconds ? 'Start focus' : 'Resume'}
          </button>
        )}
        <button type="button" className="journey-button journey-button-quiet" onClick={resetTimer}>
          Reset
        </button>
      </div>
      <p className="journey-live-message" aria-live="polite">{notice}</p>
      <p className="timer-caption">Completed focus blocks are added to your activity log.</p>
    </section>
  );
}

function Journey() {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'Learning Journey | Ahmad Faraz';
    return () => {
      document.title = previousTitle;
    };
  }, []);

  const [initialState] = useState(readTracker);
  const [tracker, setTracker] = useState(initialState.data);
  const [isDirty, setIsDirty] = useState(false);
  const [storageMessage, setStorageMessage] = useState(initialState.message);
  const [goalTitle, setGoalTitle] = useState('');
  const [goalTrack, setGoalTrack] = useState(TRACKS[0]);
  const [goalDate, setGoalDate] = useState('');
  const [goalError, setGoalError] = useState('');
  const [learningTitle, setLearningTitle] = useState('');
  const [learningTrack, setLearningTrack] = useState(TRACKS[0]);
  const [learningUrl, setLearningUrl] = useState('');
  const [learningError, setLearningError] = useState('');
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [jobUrl, setJobUrl] = useState('');
  const [applicationError, setApplicationError] = useState('');
  const [journalNote, setJournalNote] = useState('');
  const [journalError, setJournalError] = useState('');

  const updateTracker = useCallback((updater) => {
    setTracker(updater);
    setIsDirty(true);
  }, []);

  useEffect(() => {
    if (!isDirty) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tracker));
      setStorageMessage('');
    } catch {
      setStorageMessage('Could not save to this browser. Export a backup before leaving.');
    }
  }, [isDirty, tracker]);

  const recordFocusSession = useCallback((goalId) => {
    updateTracker((current) => ({
      ...current,
      focusSessions: [
        {
          id: createId(),
          goalId,
          minutes: 25,
          completedAt: new Date().toISOString(),
        },
        ...current.focusSessions,
      ],
    }));
  }, [updateTracker]);

  const activeGoals = tracker.goals.filter((goal) => goal.progress < 100);
  const completedGoals = tracker.goals.length - activeGoals.length;
  const openApplications = tracker.applications.filter(
    (application) => application.status !== 'Closed',
  ).length;
  const totalFocusMinutes = tracker.focusSessions.reduce(
    (total, session) => total + (Number(session.minutes) || 0),
    0,
  );
  const goalProgress = tracker.goals.length
    ? Math.round(
        tracker.goals.reduce((total, goal) => total + (Number(goal.progress) || 0), 0)
          / tracker.goals.length,
      )
    : 0;

  const weeklyActivity = useMemo(() => {
    const today = new Date();
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(today);
      date.setDate(today.getDate() - (6 - index));
      const dateKey = getLocalDateKey(date);
      const minutes = tracker.focusSessions.reduce((total, session) => (
        getLocalDateKey(new Date(session.completedAt)) === dateKey
          ? total + (Number(session.minutes) || 0)
          : total
      ), 0);
      return {
        dateKey,
        label: date.toLocaleDateString(undefined, { weekday: 'short' }),
        minutes,
      };
    });
  }, [tracker.focusSessions]);
  const maxDailyMinutes = Math.max(30, ...weeklyActivity.map((day) => day.minutes));

  const handleGoalSubmit = (event) => {
    event.preventDefault();
    const title = goalTitle.trim();
    if (!title) {
      setGoalError('Add a goal title to continue.');
      return;
    }
    updateTracker((current) => ({
      ...current,
      goals: [
        {
          id: createId(),
          title,
          track: goalTrack,
          deadline: goalDate,
          progress: 0,
          createdAt: new Date().toISOString(),
        },
        ...current.goals,
      ],
    }));
    setGoalTitle('');
    setGoalDate('');
    setGoalError('');
  };

  const updateGoalProgress = (goalId, progress) => {
    updateTracker((current) => ({
      ...current,
      goals: current.goals.map((goal) => (
        goal.id === goalId ? { ...goal, progress } : goal
      )),
    }));
  };

  const deleteGoal = (goalId) => {
    updateTracker((current) => ({
      ...current,
      goals: current.goals.filter((goal) => goal.id !== goalId),
    }));
  };

  const handleLearningSubmit = (event) => {
    event.preventDefault();
    const title = learningTitle.trim();
    const url = getSafeWebUrl(learningUrl.trim());
    if (!title) {
      setLearningError('Add a learning item to continue.');
      return;
    }
    if (learningUrl.trim() && !url) {
      setLearningError('Use a valid http or https link, or leave the link blank.');
      return;
    }
    updateTracker((current) => ({
      ...current,
      learning: [
        {
          id: createId(),
          title,
          track: learningTrack,
          url,
          done: false,
          addedAt: new Date().toISOString(),
        },
        ...current.learning,
      ],
    }));
    setLearningTitle('');
    setLearningUrl('');
    setLearningError('');
  };

  const toggleLearningItem = (itemId) => {
    updateTracker((current) => ({
      ...current,
      learning: current.learning.map((item) => (
        item.id === itemId ? { ...item, done: !item.done } : item
      )),
    }));
  };

  const deleteLearningItem = (itemId) => {
    updateTracker((current) => ({
      ...current,
      learning: current.learning.filter((item) => item.id !== itemId),
    }));
  };

  const handleApplicationSubmit = (event) => {
    event.preventDefault();
    const trimmedCompany = company.trim();
    const trimmedRole = role.trim();
    const url = getSafeWebUrl(jobUrl.trim());
    if (!trimmedCompany || !trimmedRole) {
      setApplicationError('Add both a company and role.');
      return;
    }
    if (jobUrl.trim() && !url) {
      setApplicationError('Use a valid http or https link, or leave the link blank.');
      return;
    }
    updateTracker((current) => ({
      ...current,
      applications: [
        {
          id: createId(),
          company: trimmedCompany,
          role: trimmedRole,
          url,
          status: 'Interested',
          createdAt: new Date().toISOString(),
        },
        ...current.applications,
      ],
    }));
    setCompany('');
    setRole('');
    setJobUrl('');
    setApplicationError('');
  };

  const updateApplicationStatus = (applicationId, status) => {
    updateTracker((current) => ({
      ...current,
      applications: current.applications.map((application) => (
        application.id === applicationId
          ? { ...application, status }
          : application
      )),
    }));
  };

  const deleteApplication = (applicationId) => {
    updateTracker((current) => ({
      ...current,
      applications: current.applications.filter(
        (application) => application.id !== applicationId,
      ),
    }));
  };

  const handleJournalSubmit = (event) => {
    event.preventDefault();
    const text = journalNote.trim();
    if (!text) {
      setJournalError('Write a short note before saving.');
      return;
    }
    updateTracker((current) => ({
      ...current,
      journal: [
        { id: createId(), text, createdAt: new Date().toISOString() },
        ...current.journal,
      ],
    }));
    setJournalNote('');
    setJournalError('');
  };

  const exportTracker = () => {
    const backup = new Blob([JSON.stringify(tracker, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(backup);
    const link = document.createElement('a');
    link.href = url;
    link.download = `learning-journey-${getLocalDateKey(new Date())}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const todayLabel = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  return (
    <main className="journey-page">
      <div className="journey-shell">
        <header className="journey-header">
          <div className="journey-header-copy">
            <span className="journey-kicker">PERSONAL OPERATING SYSTEM</span>
            <h1>Make progress visible.</h1>
            <p>One place for the skills you’re building, the work you’re pursuing, and the time you put in.</p>
            <span className="journey-date">{todayLabel}</span>
          </div>
          <button
            type="button"
            className="journey-button journey-button-secondary journey-export"
            onClick={exportTracker}
          >
            <span aria-hidden="true">↓</span> Export backup
          </button>
        </header>

        {storageMessage && (
          <p className="journey-storage-message" role="status">{storageMessage}</p>
        )}

        <section className="journey-stats" aria-label="Journey overview">
          <article className="journey-stat-card">
            <span className="journey-stat-label">GOALS IN MOTION</span>
            <strong>{activeGoals.length}</strong>
            <span>{completedGoals} completed</span>
          </article>
          <article className="journey-stat-card">
            <span className="journey-stat-label">GOAL PROGRESS</span>
            <strong>{goalProgress}<small>%</small></strong>
            <span>{tracker.goals.length ? 'Average across your goals' : 'Add a goal to begin'}</span>
          </article>
          <article className="journey-stat-card">
            <span className="journey-stat-label">FOCUS TIME</span>
            <strong>{formatDuration(totalFocusMinutes)}</strong>
            <span>{tracker.focusSessions.length} completed sessions</span>
          </article>
          <article className="journey-stat-card">
            <span className="journey-stat-label">APPLICATIONS</span>
            <strong>{openApplications}</strong>
            <span>{tracker.applications.length} tracked in total</span>
          </article>
        </section>

        <section className="journey-dashboard-grid" aria-label="Goals and focus timer">
          <section className="journey-panel goals-panel" id="journey-goals">
            <div className="journey-panel-heading">
              <div>
                <span className="journey-kicker">DIRECTION</span>
                <h2>Goals in motion</h2>
              </div>
              <span className="journey-heading-meta">{activeGoals.length} active</span>
            </div>

            <form className="journey-form goal-form" onSubmit={handleGoalSubmit}>
              <label className="journey-field">
                <span>What do you want to move forward?</span>
                <input
                  type="text"
                  value={goalTitle}
                  onChange={(event) => setGoalTitle(event.target.value)}
                  placeholder="e.g. Build a reliable Playwright suite"
                  maxLength={100}
                  required
                />
              </label>
              <div className="journey-form-row">
                <label className="journey-field">
                  <span>Focus area</span>
                  <select value={goalTrack} onChange={(event) => setGoalTrack(event.target.value)}>
                    {TRACKS.map((track) => <option key={track}>{track}</option>)}
                  </select>
                </label>
                <label className="journey-field">
                  <span>Target date <small>Optional</small></span>
                  <input
                    type="date"
                    value={goalDate}
                    onChange={(event) => setGoalDate(event.target.value)}
                  />
                </label>
              </div>
              {goalError && <p className="journey-form-error" role="alert">{goalError}</p>}
              <button type="submit" className="journey-button journey-button-primary">
                Add goal <span aria-hidden="true">+</span>
              </button>
            </form>

            <div className="journey-list">
              {tracker.goals.length === 0 ? (
                <div className="journey-empty-state">
                  <span aria-hidden="true">◎</span>
                  <p>Your goals start here.</p>
                  <small>Pick one outcome to focus on first. You can update its progress as you go.</small>
                </div>
              ) : tracker.goals.map((goal) => (
                <article className="goal-item" key={goal.id}>
                  <div className="goal-item-top">
                    <div className="goal-title-wrap">
                      <span className={`goal-state-dot ${goal.progress === 100 ? 'is-complete' : ''}`} aria-hidden="true" />
                      <div>
                        <h3>{goal.title}</h3>
                        <div className="journey-item-meta">
                          <span className="journey-tag">{goal.track}</span>
                          {goal.deadline && <span>Target {formatDate(goal.deadline)}</span>}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="journey-icon-button"
                      aria-label={`Delete goal: ${goal.title}`}
                      onClick={() => deleteGoal(goal.id)}
                    >
                      ×
                    </button>
                  </div>
                  <div className="goal-progress-row">
                    <label htmlFor={`goal-progress-${goal.id}`}>Progress</label>
                    <span>{goal.progress}%</span>
                  </div>
                  <input
                    id={`goal-progress-${goal.id}`}
                    className="goal-progress-slider"
                    type="range"
                    min="0"
                    max="100"
                    step="5"
                    value={goal.progress}
                    aria-label={`${goal.title} progress`}
                    onChange={(event) => updateGoalProgress(goal.id, Number(event.target.value))}
                  />
                </article>
              ))}
            </div>
          </section>

          <div className="journey-side-column">
            <FocusTimer activeGoals={activeGoals} onFocusComplete={recordFocusSession} />
            <section className="journey-panel activity-panel" aria-labelledby="activity-heading">
              <div className="journey-panel-heading">
                <div>
                  <span className="journey-kicker">CONSISTENCY</span>
                  <h2 id="activity-heading">Focus activity</h2>
                </div>
                <span className="journey-heading-meta">Last 7 days</span>
              </div>
              <div className="activity-chart" role="img" aria-label="Focus minutes per day over the last seven days">
                {weeklyActivity.map((day) => (
                  <div className="activity-day" key={day.dateKey}>
                    <span className="activity-minutes">{day.minutes || '—'}</span>
                    <div className="activity-bar-track">
                      <div
                        className={`activity-bar ${day.minutes ? 'has-activity' : ''}`}
                        style={{ height: `${Math.max(4, (day.minutes / maxDailyMinutes) * 100)}%` }}
                      />
                    </div>
                    <span className="activity-day-label">{day.label}</span>
                  </div>
                ))}
              </div>
              <p className="journey-panel-footnote">Minutes are recorded when a focus timer completes.</p>
            </section>
          </div>
        </section>

        <section className="journey-two-column" aria-label="Learning and job applications">
          <section className="journey-panel" id="journey-learning">
            <div className="journey-panel-heading">
              <div>
                <span className="journey-kicker">KEEP LEARNING</span>
                <h2>Learning queue</h2>
              </div>
              <span className="journey-heading-meta">
                {tracker.learning.filter((item) => !item.done).length} to explore
              </span>
            </div>

            <form className="journey-form" onSubmit={handleLearningSubmit}>
              <label className="journey-field">
                <span>What do you want to learn?</span>
                <input
                  type="text"
                  value={learningTitle}
                  onChange={(event) => setLearningTitle(event.target.value)}
                  placeholder="A concept, course, book, or tool"
                  maxLength={120}
                  required
                />
              </label>
              <div className="journey-form-row learning-form-row">
                <label className="journey-field">
                  <span>Focus area</span>
                  <select value={learningTrack} onChange={(event) => setLearningTrack(event.target.value)}>
                    {TRACKS.map((track) => <option key={track}>{track}</option>)}
                  </select>
                </label>
                <label className="journey-field">
                  <span>Resource link <small>Optional</small></span>
                  <input
                    type="url"
                    value={learningUrl}
                    onChange={(event) => setLearningUrl(event.target.value)}
                    placeholder="https://..."
                  />
                </label>
              </div>
              {learningError && <p className="journey-form-error" role="alert">{learningError}</p>}
              <button type="submit" className="journey-button journey-button-secondary">
                Add to queue <span aria-hidden="true">+</span>
              </button>
            </form>

            <div className="journey-list learning-list">
              {tracker.learning.length === 0 ? (
                <div className="journey-empty-state compact-empty">
                  <p>No learning items yet.</p>
                  <small>Save a topic or resource when you find something worth exploring.</small>
                </div>
              ) : tracker.learning.map((item) => {
                const safeUrl = getSafeWebUrl(item.url);
                return (
                  <article className={`learning-item ${item.done ? 'is-done' : ''}`} key={item.id}>
                    <button
                      type="button"
                      className={`learning-check ${item.done ? 'is-checked' : ''}`}
                      aria-label={`${item.done ? 'Mark as not done' : 'Mark as done'}: ${item.title}`}
                      aria-pressed={item.done}
                      onClick={() => toggleLearningItem(item.id)}
                    >
                      {item.done ? '✓' : ''}
                    </button>
                    <div className="learning-item-copy">
                      <h3>
                        {safeUrl ? (
                          <a href={safeUrl} target="_blank" rel="noreferrer">{item.title}</a>
                        ) : item.title}
                      </h3>
                      <span className="journey-tag">{item.track}</span>
                    </div>
                    <button
                      type="button"
                      className="journey-icon-button"
                      aria-label={`Delete learning item: ${item.title}`}
                      onClick={() => deleteLearningItem(item.id)}
                    >
                      ×
                    </button>
                  </article>
                );
              })}
            </div>
          </section>

          <section className="journey-panel" id="journey-applications">
            <div className="journey-panel-heading">
              <div>
                <span className="journey-kicker">NEXT OPPORTUNITY</span>
                <h2>Applications</h2>
              </div>
              <span className="journey-heading-meta">{openApplications} open</span>
            </div>

            <form className="journey-form" onSubmit={handleApplicationSubmit}>
              <div className="journey-form-row">
                <label className="journey-field">
                  <span>Company</span>
                  <input
                    type="text"
                    value={company}
                    onChange={(event) => setCompany(event.target.value)}
                    placeholder="Company name"
                    maxLength={100}
                    required
                  />
                </label>
                <label className="journey-field">
                  <span>Role</span>
                  <input
                    type="text"
                    value={role}
                    onChange={(event) => setRole(event.target.value)}
                    placeholder="Role title"
                    maxLength={100}
                    required
                  />
                </label>
              </div>
              <label className="journey-field">
                <span>Job link <small>Optional</small></span>
                <input
                  type="url"
                  value={jobUrl}
                  onChange={(event) => setJobUrl(event.target.value)}
                  placeholder="https://..."
                />
              </label>
              {applicationError && <p className="journey-form-error" role="alert">{applicationError}</p>}
              <button type="submit" className="journey-button journey-button-secondary">
                Track opportunity <span aria-hidden="true">+</span>
              </button>
            </form>

            <div className="journey-list application-list">
              {tracker.applications.length === 0 ? (
                <div className="journey-empty-state compact-empty">
                  <p>Your opportunity pipeline is clear.</p>
                  <small>Add a role you’re considering and update its stage as you go.</small>
                </div>
              ) : tracker.applications.map((application) => {
                const safeUrl = getSafeWebUrl(application.url);
                return (
                  <article className="application-item" key={application.id}>
                    <div className="application-item-copy">
                      <h3>
                        {safeUrl ? (
                          <a href={safeUrl} target="_blank" rel="noreferrer">
                            {application.role}
                          </a>
                        ) : application.role}
                      </h3>
                      <span>{application.company} · Added {formatDate(application.createdAt)}</span>
                    </div>
                    <div className="application-controls">
                      <label className="visually-hidden" htmlFor={`application-status-${application.id}`}>
                        Status for {application.role} at {application.company}
                      </label>
                      <select
                        id={`application-status-${application.id}`}
                        className={`application-status status-${application.status.toLowerCase()}`}
                        value={application.status}
                        onChange={(event) => updateApplicationStatus(application.id, event.target.value)}
                      >
                        {APPLICATION_STATUSES.map((status) => (
                          <option key={status} value={status}>{status}</option>
                        ))}
                      </select>
                      <button
                        type="button"
                        className="journey-icon-button"
                        aria-label={`Delete application: ${application.role} at ${application.company}`}
                        onClick={() => deleteApplication(application.id)}
                      >
                        ×
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </section>

        <section className="journey-panel journal-panel" id="journey-notes">
          <div className="journey-panel-heading">
            <div>
              <span className="journey-kicker">LOOK BACK, MOVE FORWARD</span>
              <h2>Journey notes</h2>
            </div>
            <span className="journey-heading-meta">{tracker.journal.length} entries</span>
          </div>
          <div className="journal-layout">
            <form className="journey-form journal-form" onSubmit={handleJournalSubmit}>
              <label className="journey-field">
                <span>What did you learn or move forward today?</span>
                <textarea
                  value={journalNote}
                  onChange={(event) => setJournalNote(event.target.value)}
                  placeholder="Capture a small win, a useful insight, or what you want to try next."
                  rows="4"
                  maxLength={500}
                  required
                />
              </label>
              {journalError && <p className="journey-form-error" role="alert">{journalError}</p>}
              <button type="submit" className="journey-button journey-button-primary">
                Save note
              </button>
            </form>
            <div className="journal-entries">
              {tracker.journal.length === 0 ? (
                <div className="journey-empty-state compact-empty">
                  <p>Your notes will build a record of the journey.</p>
                  <small>Keep it short and honest. Even a small step counts.</small>
                </div>
              ) : tracker.journal.slice(0, 5).map((entry) => (
                <article className="journal-entry" key={entry.id}>
                  <time dateTime={entry.createdAt}>{formatDate(entry.createdAt, {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}</time>
                  <p>{entry.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <footer className="journey-footer">
          <span>Saved in this browser only.</span>
          <span>Export a JSON backup to keep your data safe.</span>
        </footer>
      </div>
    </main>
  );
}

export default Journey;
