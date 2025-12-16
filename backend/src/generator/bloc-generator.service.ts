import { Injectable } from '@nestjs/common';
import * as path from 'path';
import * as fs from 'fs/promises';

/**
 * BLoC Generator Service
 * 
 * Generates BLoC files with empty handlers and TODO comments.
 * 
 * Rules:
 * - Events: Empty classes with TODO
 * - States: Empty classes extending Equatable
 * - BLoC: Empty handlers with TODO comments
 * - NO business logic generated
 * 
 * Reference: https://bloclibrary.dev/#/
 */
@Injectable()
export class BlocGeneratorService {
    /**
     * Generate BLoC files for a feature
     */
    async generateBlocFiles(
        featureName: string,
        projectPath: string,
    ): Promise<void> {
        const blocPath = path.join(
            projectPath,
            'lib',
            'features',
            featureName,
            'bloc',
        );
        await fs.mkdir(blocPath, { recursive: true });

        const pascalName = this.toPascalCase(featureName);

        // Generate event file
        await this.generateEventFile(pascalName, featureName, blocPath);

        // Generate state file
        await this.generateStateFile(pascalName, featureName, blocPath);

        // Generate bloc file
        await this.generateBlocFile(pascalName, featureName, blocPath);
    }

    /**
     * Generate *_event.dart
     */
    private async generateEventFile(
        pascalName: string,
        featureName: string,
        blocPath: string,
    ): Promise<void> {
        const content = `import 'package:equatable/equatable.dart';

/// Events for ${pascalName}Bloc
abstract class ${pascalName}Event extends Equatable {
  const ${pascalName}Event();

  @override
  List<Object?> get props => [];
}

/// TODO: Define your events here
/// Example:
/// class ${pascalName}Started extends ${pascalName}Event {}
/// class ${pascalName}DataLoaded extends ${pascalName}Event {
///   final String data;
///   const ${pascalName}DataLoaded(this.data);
///   @override
///   List<Object?> get props => [data];
/// }

class ${pascalName}Started extends ${pascalName}Event {}
`;

        await fs.writeFile(
            path.join(blocPath, `${featureName}_event.dart`),
            content,
        );
    }

    /**
     * Generate *_state.dart
     */
    private async generateStateFile(
        pascalName: string,
        featureName: string,
        blocPath: string,
    ): Promise<void> {
        const content = `import 'package:equatable/equatable.dart';

/// States for ${pascalName}Bloc
abstract class ${pascalName}State extends Equatable {
  const ${pascalName}State();

  @override
  List<Object?> get props => [];
}

/// Initial state
class ${pascalName}Initial extends ${pascalName}State {}

/// Loading state
class ${pascalName}Loading extends ${pascalName}State {}

/// TODO: Define your states here
/// Example:
/// class ${pascalName}Success extends ${pascalName}State {
///   final String data;
///   const ${pascalName}Success(this.data);
///   @override
///   List<Object?> get props => [data];
/// }
/// 
/// class ${pascalName}Failure extends ${pascalName}State {
///   final String error;
///   const ${pascalName}Failure(this.error);
///   @override
///   List<Object?> get props => [error];
/// }
`;

        await fs.writeFile(
            path.join(blocPath, `${featureName}_state.dart`),
            content,
        );
    }

    /**
     * Generate *_bloc.dart
     */
    private async generateBlocFile(
        pascalName: string,
        featureName: string,
        blocPath: string,
    ): Promise<void> {
        const content = `import 'package:flutter_bloc/flutter_bloc.dart';
import '${featureName}_event.dart';
import '${featureName}_state.dart';

/// BLoC for ${pascalName}
/// 
/// Handles business logic for ${pascalName} feature.
/// 
/// TODO: Implement event handlers with actual business logic.
/// TODO: Add repository dependencies if needed.
/// TODO: Handle error cases appropriately.
class ${pascalName}Bloc extends Bloc<${pascalName}Event, ${pascalName}State> {
  ${pascalName}Bloc() : super(${pascalName}Initial()) {
    on<${pascalName}Started>(_onStarted);
    
    // TODO: Register more event handlers here
  }

  /// Handle ${pascalName}Started event
  Future<void> _onStarted(
    ${pascalName}Started event,
    Emitter<${pascalName}State> emit,
  ) async {
    // TODO: Implement initialization logic
    // Example:
    // emit(${pascalName}Loading());
    // try {
    //   final data = await repository.fetchData();
    //   emit(${pascalName}Success(data));
    // } catch (e) {
    //   emit(${pascalName}Failure(e.toString()));
    // }
    
    emit(${pascalName}Loading());
  }
}
`;

        await fs.writeFile(path.join(blocPath, `${featureName}_bloc.dart`), content);
    }

    /**
     * Convert to PascalCase
     */
    private toPascalCase(str: string): string {
        return str
            .split(/[-_]/)
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join('');
    }
}
