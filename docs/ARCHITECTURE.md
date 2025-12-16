# Architecture Documentation

## System Overview

This platform follows a **compiler pipeline architecture** for converting Figma designs to Flutter code.

```
Figma API → Parser → Generator → Output
```

### Pipeline Stages

1. **Input Stage**: Figma file fetched via API
2. **Lexical Analysis**: Design tokens extracted
3. **Syntactic Analysis**: Layout tree parsed
4. **Semantic Analysis**: Components classified
5. **Code Generation**: Flutter files generated
6. **Packaging**: ZIP export

---

## Backend Architecture

### Module Structure

```
backend/src/
├── auth/          # JWT authentication
├── database/      # TypeORM entities
├── figma/         # Figma API integration
├── parser/        # Design token extraction
│   ├── token-parser.service.ts
│   ├── layout-mapper.service.ts
│   └── component-classifier.service.ts
├── generator/     # Flutter code generation
│   ├── flutter-code-generator.service.ts
│   ├── bloc-generator.service.ts
│   ├── theme-generator.service.ts
│   └── widget-generator.service.ts
└── jobs/          # Async job processing
    ├── jobs.service.ts
    └── code-generation.processor.ts
```

### Key Design Patterns

#### 1. Template Method Pattern
Used in code generation:
```typescript
generateFlutterProject(figmaJson) {
  parseTokens()
  createStructure()
  generateTheme()
  generateBLoC()
  generateWidgets()
  generatePubspec()
  packageZIP()
}
```

#### 2. Strategy Pattern
Used for layout mapping:
```typescript
mapNodeToWidget(node) {
  switch (node.type) {
    case 'FRAME': return mapFrame(node)
    case 'TEXT': return mapText(node)
    case 'RECTANGLE': return mapShape(node)
  }
}
```

#### 3. Worker Pattern
Used for async jobs (BullMQ):
```typescript
@Processor('code-generation')
class CodeGenerationProcessor {
  @Process('generate')
  async handleGeneration(job) { ... }
}
```

---

## Parser Module

### Token Parser Service

**Responsibility**: Extract design tokens from Figma JSON

**Algorithm**:
1. Traverse Figma node tree
2. Collect style definitions
3. Deduplicate values
4. Convert to Flutter-compatible format

**Example**:
```typescript
extractColors(figmaJson) {
  // From styles
  for (const style of figmaJson.styles) {
    if (style.styleType === 'FILL') {
      colors.push(rgbaToHex(style.color))
    }
  }
  
  // From node fills (frequency-based)
  traverseNodes(node => {
    if (node.fills) {
      countColors(node.fills)
    }
  })
}
```

### Layout Mapper Service

**Responsibility**: Map Figma layouts to Flutter widgets

**Mapping Rules**:

| Figma | Flutter |
|-------|---------|
| Frame + layoutMode=VERTICAL | Column |
| Frame + layoutMode=HORIZONTAL | Row |
| Frame + layoutMode=NONE | Stack |
| Padding properties | Padding widget |
| itemSpacing | SizedBox between children |

**Example**:
```typescript
mapFrame(node) {
  if (node.layoutMode === 'VERTICAL') {
    return {
      type: 'Column',
      properties: {
        mainAxisAlignment: mapAlignment(node),
        crossAxisAlignment: mapCrossAlignment(node)
      },
      children: node.children.map(mapNodeToWidget)
    }
  }
}
```

### Component Classifier Service

**Responsibility**: Detect semantic UI components using heuristics

**Detection Rules**:

**Button Detection** (confidence threshold: 0.7):
- Name contains "button" (+0.4)
- Has background fill (+0.2)
- Has text child (+0.3)
- Has rounded corners (+0.1)

**TextField Detection**:
- Name contains "input" (+0.5)
- Has stroke/border (+0.3)
- Has placeholder text (+0.2)

**Card Detection**:
- Name contains "card" (+0.4)
- Has shadow effect (+0.2)
- Has image child (+0.2)
- Has text child (+0.2)

---

## Generator Module

### Flutter Code Generator

**Orchestrator service** that coordinates generation pipeline.

**Process**:
```typescript
async generateFlutterProject(figmaJson, options) {
  // 1. Parse tokens
  const tokens = tokenParser.parseTokens(figmaJson)
  
  // 2. Create structure
  await createProjectStructure(projectPath)
  
  // 3. Generate theme files
  await themeGenerator.generateThemeFiles(tokens, projectPath)
  
  // 4. Generate BLoC
  await blocGenerator.generateBlocFiles(featureName, projectPath)
  
  // 5. Generate widgets
  await widgetGenerator.generateWidgets(rootNode, featureName, projectPath)
  
  // 6. Generate meta files
  await generatePubspec(projectName, projectPath)
  await generateMain(featureName, projectPath)
  
  return projectPath
}
```

### BLoC Generator

**Template-based generation** following BLoC pattern:

**Files generated**:
1. `*_event.dart` - Empty event classes
2. `*_state.dart` - Empty state classes
3. `*_bloc.dart` - BLoC with TODO handlers

**Critical constraint**: NO business logic generated

**Example output**:
```dart
class LoginBloc extends Bloc<LoginEvent, LoginState> {
  LoginBloc() : super(LoginInitial()) {
    on<LoginSubmitted>(_onSubmit);
  }

  Future<void> _onSubmit(
    LoginSubmitted event,
    Emitter<LoginState> emit,
  ) async {
    // TODO: Implement login logic
    // TODO: Call authentication repository
    // TODO: Emit LoginSuccess or LoginFailure
  }
}
```

### Theme Generator

**Generates design token files**:

1. `app_colors.dart` - Color palette
2. `app_text_styles.dart` - Typography system
3. `app_spacing.dart` - Spacing scale
4. `app_radius.dart` - Border radius values
5. `app_theme.dart` - ThemeData configuration

**Example**:
```dart
class AppColors {
  static const primary = Color(0xFF6200EE);
  static const color1 = Color(0xFFFF5722);
  static const color2 = Color(0xFF2196F3);
}
```

### Widget Generator

**Converts FlutterWidget tree to Dart code**:

**Algorithm**:
```typescript
widgetToCode(widget, indent) {
  switch (widget.type) {
    case 'Column':
      return generateColumnRow('Column', widget.properties, widget.children, indent)
    case 'Text':
      return generateText(widget.properties, indent)
    case 'Container':
      return generateContainer(widget.properties, indent)
  }
}
```

**Code formatting**:
- Proper indentation
- Multi-line parameters
- Trailing commas for Flutter formatting

---

## Jobs Module

### Async Job Processing

**Technology**: BullMQ (Redis-based queue)

**Job States**:
1. `pending` - Created, waiting for worker
2. `processing` - Worker executing
3. `completed` - Success, ZIP ready
4. `failed` - Error occurred

**Worker Implementation**:
```typescript
@Process('generate')
async handleGeneration(job: Job) {
  const { jobId, figmaFileId, projectName } = job.data
  
  try {
    // Fetch Figma file
    updateProgress(10)
    
    // Generate project
    updateProgress(70)
    
    // Create ZIP
    updateProgress(90)
    
    // Mark complete
    updateProgress(100)
  } catch (error) {
    markFailed(error)
  }
}
```

**Progress Tracking**:
- 0-10%: Job initialization
- 10-30%: Figma file fetched
- 30-70%: Code generation
- 70-90%: ZIP packaging
- 90-100%: Finalization

---

## Database Schema

### Tables

**users**
- id (uuid, PK)
- email (unique)
- name
- figmaUserId
- isActive
- timestamps

**figma_files**
- id (uuid, PK)
- fileKey (indexed)
- fileName
- rawJson (jsonb)
- parsedTokens (jsonb)
- lastSyncedAt
- userId (FK)
- timestamps

**generation_jobs**
- id (uuid, PK)
- status (enum)
- progress (int)
- errorMessage
- generationOptions (jsonb)
- outputPath
- startedAt
- completedAt
- userId (FK)
- figmaFileId (FK)
- timestamps

**figma_tokens**
- id (uuid, PK)
- accessToken (encrypted)
- refreshToken (encrypted)
- expiresAt
- isActive
- userId (FK)
- timestamps

---

## Frontend Architecture

### Component Structure

```
src/
├── app/
│   ├── layout.tsx       # Root layout
│   └── page.tsx         # Home page
├── components/
│   ├── Header.tsx       # Navigation
│   ├── FileInput.tsx    # File submission form
│   ├── JobTracker.tsx   # Real-time progress
│   └── Features.tsx     # Feature showcase
├── lib/
│   ├── api.ts           # API client
│   └── utils.ts         # Utilities
└── types/
    └── index.ts         # TypeScript types
```

### State Management

**Polling strategy** for job status:
```typescript
useEffect(() => {
  fetchJob()
  const interval = setInterval(fetchJob, 2000)
  
  return () => clearInterval(interval)
}, [jobId])
```

**Future enhancement**: WebSocket for real-time updates

---

## API Endpoints

### Figma Module

**POST /api/figma/fetch**
- Body: `{ fileKey, fileUrl }`
- Returns: Stored Figma file record

### Jobs Module

**POST /api/jobs**
- Body: `{ figmaFileId, projectName, featureName }`
- Returns: Job ID and initial status

**GET /api/jobs/:jobId**
- Returns: Job status, progress, error (if any)

**GET /api/jobs**
- Returns: All jobs for user

**GET /api/jobs/:jobId/download**
- Returns: ZIP file stream

---

## Code Generation Rules

### Design Token Usage

**MUST**:
- Extract ALL colors, fonts, spacing from Figma
- Generate dedicated token files
- Reference tokens in widgets

**MUST NOT**:
- Hard-code color values in widgets
- Use magic numbers for spacing
- Inline text styles

### BLoC Generation

**MUST**:
- Generate event classes (empty)
- Generate state classes (empty)
- Generate BLoC with TODO comments
- Use `flutter_bloc` package

**MUST NOT**:
- Generate API calls
- Generate validation logic
- Generate business rules

### Widget Generation

**MUST**:
- Use Auto Layout → Column/Row mapping
- Add SizedBox for spacing
- Reference AppColors, AppTextStyles
- Generate readable, formatted code

**MUST NOT**:
- Use hard-coded values
- Generate event handlers
- Make navigation assumptions

---

## Testing Strategy

### Backend Tests

**Unit tests**:
- Token parser logic
- Layout mapper rules
- Component classification

**Integration tests**:
- Full generation pipeline
- Job processing
- ZIP creation

### Frontend Tests

**Component tests**:
- FileInput form validation
- JobTracker polling
- Download functionality

---

## Performance Considerations

### Optimization Points

1. **Figma API caching**: Store raw JSON, avoid redundant fetches
2. **Token deduplication**: Remove duplicate colors/spacing values
3. **Parallel file generation**: Generate theme files concurrently
4. **Streaming ZIP**: Don't load entire ZIP in memory

### Scalability

**Current architecture supports**:
- Multiple concurrent jobs (BullMQ workers)
- Horizontal scaling (stateless API)
- Job retry logic

**Future enhancements**:
- Job priority queues
- Redis caching layer
- CDN for ZIP downloads

---

## Security Considerations

1. **Figma tokens**: Encrypt at rest (TODO: implement)
2. **JWT authentication**: Secure API endpoints
3. **File size limits**: Max 100MB Figma files
4. **Rate limiting**: 100 requests/min per user
5. **Input validation**: Sanitize file keys, project names

---

## Deployment

### Environment Variables

**Backend**:
```bash
DATABASE_URL=postgresql://...
REDIS_URL=redis://...
FIGMA_CLIENT_ID=...
FIGMA_CLIENT_SECRET=...
JWT_SECRET=...
```

**Frontend**:
```bash
NEXT_PUBLIC_API_URL=https://api.yourdomain.com
```

### Docker Compose

```yaml
services:
  postgres:
    image: postgres:14
  redis:
    image: redis:6
  backend:
    build: ./backend
  frontend:
    build: ./frontend
```

---

## Future Enhancements

### Phase 2
- [ ] Dark theme support detection
- [ ] Responsive breakpoint generation
- [ ] Animation/transition mapping

### Phase 3
- [ ] Component library generation
- [ ] Storybook-style preview
- [ ] Design system documentation

### Phase 4
- [ ] CI/CD integration
- [ ] Version control tracking
- [ ] Diff viewer for regeneration

---

## References

- [Figma API Docs](https://www.figma.com/developers/api)
- [flutter_bloc Docs](https://bloclibrary.dev)
- [Flutter Architecture](https://docs.flutter.dev/app-architecture)
- [Design Tokens](https://www.w3.org/community/design-tokens/)
- [Code Generation Patterns](https://martinfowler.com/articles/code-generation.html)
