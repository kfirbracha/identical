const nodeExternals = require('webpack-node-externals');
const webpack = require('webpack');
const { NxWebpackPlugin, composePlugins, withNx } = require('@nx/webpack');
const { join } = require('path');
const skipTypeChecking = false;
const { RunScriptWebpackPlugin } = require('run-script-webpack-plugin');
const TsconfigPathsPlugin = require('tsconfig-paths-webpack-plugin');

module.exports = composePlugins(withNx({ skipTypeChecking }), (config) => {
  console.log('Output path:', join(__dirname, '../dist/bina-dent-back'));
  console.log('Output filename:', 'main.js');

  return {
    ...config,
    mode: 'development',
    target: 'node',
    output: {
      path: join(__dirname, '../dist/bina-dent-back'),
      filename: 'main.js',
    },
    externals: [
      nodeExternals({
        allowlist: ['webpack/hot/poll?100'],
      }),
    ],
    entry: ['webpack/hot/poll?100', './src/main.ts'], // Add your entry file here
    plugins: [
      // ...config.plugins.filter(
      //   (plugin) => !(plugin instanceof NxWebpackPlugin)
      // ),
      // new NxWebpackPlugin({
      //   target: 'node',
      //   compiler: 'tsc',
      //   main: './src/main.ts',
      //   tsConfig: './tsconfig.app.json',
      //   assets: ['./src/assets'],
      //   optimization: false,
      //   outputHashing: 'none',
      //   outputFileName: 'main.js',
      //   watch: true,
      //   poll: 100,
      // }),
      new webpack.HotModuleReplacementPlugin(),
      new webpack.WatchIgnorePlugin({
        paths: [/\.js$/, /\.d\.ts$/],
      }),
      new RunScriptWebpackPlugin({
        name: 'main.js',
        autoRestart: false,
        signal: true,
      }),
    ],
    resolve: {
      extensions: ['.ts', '.js'],
      plugins: [
        new TsconfigPathsPlugin({
          configFile: join(__dirname, '../../tsconfig.base.json'),
        }),
      ],
    },
  };
});

// module.exports = {
//   mode: 'development',
//   target: 'node',
//   output: {
//     path: join(__dirname, '../dist/bina-dent-back'),
//     filename: 'main.js',
//   },
//   module: {
//     rules: [
//       {
//         test: /\.ts?$/,
//         use: 'ts-loader',
//         exclude: /node_modules/,
//       },
//     ],
//   },
//   resolve: {
//     extensions: ['.ts', '.js'],
//   },
//   externals: [nodeExternals()],
//   entry: [
//     // 'webpack/hot/poll?100',
//     './apps/bina-dent-back/src/main.ts',
//   ], // Add your entry file here
//   plugins: [
//     // new NxWebpackPlugin({
//     //   target: 'node',
//     //   compiler: 'tsc',
//     //   main: './src/main.ts',
//     //   tsConfig: './tsconfig.app.json',
//     //   assets: ['./src/assets'],
//     //   optimization: false,
//     //   outputHashing: 'none',
//     //   outputFileName: 'main.js',
//     // }),
//     new NxWebpackPlugin({
//       target: 'node',
//       compiler: 'tsc',
//       main: './src/main.ts',
//       tsConfig: './tsconfig.app.json',
//       assets: ['./src/assets'],
//       optimization: false,
//       outputHashing: 'none',
//       outputFileName: 'main.js',
//     }),
//     new webpack.HotModuleReplacementPlugin(),
//     new webpack.WatchIgnorePlugin({
//       paths: [/\.js$/, /\.d\.ts$/],
//     }),
//     new RunScriptWebpackPlugin({
//       name: 'main.js',
//       autoRestart: false,
//     }),
//   ],
// };
