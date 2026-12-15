import * as ts from 'typescript';
import transformer from './index';

const transform = (source: string) =>
  ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
    transformers: { before: [transformer as unknown as ts.TransformerFactory<ts.SourceFile>] },
  }).outputText;

describe('type-only imports', () => {
  it.each([
    ['react-core', 'Skeleton', 'components/Skeleton'],
    ['react-icons', 'BarsIcon', 'icons/bars-icon'],
  ])('drops an inline type specifier from %s', (pkg, value, modulePath) => {
    const output = transform(`import { ${value}, type NotAModule } from '@patternfly/${pkg}';\nexport const used = ${value};`);

    expect(output).toContain(`@patternfly/${pkg}/dist/dynamic/${modulePath}`);
    expect(output).not.toContain('NotAModule');
  });

  it.each(['react-core', 'react-icons'])('elides an `import type` declaration from %s', (pkg) => {
    const output = transform(`import type { NotAModule } from '@patternfly/${pkg}';\nexport const x: NotAModule | null = null;`);

    expect(output).not.toContain('@patternfly');
  });
});
