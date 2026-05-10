# FLARE Node - App.tsx Refactoring Plan

## Current State
- **File**: `/workspace/src/App.tsx`
- **Size**: 1834 lines (exceeds recommended 200-300 lines)
- **Issues**: Monolithic component with mixed concerns (state management, UI rendering, business logic)

## Priority 1: Split App.tsx into Smaller Components ✅ IN PROGRESS

### Phase 1: Create Component Structure
Created directory structure:
```
src/app/
├── components/
│   ├── index.ts              # Barrel exports
│   ├── MainLayout.tsx        # Main layout wrapper (sidebar, header, nav)
│   └── views/
│       ├── StudentHomeView.tsx
│       ├── TeacherHomeView.tsx
│       ├── QuestMapView.tsx
│       ├── HiveChatView.tsx
│       ├── VaultView.tsx
│       ├── LeaderboardView.tsx
│       ├── AvatarCustomizationView.tsx
│       ├── ForgeView.tsx
│       ├── GuideGradingView.tsx
│       ├── AnalyticsView.tsx
│       ├── QuestionBankView.tsx
│       └── SOSView.tsx
├── hooks/                    # Custom hooks for app-level logic
├── layouts/                  # Layout components
├── routes.ts                 # Route definitions
└── types.ts                  # Shared type definitions (already exists)
```

### Phase 2: Extracted Components Status

#### ✅ Completed:
1. **MainLayout.tsx** (244 lines)
   - Sidebar navigation (desktop)
   - Mobile bottom navigation
   - Header bar with user profile
   - Language toggle
   - Mode toggle (teacher/student)

2. **StudentHomeView.tsx** (135 lines)
   - Welcome section
   - Stats overview cards
   - Mascot & evolution display
   - Active quests grid

#### 🔄 Next Steps:
3. **TeacherHomeView.tsx** - Extract from lines 737-753
4. **QuestMapView.tsx** - Extract from lines 977-1103
5. **HiveChatView.tsx** - Extract from lines 1105-1171
6. **VaultView.tsx** - Extract from lines 1321-1383
7. **LeaderboardView.tsx** - Extract from lines 1475-1541
8. **AvatarCustomizationView.tsx** - Extract from lines 1384-1474
9. **ForgeView.tsx** - Extract from lines 1542-1760
10. **GuideGradingView.tsx** - Extract from lines 1172-1320
11. **AnalyticsView.tsx** - Extract from lines 782-840
12. **QuestionBankView.tsx** - Extract from lines 841-924
13. **SOSView.tsx** - Extract from lines 925-976

### Phase 3: Extract Custom Hooks

Create `/workspace/src/app/hooks/useAppNavigation.ts`:
```typescript
// Handle tab navigation, mode switching, language changes
```

Create `/workspace/src/app/hooks/useAppActions.ts`:
```typescript
// Handle quest actions, grading, purchases, etc.
```

### Phase 4: Update App.tsx

After extraction, App.tsx should look like:
```typescript
// ~150-200 lines total
import { MainLayout } from './app/components/MainLayout';
import { StudentHomeView, TeacherHomeView, ... } from './app/components/views';
import { useAppNavigation } from './app/hooks/useAppNavigation';
import { useAppActions } from './app/hooks/useAppActions';

export default function App() {
  // Auth state
  // Custom hooks (useUserStats, useHiveChat, useQuests, etc.)
  
  // Navigation hook
  const { activeTab, viewMode, lang, handleTabChange, handleToggleMode } = useAppNavigation();
  
  // Actions hook
  const { handleStartQuest, handleCompleteQuest, handleGradeSubmission, ... } = useAppActions();
  
  // Render
  return (
    <MainLayout {...layoutProps}>
      {activeTab === 'home' && (
        viewMode === 'teacher' 
          ? <TeacherHomeView {...props} />
          : <StudentHomeView {...props} />
      )}
      {activeTab === 'quests' && <QuestMapView {...props} />}
      {/* etc. */}
    </MainLayout>
  );
}
```

## Benefits of This Refactoring

1. **Maintainability**: Each component has single responsibility
2. **Testability**: Smaller units are easier to test
3. **Performance**: Enable code splitting and lazy loading
4. **Collaboration**: Multiple developers can work on different views
5. **Readability**: Clear separation of concerns
6. **Reusability**: Components can be reused in other parts of the app

## Estimated Line Count After Refactoring

| File | Estimated Lines |
|------|----------------|
| App.tsx | ~200 |
| MainLayout.tsx | ~244 |
| StudentHomeView.tsx | ~135 |
| TeacherHomeView.tsx | ~100 |
| QuestMapView.tsx | ~150 |
| HiveChatView.tsx | ~120 |
| VaultView.tsx | ~100 |
| LeaderboardView.tsx | ~120 |
| AvatarCustomizationView.tsx | ~150 |
| ForgeView.tsx | ~200 |
| GuideGradingView.tsx | ~180 |
| AnalyticsView.tsx | ~100 |
| QuestionBankView.tsx | ~120 |
| SOSView.tsx | ~80 |
| **Total** | **~2099** (but properly organized!) |

## Next Priority Items

After completing Priority 1 (component splitting):

2. **Add proper TypeScript types** (eliminate `any`)
   - Replace `useState<any>` with proper interfaces
   - Type all handler functions
   - Add generics where appropriate

3. **Set up testing infrastructure**
   - Install Vitest + React Testing Library
   - Write tests for extracted components
   - Target 60% code coverage

4. **Add error boundaries**
   - Create ErrorBoundary component
   - Wrap each view with error handling
   - Add retry logic

5. **Implement proper routing**
   - Install React Router or TanStack Router
   - Replace state-based tabs with URL routes
   - Enable deep linking

## Implementation Checklist

- [x] Create directory structure
- [x] Create MainLayout component
- [x] Create StudentHomeView component
- [ ] Create remaining 11 view components
- [ ] Create custom hooks for navigation and actions
- [ ] Update App.tsx to use extracted components
- [ ] Test all functionality works correctly
- [ ] Remove unused imports from App.tsx
- [ ] Add barrel exports for clean imports
