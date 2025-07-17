const { NxWebpackPlugin } = require('@nx/webpack');
const { join } = require('path');
const CopyWebpackPlugin = require('copy-webpack-plugin');
const path = require('path');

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

  resolve: {
    alias: {
      '@bina-dent-workspace': path.resolve(
        __dirname,
        '../../libs/src/index.ts'
      ),
      '@bina-dent-workspace/*': path.resolve(__dirname, '../../libs/src/*'),
    },
  },
};
