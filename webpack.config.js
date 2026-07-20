const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const mockData = require('./src/mocks/data.json');

module.exports = {
  entry: './src/index.tsx',
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: 'bundle.js',
    clean: true,
  },
  module: {
    rules: [
      {
        test: /\.[jt]sx?$/,
        exclude: /node_modules/,
        use: 'babel-loader',
      },
      {
        test: /\.css$/,
        use: ['style-loader', 'css-loader'],
      },
    ],
  },
  resolve: {
    extensions: ['.ts', '.tsx', '.js', '.jsx'],
  },
  plugins: [
    new HtmlWebpackPlugin({
      template: './index.html',
    }),
  ],
  devServer: {
    port: 8080,
    historyApiFallback: true,
    setupMiddlewares: (middlewares, devServer) => {
      if (!devServer) {
        return middlewares;
      }

      devServer.app.get('/api/exercise1', (_req, res) => {
        res.json(mockData.normal);
      });

      devServer.app.get('/api/exercise2', (_req, res) => {
        res.json({ rangeValues: mockData.fixedValues });
      });

      return middlewares;
    },
  },
};
