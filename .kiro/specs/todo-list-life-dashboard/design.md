# Design Document: To-Do List Life Dashboard

## Overview

The To-Do List Life Dashboard is a single-page web application built with vanilla JavaScript, HTML5, and CSS3. The application architecture follows a modular component-based design where each major feature (time display, task management, focus timer, quick links) is encapsulated in its own module with clear responsibilities.

The system uses the browser's Local Storage API as its persistence layer, storing all user data as JSON-serialized objects. The application follows an event-driven architecture where user interactions trigger state updates, which then propagate to the UI through a unidirectional data flow pattern.

### Key Design Principles

1. **Separation of Concerns**: HTML defines structure, CSS handles presentation, JavaScript manages behavior
2. **Single Responsibility**: Each module handles one specific feature area
3. **Data Persistence**: All user data automatically persists to Local Storage
4. **Progressive Enhancement**: Core functionality works without JavaScript, enhanced with interactivity
5. **Performance**: Minimize DOM manipulation, use event delegation, debounce storage operations

## Architecture

### System Architecture

```mermaid
graph TD
    A[index.html] --> B[app.js]
    A --> C[styles.css]
    B --> D[StorageManager]
    B --> E[TimeModule]
    B --> F[TaskModule]
    B --> G[TimerModule]
    B --> H[LinksModule]
    B --> I[ThemeModule]
    D --> J[Local Storage API]
    E --> K[DOM]
    F --> K
    G --> K
    H --> K
    I --> K
```

### Module Structure

The application is organized into the following modules within a single JavaScript file:

1. **StorageManager**: Centralized interface for all Local Storage operations
2. **TimeModule**: Manages time display and greeting logic
3. **TaskModule**: Handles to-do list CRUD operations
4. **TimerModule**: Implements focus timer functionality
5. **LinksModule**: Manages quick links
6. **ThemeModule**: Controls theme switching
7. **App**: Main application controller that initializes and coordinates modules

### Data Flow

```mermaid
sequenceDiagram
    participant User
    participant UI
    participant Module
    participant StorageManager
    participant LocalStorage

    User->>UI: Interaction (click, input)
    UI->>Module: Event Handler
    Module->>Module: Update State
    Module->>StorageManager: Save Data
    StorageManager->>LocalStorage: setItem()
    Module->>UI: Update DOM
    UI->>User: Visual Feedback
```

## Components and Interfaces

### StorageManager

**Responsibility**: Provide a unified interface for reading and writing data to Local Storage with error handling.

**Public Interface**:
```javascript
StorageManager = {
  get(key: string): any | null
  set(key: string, value: any): boolean
  remove(key: string): void
  isAvailable(): boolean
}
```

**Key Methods**:
- `get(key)`: Retrieves and parses JSON data from Local Storage
- `set(key, value)`: Serializes and stores data, returns success status
- `remove(key)`: Deletes a key from Local Storage
- `isAvailable()`: Checks if Local Storage is accessible

**Error Handling**: Returns null/false on errors, displays user-facing error messages for quota exceeded or unavailable storage.

### TimeModule

**Responsibility**: Display current time, date, and time-appropriate greeting.

**Public Interface**:
```javascript
TimeModule = {
  init(): void
  updateTime(): void
  getGreeting(hour: number): string
}
```

**Key Methods**:
- `init()`: Sets up interval to update time every second, loads custom name
- `updateTime()`: Fetches current time, updates DOM elements
- `getGreeting(hour)`: Returns appropriate greeting based on hour (morning/afternoon/evening/night)

**DOM Elements**:
- `#time-display`: Shows formatted time
- `#date-display`: Shows formatted date
- `#greeting`: Shows time-based greeting with optional custom name

### TaskModule

**Responsibility**: Manage to-do list tasks including add, edit, delete, toggle completion, and prevent duplicates.

**Public Interface**:
```javascript
TaskModule = {
  init(): void
  addTask(text: string): boolean
  editTask(id: string, newText: string): void
  deleteTask(id: string): void
  toggleTask(id: string): void
  getTasks(): Task[]
  renderTasks(): void
}
```

**Data Structure**:
```javascript
Task = {
  id: string,        // Unique identifier (timestamp-based)
  text: string,      // Task description
  completed: boolean, // Completion status
  createdAt: number  // Timestamp
}
```

**Key Methods**:
- `addTask(text)`: Creates new task if not duplicate, saves to storage, returns success
- `editTask(id, newText)`: Updates task text, saves to storage
- `deleteTask(id)`: Removes task, saves to storage
- `toggleTask(id)`: Flips completion status, saves to storage
- `renderTasks()`: Updates DOM with current task list

**Duplicate Prevention**: Before adding, checks if task text (trimmed, case-insensitive) matches any existing task.

### TimerModule

**Responsibility**: Implement focus timer with configurable duration, start/stop/reset controls.

**Public Interface**:
```javascript
TimerModule = {
  init(): void
  start(): void
  stop(): void
  reset(): void
  setDuration(minutes: number): void
  tick(): void
}
```

**State**:
```javascript
TimerState = {
  duration: number,      // Total duration in seconds
  remaining: number,     // Remaining time in seconds
  isRunning: boolean,    // Timer active status
  intervalId: number | null // setInterval reference
}
```

**Key Methods**:
- `init()`: Loads saved duration (default 25 minutes), sets up event listeners
- `start()`: Begins countdown, updates display every second
- `stop()`: Pauses countdown, preserves remaining time
- `reset()`: Stops timer and restores to full duration
- `tick()`: Decrements remaining time, checks for completion, updates display

**Completion Notification**: When timer reaches zero, displays browser notification (if permitted) or alert, plays audio cue.

### LinksModule

**Responsibility**: Manage quick links for frequently visited websites.

**Public Interface**:
```javascript
LinksModule = {
  init(): void
  addLink(name: string, url: string): boolean
  deleteLink(id: string): void
  getLinks(): Link[]
  renderLinks(): void
  validateURL(url: string): boolean
}
```

**Data Structure**:
```javascript
Link = {
  id: string,    // Unique identifier
  name: string,  // Display name
  url: string    // Website URL
}
```

**Key Methods**:
- `addLink(name, url)`: Validates URL, creates link, saves to storage
- `deleteLink(id)`: Removes link, saves to storage
- `validateURL(url)`: Checks URL format using regex pattern
- `renderLinks()`: Updates DOM with current links list

**URL Validation**: Accepts http://, https://, and protocol-relative URLs. Rejects malformed URLs.

### ThemeModule

**Responsibility**: Toggle between light and dark themes, persist preference.

**Public Interface**:
```javascript
ThemeModule = {
  init(): void
  toggle(): void
  setTheme(theme: 'light' | 'dark'): void
  getCurrentTheme(): string
}
```

**Key Methods**:
- `init()`: Loads saved theme (default 'light'), applies to document
- `toggle()`: Switches between light and dark, saves preference
- `setTheme(theme)`: Applies theme by adding/removing CSS class on document root

**Implementation**: Uses CSS custom properties (variables) for colors, toggles `.dark-theme` class on `<html>` element.

## Data Models

### Local Storage Schema

All data is stored as JSON strings in Local Storage with the following keys:

**tasks** (Array of Task objects):
```json
[
  {
    "id": "1234567890123",
    "text": "Complete project documentation",
    "completed": false,
    "createdAt": 1234567890123
  }
]
```

**links** (Array of Link objects):
```json
[
  {
    "id": "1234567890124",
    "name": "GitHub",
    "url": "https://github.com"
  }
]
```

**theme** (String):
```json
"dark"
```

**customName** (String):
```json
"Alex"
```

**pomodoroDuration** (Number, in minutes):
```json
25
```

### State Management

Each module maintains its own internal state and is responsible for:
1. Loading initial state from Local Storage on init
2. Updating state in response to user actions
3. Persisting state changes to Local Storage
4. Rendering UI to reflect current state

State updates follow this pattern:
```javascript
// 1. Update in-memory state
this.state.tasks.push(newTask);

// 2. Persist to storage
StorageManager.set('tasks', this.state.tasks);

// 3. Update UI
this.renderTasks();
```


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Time-based greeting correctness

*For any* hour of the day (0-23), the greeting function SHALL return the appropriate greeting: "morning" for hours 5-11, "afternoon" for hours 12-16, "evening" for hours 17-20, and "night" for hours 21-23 and 0-4.

**Validates: Requirements 1.4, 1.5, 1.6, 1.7**

### Property 2: Custom name inclusion in greeting

*For any* non-empty custom name string, when configured, the greeting message SHALL contain that exact name.

**Validates: Requirements 1.8**

### Property 3: Task addition increases list size

*For any* valid task text that doesn't already exist in the task list, adding the task SHALL increase the task list length by exactly one and the new task SHALL appear in the list.

**Validates: Requirements 2.1**

### Property 4: Duplicate task prevention

*For any* task text that already exists in the task list (ignoring case and whitespace differences), attempting to add a duplicate SHALL be rejected and the task list SHALL remain unchanged.

**Validates: Requirements 2.2**

### Property 5: Task toggle idempotence

*For any* task, toggling its completion status twice SHALL return it to its original completion state.

**Validates: Requirements 2.3**

### Property 6: Task edit preserves identity

*For any* task and any new valid text, editing the task SHALL preserve the task's ID and creation timestamp while updating only the text field.

**Validates: Requirements 2.4**

### Property 7: Task deletion removes from list

*For any* task in the task list, deleting that task SHALL decrease the list length by exactly one and the task SHALL no longer appear in the list.

**Validates: Requirements 2.5**

### Property 8: Task serialization round-trip

*For any* valid task list, serializing to Local Storage and then deserializing SHALL produce an equivalent task list with all tasks preserving their id, text, completed status, and createdAt timestamp.

**Validates: Requirements 2.6, 2.7**

### Property 9: Task reordering preserves all tasks

*For any* task list and any valid reordering operation, all tasks SHALL remain in the list (no tasks added or removed), only their positions SHALL change.

**Validates: Requirements 2.8**

### Property 10: Custom timer duration configuration

*For any* valid duration value (positive integer representing minutes), configuring the Pomodoro duration SHALL result in the timer initializing with that duration in seconds.

**Validates: Requirements 3.2**

### Property 11: Timer reset returns to configured duration

*For any* timer state (running, paused, or stopped) and any configured duration, resetting the timer SHALL set the remaining time equal to the configured duration.

**Validates: Requirements 3.6**

### Property 12: Timer duration persistence round-trip

*For any* valid Pomodoro duration value, saving to Local Storage and then retrieving SHALL produce the same duration value.

**Validates: Requirements 3.8**

### Property 13: Quick link addition increases list size

*For any* valid link name and URL, adding the link SHALL increase the links list length by exactly one and the new link SHALL appear in the list.

**Validates: Requirements 4.1**

### Property 14: Quick link deletion removes from list

*For any* link in the links list, deleting that link SHALL decrease the list length by exactly one and the link SHALL no longer appear in the list.

**Validates: Requirements 4.3**

### Property 15: Quick link serialization round-trip

*For any* valid links list, serializing to Local Storage and then deserializing SHALL produce an equivalent links list with all links preserving their id, name, and url fields.

**Validates: Requirements 4.4, 4.5**

### Property 16: URL validation rejects invalid formats

*For any* string that doesn't match valid URL patterns (missing protocol, invalid characters, malformed structure), the URL validation function SHALL return false and prevent link creation.

**Validates: Requirements 4.6**

### Property 17: Theme toggle idempotence

*For any* theme state (light or dark), toggling the theme twice SHALL return to the original theme state.

**Validates: Requirements 5.2**

### Property 18: Theme persistence round-trip

*For any* valid theme value (light or dark), saving to Local Storage and then retrieving SHALL produce the same theme value.

**Validates: Requirements 5.4, 5.5**

