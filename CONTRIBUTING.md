# Contributing to Figma → Flutter Generator

Thank you for your interest in contributing! This guide will help you get started.

## Table of Contents
- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Workflow](#development-workflow)
- [Code Standards](#code-standards)
- [Testing Guidelines](#testing-guidelines)
- [Pull Request Process](#pull-request-process)
- [Architecture Guidelines](#architecture-guidelines)

---

## Code of Conduct

### Our Standards
- Be respectful and inclusive
- Accept constructive criticism
- Focus on what's best for the community
- Show empathy towards others

### Not Acceptable
- Harassment or discrimination
- Trolling or insulting comments
- Publishing private information
- Unprofessional conduct

---

## Getting Started

### 1. Fork & Clone
```bash
# Fork the repository on GitHub
# Then clone your fork
git clone https://github.com/YOUR_USERNAME/figma-flutter-generator.git
cd figma-flutter-generator

# Add upstream remote
git remote add upstream https://github.com/ORIGINAL/figma-flutter-generator.git
```

### 2. Setup Development Environment
```bash
# Install dependencies
npm install

# Setup database
createdb figma_flutter_db
cd backend && npm run migration:run

# Configure environment
cp backend/.env.example backend/.env
cp frontend/.env.local.example frontend/.env.local
# Edit .env files with your values
```

### 3. Create Feature Branch
```bash
git checkout -b feature/your-feature-name
```

---

## Development Workflow

### Branch Naming Convention
- **Features**: `feature/add-widget-generator`
- **Bug fixes**: `fix/token-parser-crash`
- **Documentation**: `docs/update-setup-guide`
- **Performance**: `perf/optimize-layout-mapper`
- **Refactoring**: `refactor/simplify-bloc-generator`

### Commit Message Format
Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <subject>

<body>

<footer>
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation only
- `style`: Code style (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding tests
- `chore`: Maintenance tasks

**Examples:**
```bash
feat(parser): add shadow effect extraction
fix(generator): resolve spacing token duplication
docs(readme): update installation instructions
test(mapper): add layout mapping unit tests
```

### Daily Workflow
```bash
# 1. Sync with upstream
git fetch upstream
git rebase upstream/main

# 2. Make changes
# ... code ...

# 3. Run tests
npm run test

# 4. Lint code
npm run lint

# 5. Commit
git add .
git commit -m "feat(parser): add shadow extraction"

# 6. Push
git push origin feature/your-feature-name
```

---

## Code Standards

### TypeScript Style

**Use strict typing:**
```typescript
// ✅ Good
function mapNode(node: FigmaNode): FlutterWidget | null {
  return { type: 'Container' };
}

// ❌ Bad
function mapNode(node: any): any {
  return { type: 'Container' };
}
```

**Use interfaces over types:**
```typescript
// ✅ Good
interface ColorToken {
  name: string;
  value: string;
}

// ❌ Avoid (use interface)
type ColorToken = {
  name: string;
  value: string;
};
```

**Use async/await over promises:**
```typescript
// ✅ Good
async function fetchFile(fileKey: string) {
  const response = await apiClient.get(`/files/${fileKey}`);
  return response.data;
}

// ❌ Avoid
function fetchFile(fileKey: string) {
  return apiClient.get(`/files/${fileKey}`)
    .then(response => response.data);
}
```

### React/Next.js Style

**Use functional components:**
```typescript
// ✅ Good
export function FileInput({ onSubmit }: Props) {
  return <form>...</form>;
}

// ❌ Avoid class components
class FileInput extends React.Component {
  render() { return <form>...</form>; }
}
```

**Use TypeScript for props:**
```typescript
// ✅ Good
interface FileInputProps {
  onJobCreated: (jobId: string) => void;
}

export function FileInput({ onJobCreated }: FileInputProps) {
  // ...
}
```

### NestJS Style

**Use dependency injection:**
```typescript
// ✅ Good
@Injectable()
export class FigmaService {
  constructor(
    private httpService: HttpService,
    @InjectRepository(FigmaFile)
    private figmaFileRepository: Repository<FigmaFile>,
  ) {}
}
```

**Use DTOs for validation:**
```typescript
// ✅ Good
export class CreateJobDto {
  @IsString()
  @IsNotEmpty()
  figmaFileId: string;

  @IsString()
  @IsNotEmpty()
  projectName: string;
}
```

---

## Testing Guidelines

### Backend Tests

**Unit Tests:**
```typescript
// token-parser.service.spec.ts
describe('TokenParserService', () => {
  let service: TokenParserService;

  beforeEach(() => {
    service = new TokenParserService();
  });

  it('should extract colors from Figma JSON', () => {
    const figmaJson = { /* mock data */ };
    const tokens = service.parseTokens(figmaJson);
    
    expect(tokens.colors).toHaveLength(5);
    expect(tokens.colors[0]).toHaveProperty('value');
  });

  it('should deduplicate color values', () => {
    // Test deduplication logic
  });
});
```

**Integration Tests:**
```typescript
// figma.service.spec.ts (e2e)
describe('FigmaService (e2e)', () => {
  it('should fetch and store Figma file', async () => {
    const result = await service.fetchFile('test-key', 'user-id');
    expect(result).toHaveProperty('rawJson');
  });
});
```

### Frontend Tests

**Component Tests:**
```typescript
// FileInput.test.tsx
import { render, fireEvent } from '@testing-library/react';
import { FileInput } from './FileInput';

describe('FileInput', () => {
  it('should submit form with valid data', async () => {
    const onJobCreated = jest.fn();
    const { getByLabelText, getByText } = render(
      <FileInput onJobCreated={onJobCreated} />
    );

    fireEvent.change(getByLabelText('Figma URL'), {
      target: { value: 'https://figma.com/file/abc' },
    });

    fireEvent.click(getByText('Generate'));
    
    await waitFor(() => {
      expect(onJobCreated).toHaveBeenCalled();
    });
  });
});
```

### Test Coverage Goals
- Unit tests: >80%
- Integration tests: Critical paths
- E2E tests: Main user flows

---

## Pull Request Process

### Before Creating PR

1. **Run all checks:**
```bash
npm run lint        # Lint code
npm run test        # Run tests
npm run build       # Verify build
```

2. **Update documentation:**
- Add/update README if needed
- Update ARCHITECTURE.md for design changes
- Add inline code comments

3. **Write meaningful commit messages**

### Creating PR

**Title format:**
```
<type>: Brief description (max 50 chars)
```

**Description template:**
```markdown
## What does this PR do?
Brief description of changes

## Type of change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## How to test
1. Step 1
2. Step 2
3. Expected result

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Comments added where needed
- [ ] Documentation updated
- [ ] Tests added/updated
- [ ] Tests pass
- [ ] No console warnings
```

### Review Process

1. **Automated checks** must pass
2. **Code review** by maintainer
3. **Changes requested** → make updates
4. **Approval** → ready to merge
5. **Merge** by maintainer

### After Merge

```bash
# Sync your fork
git checkout main
git pull upstream main
git push origin main

# Delete feature branch
git branch -d feature/your-feature-name
git push origin --delete feature/your-feature-name
```

---

## Architecture Guidelines

### Adding New Features

**1. Backend Module**
```typescript
// 1. Create module structure
backend/src/new-feature/
├── new-feature.module.ts
├── new-feature.service.ts
├── new-feature.controller.ts
└── dto/
    └── create-feature.dto.ts

// 2. Register in app.module.ts
@Module({
  imports: [NewFeatureModule],
})
export class AppModule {}
```

**2. Frontend Component**
```typescript
// 1. Create component
frontend/src/components/NewComponent.tsx

// 2. Add to page
import { NewComponent } from '@/components/NewComponent';
```

### Design Principles

**SOLID Principles:**
- **S**ingle Responsibility: One class, one purpose
- **O**pen/Closed: Open for extension, closed for modification
- **L**iskov Substitution: Subtypes must be substitutable
- **I**nterface Segregation: Many specific interfaces > one general
- **D**ependency Inversion: Depend on abstractions, not concretions

**DRY (Don't Repeat Yourself):**
```typescript
// ✅ Good: Extract common logic
function extractTokens(node: any) {
  // Reusable logic
}

// ❌ Bad: Duplicated code
function extractColors(node: any) { /* same logic */ }
function extractFonts(node: any) { /* same logic */ }
```

**YAGNI (You Aren't Gonna Need It):**
- Don't add features until needed
- Focus on current requirements
- Refactor when necessary

---

## Common Contribution Areas

### Easy (Good First Issues)
- Documentation improvements
- Typo fixes
- Adding code comments
- Improving error messages
- Adding examples

### Medium
- Adding new design token types
- Improving component classification
- Adding new widget mappings
- UI enhancements
- Performance optimizations

### Advanced
- OAuth2 implementation
- WebSocket for real-time updates
- Advanced layout algorithms
- Animation mapping
- Plugin system

---

## Getting Help

### Resources
- **Documentation**: `/docs` folder
- **Architecture**: `ARCHITECTURE.md`
- **Code examples**: Existing services

### Ask Questions
- Open a GitHub issue with `question` label
- Check existing issues first
- Provide context and examples

### Discuss Ideas
- Open a GitHub discussion
- Propose in an issue before big changes
- Get feedback early

---

## Recognition

Contributors will be:
- Added to CONTRIBUTORS.md
- Mentioned in release notes
- Credited in documentation

---

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

## Thank You! 🎉

Every contribution helps make this project better. Whether it's:
- Reporting bugs
- Fixing typos
- Writing code
- Improving docs
- Suggesting features

**Your effort is appreciated!**

---

**Questions?** Open an issue with the `question` label.  
**Ready to contribute?** Pick an issue labeled `good first issue`.
