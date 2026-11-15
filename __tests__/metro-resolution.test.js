/** @jest-environment node */
const fs = require('fs');
const path = require('path');
const { resolve } = require('metro-resolver');
const { resolver } = require('../metro.config');

test.each(['ios', 'android'])(
  'Metro resolves the Atlas exports on %s',
  platform => {
    const context = {
      ...resolver,
      originModulePath: path.resolve(
        __dirname,
        '../src/screens/AtlasScreen.tsx',
      ),
      assetExts: new Set(resolver.assetExts),
      preferNativePlatform: true,
      getPackageForModule: () => null,
      fileSystemLookup: filePath => {
        if (!fs.existsSync(filePath)) {
          return { exists: false };
        }
        return {
          exists: true,
          type: fs.statSync(filePath).isDirectory() ? 'd' : 'f',
          realPath: fs.realpathSync(filePath),
        };
      },
    };
    expect(resolve(context, '../data/atlas', platform)).toEqual({
      type: 'sourceFile',
      filePath: path.resolve(__dirname, '../src/data/atlas.ts'),
    });
  },
);
