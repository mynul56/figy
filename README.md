# Figma → Flutter (BLoC) Code Generation Platform

A production-grade SaaS platform that converts Figma designs into maintainable Flutter projects using BLoC pattern and Clean Architecture.

## 🎯 System Overview

This platform extracts design tokens, components, and layouts from Figma files and generates:
- **Complete Flutter projects** with Clean Architecture
- **BLoC state management** scaffolding
- **Design tokens** (colors, typography, spacing)
- **Human-readable, production-ready code**

### What This Platform Does
✅ Extracts Figma design tokens (colors, typography, spacing, etc.)  
✅ Maps Auto Layout to Flutter widgets (Column, Row, Stack)  
✅ Generates BLoC files with empty handlers and TODO comments  
✅ Creates Clean Architecture folder structure  
✅ Exports downloadable Flutter project ZIP  

### What This Platform Does NOT Do
❌ Generate business logic or API calls  
❌ Make assumptions about app behavior  
❌ Create production-ready logic (only UI scaffolding)  

---

## 🏗️ Architecture

```
┌─────────────────┐
│   Next.js Web   │ ← User uploads Figma URL
└────────┬────────┘
         │
         ↓
┌─────────────────┐
│  NestJS Backend │ ← OAuth2, API, Code Gen
└────────┬────────┘
         │
         ↓
┌─────────────────┐
│  Figma API      │ ← Fetch design files
└────────┬────────┘
         │
         ↓
┌─────────────────┐
│ Design Parser   │ ← Extract tokens
└────────┬────────┘
         │
         ↓
┌─────────────────┐
│ Code Generator  │ ← Template-based generation
└────────┬────────┘
         │
         ↓
┌─────────────────┐
│  ZIP Export     │ ← Download Flutter project
└─────────────────┘
```

---

## 📁 Project Structure

```
/
├── frontend/          # Next.js + TailwindCSS
│   ├── src/
│   │   ├── app/       # App Router pages
│   │   ├── components/
│   │   ├── lib/       # API clients, utils
│   │   └── types/
│   └── package.json
│
├── backend/           # NestJS + TypeScript
│   ├── src/
│   │   ├── figma/     # Figma API integration
│   │   ├── parser/    # Design token extraction
│   │   ├── generator/ # Flutter code generation
│   │   ├── jobs/      # BullMQ workers
│   │   └── database/  # PostgreSQL entities
│   └── package.json
│
├── shared/            # Shared TypeScript types
│   └── types/
│
└── README.md
```

---

## 🚀 Tech Stack

### Frontend
- **Next.js 14+** (App Router)
- **TailwindCSS** for styling
- **TypeScript** strict mode
- **OAuth2** for Figma authentication

### Backend
- **NestJS** (TypeScript framework)
- **PostgreSQL** (database)
- **Redis + BullMQ** (async job queue)
- **Figma REST API** integration
- **EJS/Mustache** templates for code generation

### Generated Flutter Output
- **Flutter ≥ 3.x**
- **flutter_bloc** for state management
- **equatable** for value equality
- **Clean Architecture** structure

---

## 📚 Key References

- [Figma API Documentation](https://www.figma.com/developers/api)
- [Figma OAuth Guide](https://www.figma.com/developers/docs/oauth/)
- [Flutter Architecture Guide](https://docs.flutter.dev/app-architecture)
- [flutter_bloc Documentation](https://bloclibrary.dev/#/)
- [W3C Design Tokens](https://www.w3.org/community/design-tokens/)
- [Code Generation Best Practices](https://martinfowler.com/articles/code-generation.html)

---

## 🔧 Setup Instructions

### Prerequisites
- Node.js ≥ 18.x
- PostgreSQL ≥ 14
- Redis ≥ 6
- Figma account with API access

### Environment Variables

**Backend (.env)**
```env
DATABASE_URL=postgresql://user:password@localhost:5432/figma_flutter
REDIS_URL=redis://localhost:6379
FIGMA_CLIENT_ID=your_client_id
FIGMA_CLIENT_SECRET=your_client_secret
FIGMA_REDIRECT_URI=http://localhost:3001/auth/figma/callback
JWT_SECRET=your_jwt_secret
PORT=3001
```

**Frontend (.env.local)**
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_FIGMA_CLIENT_ID=your_client_id
```

### Installation

1. **Clone and install dependencies**
```bash
npm install
```

2. **Setup database**
```bash
cd backend
npm run migration:run
```

3. **Start Redis**
```bash
redis-server
```

4. **Run development servers**
```bash
# Terminal 1 - Backend
cd backend
npm run start:dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

5. **Access the application**
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001

---

## 🎨 Generated Flutter Project Structure

```
output_project/
├── lib/
│   ├── core/
│   │   ├── theme/
│   │   │   ├── app_colors.dart       # Extracted color tokens
│   │   │   ├── app_text_styles.dart  # Typography tokens
│   │   │   ├── app_spacing.dart      # Spacing system
│   │   │   ├── app_radius.dart       # Border radius tokens
│   │   │   └── app_theme.dart        # ThemeData configuration
│   │   ├── constants/
│   │   └── utils/
│   │
│   ├── features/
│   │   └── <feature_name>/
│   │       ├── bloc/
│   │       │   ├── *_bloc.dart       # BLoC implementation
│   │       │   ├── *_event.dart      # Events (empty)
│   │       │   └── *_state.dart      # States (empty)
│   │       ├── view/
│   │       │   └── *_screen.dart     # Screen widgets
│   │       └── widgets/              # Reusable widgets
│   │
│   └── main.dart
│
├── assets/
│   ├── images/                       # Exported images
│   └── icons/                        # Exported icons
│
├── pubspec.yaml                      # Dependencies
└── README.md
```

---

## 🧩 Design Token Mapping

### Figma → Flutter
| Figma Concept | Flutter Output |
|---------------|----------------|
| Color Styles | `AppColors` class |
| Text Styles | `AppTextStyles` class |
| Spacing (Auto Layout) | `AppSpacing` constants |
| Corner Radius | `AppRadius` constants |
| Vertical Auto Layout | `Column` widget |
| Horizontal Auto Layout | `Row` widget |
| Padding | `Padding` widget |
| Fixed positioning | `Stack` + `Positioned` |

---

## 🔄 Generation Pipeline

```
1. Figma File URL Input
   ↓
2. OAuth2 Authentication
   ↓
3. Fetch Figma JSON (GET /v1/files/{key})
   ↓
4. Store raw JSON in PostgreSQL
   ↓
5. Extract Design Tokens (colors, typography, spacing)
   ↓
6. Parse Layout Tree (Auto Layout → Flutter widgets)
   ↓
7. Classify Components (heuristic-based detection)
   ↓
8. Generate Flutter Files (EJS templates)
   ↓
9. Export Assets (Figma Images API)
   ↓
10. Package as ZIP
   ↓
11. Download Complete Flutter Project
```

---

## 🛡️ Hard Constraints

### ❌ What We Never Generate
- Business logic
- API calls or network code
- Form validation logic
- Database queries
- Authentication logic

### ✅ What We Always Generate
- UI widgets referencing design tokens
- BLoC scaffolding with TODO comments
- Theme configuration
- Asset references
- Clean Architecture folder structure

---

## 📊 Job Queue System

Generation is asynchronous using BullMQ:

**Job States:**
- `pending` - Job created, waiting for worker
- `processing` - Worker actively generating code
- `completed` - ZIP file ready for download
- `failed` - Error occurred (with details)

**Frontend Tracking:**
- WebSocket or polling for real-time updates
- Progress percentage display
- Error handling with retry option

---

## 🎯 BLoC Generation Rules

### Generated BLoC Example

```dart
// ✅ GENERATED
class LoginBloc extends Bloc<LoginEvent, LoginState> {
  LoginBloc() : super(LoginInitial()) {
    on<LoginSubmitted>(_onSubmit);
  }

  void _onSubmit(
    LoginSubmitted event,
    Emitter<LoginState> emit,
  ) {
    // TODO: Implement login logic
    // TODO: Call authentication repository
    // TODO: Emit LoginSuccess or LoginFailure
  }
}
```

### Never Generated
```dart
// ❌ NEVER GENERATED
Future<void> _onSubmit(event, emit) async {
  try {
    final user = await authRepo.login(event.email, event.password);
    emit(LoginSuccess(user));
  } catch (e) {
    emit(LoginFailure(e.toString()));
  }
}
```

---

## 🧪 Quality Checks

Every generated Flutter project must:

- ✅ Run without errors: `flutter pub get`
- ✅ Pass static analysis: `flutter analyze`
- ✅ Be formatted correctly: `dart format .`
- ✅ Contain TODO markers for developers
- ✅ Have human-readable, idiomatic code

---

## 🔐 Security Considerations

- Figma tokens stored encrypted (AES-256)
- OAuth2 tokens refreshed automatically
- User data isolated per account
- Rate limiting on API endpoints
- Input validation on file URLs

---

## 📈 Comparison with Existing Tools

| Feature | FlutterFlow | Locofy | Anima | **Our Platform** |
|---------|-------------|--------|-------|------------------|
| BLoC Pattern | ❌ | ❌ | ❌ | ✅ |
| Clean Architecture | ❌ | Partial | ❌ | ✅ |
| Design Tokens | ✅ | ✅ | ✅ | ✅ |
| Editable Output | ❌ | ✅ | ✅ | ✅ |
| Business Logic | ⚠️ | ⚠️ | ❌ | ❌ (intentional) |

---

## 📝 Development Roadmap

### Phase 1: Core Infrastructure ✅
- Monorepo setup
- NestJS backend with PostgreSQL
- Next.js frontend with TailwindCSS
- Figma OAuth integration

### Phase 2: Design Token Extraction ⏳
- Color extraction
- Typography parsing
- Spacing system
- Border radius mapping

### Phase 3: Layout Mapping Engine ⏳
- Auto Layout → Flutter widgets
- Stack positioning for absolute layouts
- Component classification heuristics

### Phase 4: Code Generation ⏳
- EJS template system
- BLoC file generation
- Theme file generation
- Widget tree generation

### Phase 5: Asset Pipeline ⏳
- Figma Images API integration
- SVG/PNG export
- Flutter asset configuration

### Phase 6: Job Queue & Export ⏳
- BullMQ workers
- Progress tracking
- ZIP packaging
- Download endpoint

---

## 🤝 Contributing

This is a production-grade system. Follow these principles:

1. **Correctness over speed** - Accurate generation is priority #1
2. **Extensibility over features** - Design for future enhancements
3. **Readability over cleverness** - Code must be maintainable
4. **Testing over deployment** - Every module needs tests

---

## 📄 License

MIT License - See LICENSE file for details

---

## 🙏 Acknowledgments

- [Figma Developer Community](https://www.figma.com/developers)
- [Flutter Team](https://flutter.dev)
- [BLoC Library](https://bloclibrary.dev)
- [Martin Fowler's Code Generation Articles](https://martinfowler.com/articles/code-generation.html)

---

## 📞 Support

For questions or issues:
- Open an issue on GitHub
- Check documentation at `/docs`
- Review architecture diagrams in `/docs/architecture`

---

**Built with ❤️ following Clean Architecture and compiler design principles**
