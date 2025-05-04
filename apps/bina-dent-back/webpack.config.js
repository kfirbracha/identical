const { NxWebpackPlugin } = require('@nx/webpack');
const { join } = require('path');
const CopyWebpackPlugin = require('copy-webpack-plugin');

module.exports = {
  output: {
    path: join(__dirname, './dist'),
    libraryTarget: 'commonjs2',
    chunkFormat: 'commonjs',
  },
  devServer: {
    hot: true,
  },

  plugins: [
    new CopyWebpackPlugin({
      patterns: [
        {
          from: './package.json',
          to: '.',
        },
      ],
    }),
    new NxWebpackPlugin({
      target: 'node',
      compiler: 'tsc',
      main: './src/main.ts',
      tsConfig: './tsconfig.app.json',
      assets: ['./src/assets'],
      optimization: false,
      outputHashing: 'none',
      outputFileName: 'main.js',
      watch: true,
    }),
  ],

  experiments: {
    outputModule: false,
  },
};
